import { FULLSCREEN_VS, add, cross, dot, invert, lookAt, mul, norm, perspective, program, quatFromBasis, rotate, slerp, sub, target, texture, type Mat4, type Program, type Quat, type Target, type Vec3 } from "./gl";
import * as S from "./valley-shaders";

/** Where the sun sits: low, just right of the summit. */
const SUN: Vec3 = (() => { const az = 0.47, el = 0.2; return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]; })();
const SUN_COLOUR: Vec3 = [9, 4.3, 1.75];
const GRID = 64; // clipmap half-width in cells
const LEVELS = 4;
const TRAIL = 110;
const LOOP = 19; // seconds for the ticket's flight

export type Framing = { eye: Vec3; at: Vec3; fov: number; shiftX: number; shiftY: number };
export type ValleyOptions = {
  /** picks the camera for the canvas shape */
  framing: (aspect: number) => Framing;
  plane?: boolean;
  maxPixels?: number;
};
export type Valley = {
  render: (seconds: number) => void;
  resize: () => void;
  pointer: (x: number, y: number) => void;
  scroll: (v: number) => void;
  quality: (q: number) => void;
  dispose: () => void;
};

type Terrain = { n: number; heights: Float32Array; flow: Uint8Array; soil: Uint8Array; tiles: Uint8Array };

async function loadTerrain(url: string): Promise<Terrain> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error("Terrain missing");
  const raw = new Uint8Array(await res.arrayBuffer());
  // some hosts unzip .gz content on the way; only unzip if it still needs it
  const buf = raw[0] === 0x1f && raw[1] === 0x8b ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : raw.buffer;
  const v = new DataView(buf), n = v.getUint32(0, true), t = v.getUint32(4, true), lo = v.getFloat32(8, true), hi = v.getFloat32(12, true);
  let o = 16;
  const take = (len: number) => new Uint8Array(buf, (o += len) - len, len);
  const a = take(n * n), b = take(n * n), flow = take((n * n) / 4), soil = take((n * n) / 4), tiles = take(t * t);
  const q = new Uint16Array(n * n), heights = new Float32Array(n * n);
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) {
    const z = (a[k] << 8) | b[k], d = z & 1 ? -((z + 1) >> 1) : z >> 1;
    const l = i ? q[k - 1] : 0, u = j ? q[k - n] : 0;
    q[k] = (i && j ? l + u - q[k - n - 1] : l || u) + d;
    heights[k] = lo + (q[k] / 65535) * (hi - lo);
  }
  return { n, heights, flow, soil, tiles };
}

/** Folded paper plane: position, normal and distance along the wing edge (for the red ticket stripe). */
function planeMesh() {
  const nose: Vec3 = [0, 0, 1.25], l: Vec3 = [0.78, 0.1, -0.85], r: Vec3 = [-0.78, 0.1, -0.85], il: Vec3 = [0.09, 0, -0.85], ir: Vec3 = [-0.09, 0, -0.85], keel: Vec3 = [0, -0.34, -0.8];
  const out: number[] = [];
  const tri = (a: Vec3, b: Vec3, c: Vec3, s: [number, number, number]) => { const n = norm(cross(sub(b, a), sub(c, a))); [a, b, c].forEach((p, i) => out.push(...p, ...n, s[i])); };
  tri(nose, l, il, [1, 1, 0]); tri(nose, ir, r, [1, 0, 1]); tri(nose, il, keel, [0, 0, 0]); tri(nose, keel, ir, [0, 0, 0]);
  return new Float32Array(out);
}
function treeMesh() {
  const bump = (i: number, k: number) => 1 + 0.22 * Math.sin(i * 2.4 + k * 1.9);
  const v: number[] = [], ring = (y: number, r: number, k: number) => Array.from({ length: 6 }, (_, i): Vec3 => [Math.cos((i / 6) * 6.283 + k * 0.5) * r * bump(i, k), y + 0.05 * Math.sin(i * 3.1 + k), Math.sin((i / 6) * 6.283 + k * 0.5) * r * bump(i, k)]);
  const rings = [ring(0, 0.07, 0), ring(0.2, 0.42, 1), ring(0.52, 0.5, 2), ring(0.84, 0.3, 3), ring(1, 0.04, 4)];
  for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) { const a = rings[k][i], b = rings[k][(i + 1) % 6], c = rings[k + 1][i], d = rings[k + 1][(i + 1) % 6]; v.push(...a, ...c, ...b, ...b, ...c, ...d); }
  return new Float32Array(v);
}
function houseMesh() {
  const v: number[] = [];
  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) => { const n = norm(cross(sub(b, a), sub(c, a))); for (const p of [a, b, c, a, c, d]) v.push(...p, ...n); };
  const tri = (a: Vec3, b: Vec3, c: Vec3) => { const n = norm(cross(sub(b, a), sub(c, a))); for (const p of [a, b, c]) v.push(...p, ...n); };
  const w = 0.5, h = 0.55, t = 0.95, y = -0.4;
  quad([-w, y, w], [w, y, w], [w, h, w], [-w, h, w]); quad([w, y, -w], [-w, y, -w], [-w, h, -w], [w, h, -w]);
  quad([w, y, w], [w, y, -w], [w, h, -w], [w, h, w]); quad([-w, y, -w], [-w, y, w], [-w, h, w], [-w, h, -w]);
  tri([w, h, w], [w, h, -w], [w, t, 0]); tri([-w, h, -w], [-w, h, w], [-w, t, 0]);
  const e = 0.58;
  quad([-e, h - 0.05, e], [e, h - 0.05, e], [e, t, 0], [-e, t, 0]); quad([e, h - 0.05, -e], [-e, h - 0.05, -e], [-e, t, 0], [e, t, 0]);
  return new Float32Array(v);
}

function noiseTexture(gl: WebGL2RenderingContext) {
  const N = 256, d = new Uint8Array(N * N * 4);
  let s = 9;
  const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) >>> 16) / 65536;
  for (let c = 0; c < 4; c++) {
    const f = new Float32Array(N * N);
    let amp = 0.5;
    for (let g = 8; g <= 128; g *= 2, amp *= 0.55) {
      const lat = Array.from({ length: g * g }, rnd), at = (x: number, y: number) => lat[(y % g) * g + (x % g)];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = (x * g) / N, v = (y * g) / N, i = u | 0, j = v | 0, a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b);
        f[y * N + x] += amp * ((at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q);
      }
    }
    for (let k = 0; k < N * N; k++) d[k * 4 + c] = Math.max(0, Math.min(255, (f[k] / 1.05 - 0.5) * 1.7 * 255 + 128));
  }
  const t = texture(gl, N, N, { internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE, data: d, min: gl.LINEAR_MIPMAP_LINEAR, wrap: gl.REPEAT });
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

export async function createValley(canvas: HTMLCanvasElement, opts: ValleyOptions): Promise<Valley> {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false })!;
  if (!gl || !gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("WebGL2 float targets unavailable");
  const land = await loadTerrain("/art/terrain.bin");
  const { n: N, heights } = land;
  const height = (x: number, z: number) => {
    const u = Math.min(N - 1.001, Math.max(0, (x / 128 + 0.5) * (N - 1))), v = Math.min(N - 1.001, Math.max(0, (z / 128 + 0.5) * (N - 1)));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i;
    return (heights[k] * (1 - a) + heights[k + 1] * a) * (1 - b) + (heights[k + N] * (1 - a) + heights[k + N + 1] * a) * b;
  };

  // ---- programs
  const P = {
    skyBake: program(gl, FULLSCREEN_VS, S.SKY_BAKE_FS), geoBake: program(gl, FULLSCREEN_VS, S.GEOMETRY_BAKE_FS), shadowBake: program(gl, FULLSCREEN_VS, S.SHADOW_BAKE_FS),
    terrain: program(gl, S.TERRAIN_VS, S.TERRAIN_FS), tree: program(gl, S.TREE_VS, S.TREE_FS), house: program(gl, S.HOUSE_VS, S.HOUSE_FS), sky: program(gl, FULLSCREEN_VS, S.SKY_FS),
    water: program(gl, S.WATER_VS, S.WATER_FS), plane: program(gl, S.PLANE_VS, S.PLANE_FS), trail: program(gl, S.TRAIL_VS, S.TRAIL_FS), volume: program(gl, FULLSCREEN_VS, S.VOLUME_FS),
    bright: program(gl, FULLSCREEN_VS, S.BRIGHT_FS), down: program(gl, FULLSCREEN_VS, S.DOWN_FS), up: program(gl, FULLSCREEN_VS, S.UP_FS), rays: program(gl, FULLSCREEN_VS, S.RAYS_FS), grade: program(gl, FULLSCREEN_VS, S.GRADE_FS),
  };

  const bind = (p: Program, name: string, unit: number, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u(name), unit); };
  const empty = gl.createVertexArray();
  const full = (p: Program, t: Target | null, set?: () => void) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null);
    gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height);
    gl.useProgram(p.p); set?.(); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // ---- tables made once
  gl.disable(gl.DEPTH_TEST);
  const tH = texture(gl, N, N, { internal: gl.R32F, format: gl.RED, type: gl.FLOAT, filter: gl.NEAREST, data: heights });
  const byte = (size: number, data: Uint8Array, filter: number) => texture(gl, size, size, { internal: gl.R8, format: gl.RED, type: gl.UNSIGNED_BYTE, filter, data });
  const tFlow = byte(N / 2, land.flow, gl.LINEAR), tSoil = byte(N / 2, land.soil, gl.LINEAR), tTiles = byte(64, land.tiles, gl.NEAREST), tNoise = noiseTexture(gl);
  const geo = target(gl, N, N), shade = target(gl, N, N), skyT = target(gl, 256, 128, false, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  gl.bindTexture(gl.TEXTURE_2D, skyT.tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  full(P.skyBake, skyT, () => gl.uniform3fv(P.skyBake.u("uSun"), SUN));
  gl.bindTexture(gl.TEXTURE_2D, skyT.tex); gl.generateMipmap(gl.TEXTURE_2D);
  full(P.geoBake, geo, () => bind(P.geoBake, "uH", 0, tH));
  full(P.shadowBake, shade, () => { gl.uniform3fv(P.shadowBake.u("uSun"), SUN); bind(P.shadowBake, "uH", 0, tH); bind(P.shadowBake, "uFlow", 1, tFlow); bind(P.shadowBake, "uSoil", 2, tSoil); });

  // ---- meshes
  const attr = (p: Program, name: string, size: number, stride: number, offset: number, div = 0) => {
    const l = gl.getAttribLocation(p.p, name); if (l < 0) return;
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, offset * 4); if (div) gl.vertexAttribDivisor(l, div);
  };
  const buffer = (data: Float32Array, usage: number = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage); return b; };
  const vao = (set: () => void) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); set(); gl.bindVertexArray(null); return v; };

  const side = GRID * 2 + 1, gridV = new Float32Array(side * side * 2);
  for (let j = 0, k = 0; j < side; j++) for (let i = 0; i < side; i++) { gridV[k++] = i - GRID; gridV[k++] = j - GRID; }
  const index = (hole: boolean) => {
    const o: number[] = [], h = GRID / 2 - 2;
    for (let j = 0; j < side - 1; j++) for (let i = 0; i < side - 1; i++) {
      if (hole && Math.abs(i - GRID + 0.5) < h && Math.abs(j - GRID + 0.5) < h) continue;
      const a = j * side + i; o.push(a, a + side, a + 1, a + 1, a + side, a + side + 1);
    }
    return new Uint16Array(o);
  };
  const gridB = buffer(gridV), idx = [index(false), index(true)].map((d) => ({ d, n: d.length }));
  const gridVao = idx.map(({ d }) => vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, gridB); attr(P.terrain, "aG", 2, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d, gl.STATIC_DRAW); }));
  const waterVao = vao(() => { buffer(new Float32Array([-30, -10, 60, -10, -30, 60, 60, 60])); attr(P.water, "aG", 2, 0, 0); });

  // ---- copies placed from the plot map: orchards, houses, and woods on the lower slopes
  const trees: number[] = [], houses: number[] = [];
  let s = 77;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const slopeAt = (x: number, z: number) => Math.hypot(height(x + 0.4, z) - height(x - 0.4, z), height(x, z + 0.4) - height(x, z - 0.4)) / 0.8;
  for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) {
    const k = land.tiles[j * 64 + i], x = (i - 32) * 2, z = (j - 32) * 2, h = height(x + 1, z + 1);
    if (h < 0.45 || h > 4.4 || slopeAt(x + 1, z + 1) > 0.3) continue;
    if (k === 3) for (const a of [0.3, 0.77, 1.23, 1.7]) for (const b of [0.3, 0.77, 1.23, 1.7]) trees.push(x + a, height(x + a, z + b) - 0.03, z + b, 0.24 + rnd() * 0.07, rnd() * 0.92);
    if (k >= 12) houses.push(x + 1, h + 0.13, z + 1, 0.5);
    else if (rnd() < 0.2 && k !== 5 && k !== 6) trees.push(x + 0.06, height(x, z), z + 0.06, 0.28 + rnd() * 0.2, rnd());
  }
  for (let t = 0; t < 60000 && trees.length < 5 * 15000; t++) {
    const x = (rnd() - 0.5) * 122, z = (rnd() - 0.5) * 118, h = height(x, z), fl = land.flow[((z / 128 + 0.5) * 255 | 0) * 256 + ((x / 128 + 0.5) * 255 | 0)] / 255;
    const clump = Math.sin(x * 0.31 + Math.sin(z * 0.23) * 2) * Math.cos(z * 0.27 + Math.sin(x * 0.19) * 2);
    if (h > 2.2 && h < 13 && slopeAt(x, z) < 0.95 && rnd() < 0.18 + fl * 0.5 + clump * 0.55 - h * 0.018) trees.push(x, h - 0.04, z, 0.26 + rnd() * 0.32, rnd());
  }
  const inst = (p: Program, mesh: Float32Array, stride: number, per: number[], perStride: number) => vao(() => {
    buffer(mesh); attr(p, "aV", 3, stride, 0); if (stride > 3) attr(p, "aN", 3, stride, 3);
    buffer(new Float32Array(per)); attr(p, "aI", 4, perStride, 0, 1); if (perStride > 4) attr(p, "aR", 1, perStride, 4, 1);
  });
  const tM = treeMesh(), hM = houseMesh(), pM = planeMesh();
  const treeVao = inst(P.tree, tM, 3, trees, 5), houseVao = inst(P.house, hM, 6, houses, 4);
  const planeVao = vao(() => { buffer(pM); attr(P.plane, "aV", 3, 7, 0); attr(P.plane, "aN", 3, 7, 3); attr(P.plane, "aS", 1, 7, 6); });

  // ---- the ticket's flight: up from the valley, over the lake, around to the summit
  const PATH: Vec3[] = [[-15, 3.4, 36], [-9, 3.1, 30], [-1, 2.3, 23], [7, 2.0, 16], [15, 3.6, 8], [18.5, 7.2, -2], [15, 11.5, -11], [8, 15.5, -16], [4, 19.5, -20], [6.2, 24.5, -25], [8.6, 29.6, -30]];
  const at = (u: number): Vec3 => {
    const f = Math.min(0.99999, Math.max(0, u)) * (PATH.length - 1), i = f | 0, t = f - i, g = (k: number) => PATH[Math.min(PATH.length - 1, Math.max(0, k))];
    return [0, 1, 2].map((c) => { const a = g(i - 1)[c], b = g(i)[c], d = g(i + 1)[c], e = g(i + 2)[c]; return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); }) as Vec3;
  };
  const ease = (t: number) => t + 0.055 * Math.sin(t * 6.283 * 1.5); // slows to climb, quickens over the lake
  const pose = (u: number): { p: Vec3; q: Quat } => {
    const p = at(u), f = norm(sub(at(u + 0.012), at(u - 0.006))), f2 = norm(sub(at(u + 0.05), at(u + 0.02)));
    const turn = f[0] * f2[2] - f[2] * f2[0], bank = Math.max(-0.95, Math.min(0.95, turn * 3.4));
    let r = norm(cross([0, 1, 0], f)); let up = cross(f, r);
    const c = Math.cos(bank), sn = Math.sin(bank);
    [r, up] = [add([r[0] * c, r[1] * c, r[2] * c], up, sn), add([up[0] * c, up[1] * c, up[2] * c], r, -sn)];
    return { p, q: quatFromBasis(norm(r), norm(up), f) };
  };
  const trailData = new Float32Array((TRAIL * 6 * 3 + 20 * 6) * 6), trailB = buffer(trailData, gl.DYNAMIC_DRAW);
  const trailVao = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, trailB); attr(P.trail, "aV", 3, 6, 0); attr(P.trail, "aD", 3, 6, 3); });

  // ---- screen targets
  let main!: Target, mirror!: Target, vol!: Target, blooms: Target[] = [], rays!: Target, msaa: { fb: WebGLFramebuffer; c: WebGLRenderbuffer; d: WebGLRenderbuffer } | null = null;
  let q = 1, mx = 0, my = 0, px = 0, py = 0, scroll = 0, dead = false;
  const freeTargets = () => { [main, mirror, vol, rays, ...blooms].forEach((t) => t?.free()); if (msaa) { gl.deleteFramebuffer(msaa.fb); gl.deleteRenderbuffer(msaa.c); gl.deleteRenderbuffer(msaa.d); msaa = null; } };
  const resize = () => {
    const w0 = canvas.clientWidth || 1, h0 = canvas.clientHeight || 1, dpr = Math.min(devicePixelRatio || 1, 2);
    const k = Math.min(dpr, Math.sqrt((opts.maxPixels ?? 1.9e6) / (w0 * h0))) * q, w = Math.max(2, Math.round(w0 * k)), h = Math.max(2, Math.round(h0 * k));
    if (main && canvas.width === w && canvas.height === h) return;
    canvas.width = w; canvas.height = h; freeTargets();
    main = target(gl, w, h, true); mirror = target(gl, w / 2, h / 2, true); vol = target(gl, w / 2, h / 2); rays = target(gl, w / 4, h / 4);
    blooms = [2, 4, 8, 16, 32].map((d) => target(gl, w / d, h / d));
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
    if (samples > 1) {
      const fb = gl.createFramebuffer()!, c = gl.createRenderbuffer()!, d = gl.createRenderbuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA16F, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
      gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) msaa = { fb, c, d };
    }
  };

  const light = (p: Program, eye: Vec3, clip: number) => {
    gl.uniform3fv(p.u("uSun"), SUN); gl.uniform3fv(p.u("uSunCol"), SUN_COLOUR); gl.uniform3fv(p.u("uEye"), eye);
    gl.uniform1f(p.u("uClip"), clip); gl.uniform1f(p.u("uReflect"), clip); bind(p, "uSky", 0, skyT.tex); bind(p, "uShade", 1, shade.tex); bind(p, "uNoise", 2, tNoise);
  };
  const world = (vp: Mat4, eye: Vec3, centre: Vec3, time: number, clip: number) => {
    gl.enable(gl.DEPTH_TEST);
    let p = P.terrain; gl.useProgram(p.p); light(p, eye, clip); bind(p, "uGeo", 3, geo.tex); bind(p, "uTiles", 4, tTiles); gl.uniformMatrix4fv(p.u("uVP"), false, vp);
    for (let l = clip ? 1 : 0; l < LEVELS; l++) {
      const step = 0.2 * 2 ** l, snap = step * 2, first = l === (clip ? 1 : 0);
      gl.uniform1f(p.u("uStep"), step); gl.uniform2f(p.u("uOrigin"), Math.round(centre[0] / snap) * snap, Math.round(centre[2] / snap) * snap);
      gl.bindVertexArray(gridVao[first ? 0 : 1]); gl.drawElements(gl.TRIANGLES, idx[first ? 0 : 1].n, gl.UNSIGNED_SHORT, 0);
    }
    p = P.tree; gl.useProgram(p.p); light(p, eye, clip); gl.uniformMatrix4fv(p.u("uVP"), false, vp); gl.uniform1f(p.u("uTime"), time);
    gl.bindVertexArray(treeVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, tM.length / 3, trees.length / 5);
    p = P.house; gl.useProgram(p.p); light(p, eye, clip); gl.uniformMatrix4fv(p.u("uVP"), false, vp);
    gl.bindVertexArray(houseVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, hM.length / 6, houses.length / 4);
    p = P.sky; gl.useProgram(p.p); light(p, eye, clip); gl.uniformMatrix4fv(p.u("uInv"), false, invert(vp)); gl.uniform1f(p.u("uTime"), time);
    gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); gl.depthFunc(gl.LESS);
  };

  let smooth: Quat | null = null;
  const flight = (vp: Mat4, eye: Vec3, time: number) => {
    const t = (time % LOOP) / LOOP, u = ease(Math.min(1, t / 0.86)), fade = Math.min(1, t * 14) * Math.min(1, Math.max(0, (0.9 - t) * 14));
    if (fade <= 0) { smooth = null; return; }
    const { p, q: aim } = pose(u);
    smooth = smooth ? slerp(smooth, aim, 0.16) : aim;
    const size = 0.5 + 0.021 * Math.hypot(...sub(p, eye));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    let pr = P.plane; gl.useProgram(pr.p); light(pr, eye, 0); gl.uniformMatrix4fv(pr.u("uVP"), false, vp);
    gl.uniform4fv(pr.u("uQ"), smooth); gl.uniform3fv(pr.u("uPos"), p); gl.uniform1f(pr.u("uSize"), size); gl.uniform1f(pr.u("uFade"), fade);
    gl.bindVertexArray(planeVao); gl.drawArrays(gl.TRIANGLES, 0, pM.length / 7);

    // trail ribbons, rebuilt each frame
    let o = 0;
    const put = (v: Vec3, a: number, b: number, c: number) => { trailData[o++] = v[0]; trailData[o++] = v[1]; trailData[o++] = v[2]; trailData[o++] = a; trailData[o++] = b; trailData[o++] = c; };
    const ribbon = (kind: number, len: number, width: (a: number) => number, where: (a: number, p: Vec3, q: Quat) => Vec3) => {
      let last: [Vec3, Vec3, number] | null = null, prev: Vec3 | null = null, side: Vec3 | null = null;
      for (let i = 0; i <= TRAIL; i++) {
        const a = i / TRAIL, w = pose(Math.max(0, u - a * len)), c = where(a, w.p, w.q);
        const dir = prev ? norm(sub(c, prev)) : rotate(w.q, [0, 0, -1]), raw = norm(cross(dir, sub(eye, c))), wd = width(a) * (u - a * len > 0 ? 1 : 0);
        // keep the ribbon's edge from flipping when it points at the viewer
        const across: Vec3 = side ? norm(add([side[0] * 0.8, side[1] * 0.8, side[2] * 0.8], raw, dot(side, raw) < 0 ? -0.2 : 0.2)) : raw; side = across;
        const cur: [Vec3, Vec3, number] = [add(c, across, wd), add(c, across, -wd), a];
        if (last) { put(last[0], last[2], 1, kind); put(cur[0], a, 1, kind); put(last[1], last[2], -1, kind); put(last[1], last[2], -1, kind); put(cur[0], a, 1, kind); put(cur[1], a, -1, kind); }
        last = cur; prev = c;
      }
    };
    for (const sd of [1, -1]) ribbon(sd > 0 ? 0 : 1, 0.17, (a) => size * (0.03 + a * 0.13), (a, c, qq) => {
      const spin = sd * a * 24, r = size * (0.03 + a * 0.2), off: Vec3 = [sd * size * (0.78 - a * 0.1) + Math.cos(spin) * r - r, size * 0.1 + Math.sin(spin) * r - a * 0.5 * size, -0.85 * size];
      return add(c, rotate(qq, off));
    });
    ribbon(2, 0.075, (a) => size * 0.16 * (1 - a * 0.5), (_a, c, qq) => add(c, rotate(qq, [0, -0.04 * size, -0.9 * size])));
    // vapour cone, only where the plane is fastest (skimming the lake)
    const fast = Math.max(0, 1 - Math.abs(u - 0.3) / 0.1);
    for (let i = 0; i < 20; i++) {
      const g = [i, i + 1].map((k) => { const an = (k / 20) * 6.283; return [Math.cos(an), Math.sin(an)]; });
      const v = (k: number, r: number): Vec3 => add(p, rotate(smooth!, [g[k][0] * r * 1.15 * size, g[k][1] * r * 0.95 * size, (0.55 - r * 0.75) * size]));
      put(v(0, 0.12), 0, fast, 3); put(v(0, 1), 1, fast, 3); put(v(1, 0.12), 0, fast, 3); put(v(1, 0.12), 0, fast, 3); put(v(0, 1), 1, fast, 3); put(v(1, 1), 1, fast, 3);
    }
    pr = P.trail; gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.u("uVP"), false, vp); gl.uniform1f(pr.u("uFade"), fade); gl.uniform3fv(pr.u("uSunCol"), SUN_COLOUR);
    gl.bindBuffer(gl.ARRAY_BUFFER, trailB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, trailData, 0, o); gl.depthMask(false);
    gl.bindVertexArray(trailVao); gl.drawArrays(gl.TRIANGLES, 0, o / 6); gl.depthMask(true); gl.disable(gl.BLEND);
  };

  let frame = 0;
  const render = (time: number) => {
    if (dead || gl.isContextLost()) return;
    frame++; px += (mx - px) * 0.045; py += (my - py) * 0.045;
    const w = canvas.width, h = canvas.height, f = opts.framing(w / h);
    const eye: Vec3 = [f.eye[0] + px * 1.5 + Math.sin(time * 0.11) * 0.35, f.eye[1] - py * 0.5 + scroll * 5 + Math.sin(time * 0.17) * 0.1, f.eye[2] - scroll * 5];
    const look: Vec3 = [f.at[0] + px * 0.4, f.at[1] - scroll * 2, f.at[2]];
    const proj = perspective(f.fov, w / h, 0.3, 260, f.shiftX, f.shiftY), vp = mul(proj, lookAt(eye, look)), inv = invert(vp), centre: Vec3 = [eye[0] + 1, 0, eye[2] - 11];

    // planar reflection: draw the world again, upside down, from under the lake
    const flip = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), rEye: Vec3 = [eye[0], -eye[1], eye[2]];
    gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.fb); gl.viewport(0, 0, mirror.w, mirror.h); gl.clear(gl.DEPTH_BUFFER_BIT);
    // Screen-space y is flipped when the water samples this, so draw with the plain mirrored matrix.
    const down = mul(new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), mul(vp, flip));
    world(down, rEye, centre, time, 1);

    gl.bindFramebuffer(gl.FRAMEBUFFER, msaa ? msaa.fb : main.fb); gl.viewport(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT);
    world(vp, eye, centre, time, 0);
    const p = P.water; gl.useProgram(p.p); light(p, eye, 0); gl.uniformMatrix4fv(p.u("uVP"), false, vp); gl.uniform1f(p.u("uTime"), time); bind(p, "uGeo", 3, geo.tex); bind(p, "uMirror", 4, mirror.tex);
    gl.bindVertexArray(waterVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (opts.plane !== false) flight(vp, eye, time);
    gl.disable(gl.DEPTH_TEST);
    if (msaa) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, main.fb);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    }
    full(P.volume, vol, () => { const v = P.volume; light(v, eye, 0); bind(v, "uDepth", 3, main.depth!); gl.uniformMatrix4fv(v.u("uInv"), false, inv); gl.uniform1f(v.u("uTime"), time); gl.uniform1f(v.u("uFrame"), frame % 8); });
    full(P.bright, blooms[0], () => { bind(P.bright, "uTex", 0, main.tex); bind(P.bright, "uVol", 1, vol.tex); });
    for (let i = 1; i < blooms.length; i++) full(P.down, blooms[i], () => { bind(P.down, "uTex", 0, blooms[i - 1].tex); gl.uniform2f(P.down.u("uPx"), 1 / blooms[i - 1].w, 1 / blooms[i - 1].h); });
    const sv = [0, 1, 2, 3].map((r) => vp[r] * SUN[0] + vp[4 + r] * SUN[1] + vp[8 + r] * SUN[2]), front = sv[3] > 0 ? 1 : 0;
    full(P.rays, rays, () => { bind(P.rays, "uTex", 0, blooms[1].tex); gl.uniform3f(P.rays.u("uSunUv"), (sv[0] / sv[3]) * 0.5 + 0.5, (sv[1] / sv[3]) * 0.5 + 0.5, front); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = blooms.length - 1; i > 0; i--) full(P.up, blooms[i - 1], () => { bind(P.up, "uTex", 0, blooms[i].tex); gl.uniform2f(P.up.u("uPx"), 1 / blooms[i].w, 1 / blooms[i].h); gl.uniform1f(P.up.u("uK"), 0.7); });
    gl.disable(gl.BLEND);
    full(P.grade, null, () => { bind(P.grade, "uTex", 0, main.tex); bind(P.grade, "uVol", 1, vol.tex); bind(P.grade, "uBloom", 2, blooms[0].tex); bind(P.grade, "uRays", 3, rays.tex); gl.uniform1f(P.grade.u("uTime"), time); });
  };

  resize();
  return {
    render, resize,
    pointer: (x, y) => { mx = x; my = y; },
    scroll: (v) => { scroll = v; },
    quality: (v) => { q = v; resize(); },
    dispose: () => { dead = true; freeTargets(); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
