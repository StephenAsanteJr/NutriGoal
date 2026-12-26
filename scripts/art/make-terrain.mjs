// Builds public/art/terrain.bin (the valley in the homepage scene) and public/art/fields.svg (the farm-plot pattern).
//   node scripts/art/make-terrain.mjs
// 1. Ridged noise gives a rough mountain above a lake.
// 2. Hydraulic erosion: simulated raindrops run downhill, cutting gullies and dropping soil in the valley.
// 3. Wave function collapse lays out the farm plots, paths and houses on the valley floor.
// Seeded, so the same script always gives the same files.
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

export const N = 512;
const WORLD = 128; // world units across; the grid covers -64..64
const TILES = 64;

let seed = 48;
const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// ---- noise
const perm = Array.from({ length: 256 }, (_, i) => i);
for (let i = 255; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
const P = (i) => perm[i & 255];
const grad = (h, x, y) => { const a = (h / 256) * Math.PI * 2; return Math.cos(a) * x + Math.sin(a) * y; };
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf ** 3 * (xf * (xf * 6 - 15) + 10), v = yf ** 3 * (yf * (yf * 6 - 15) + 10);
  const g = (i, j) => grad(P(P(xi + i) + yi + j), xf - i, yf - j);
  return mix(mix(g(0, 0), g(1, 0), u), mix(g(0, 1), g(1, 1), u), v) * 1.5;
}
const fbm = (x, y, o) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 11.7; y = y * 2.03 + 5.1; a *= 0.5; } return s; };
const ridged = (x, y, o) => { let s = 0, a = 0.55, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(noise(x, y)); n *= n * w; w = Math.min(1, n * 1.6); s += a * n; x = x * 2.07 + 3.3; y = y * 2.07 + 8.9; a *= 0.48; } return s; };

// ---- 1. starting shape. Camera looks from +z (south) to -z; the summit is right of centre.
const SUMMIT = [9, -30];
const H = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = (i / (N - 1) - 0.5) * WORLD, z = (j / (N - 1) - 0.5) * WORLD;
  const wx = x + 5 * fbm(x * 0.03 + 4, z * 0.03, 3), wz = z + 5 * fbm(x * 0.03, z * 0.03 + 9, 3);
  const r = ridged(wx * 0.034 + 2.2, wz * 0.034 + 7.4, 6);
  const d = Math.hypot((x - SUMMIT[0]) * 0.92, z - SUMMIT[1]);
  const peak = 19 * Math.exp(-((d / 17) ** 1.25)) * (0.72 + 0.42 * r) + 4.5 * Math.exp(-((d / 8.5) ** 2));
  const range = smooth(4, -34, z) * (1.2 + 5.5 * r); // range behind the valley
  const walls = smooth(20, 52, Math.abs(x + 4 + 5 * noise(z * 0.05, 2))) * (1.5 + 6.5 * r) * smooth(66, 8, z); // valley sides
  const floor = 1.15 + 1.0 * fbm(x * 0.05, z * 0.05 + 3, 4) + 0.035 * Math.max(0, 14 - z);
  const lake = Math.hypot((x - 9 - 4 * noise(z * 0.08, 7)) / 17, (z - 17) / 9.5);
  let h = floor + peak + range + walls;
  h = mix(-1.5, h, smooth(0.62, 1.32, lake + 0.16 * fbm(x * 0.12, z * 0.12, 3)));
  H[j * N + i] = h;
}

// ---- 2. hydraulic erosion (droplets, after Beyer 2015)
const flow = new Float32Array(N * N), soil = new Float32Array(N * N);
{
  const R = 3, brush = [];
  let bw = 0;
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const w = 1 - Math.hypot(x, y) / R; if (w > 0) { brush.push([x, y, w]); bw += w; } }
  for (const b of brush) b[2] /= bw;
  const at = (x, y) => {
    const xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, k = yi * N + xi;
    const a = H[k], b = H[k + 1], c = H[k + N], d = H[k + N + 1];
    return [a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v, (b - a) * (1 - v) + (d - c) * v, (c - a) * (1 - u) + (d - b) * u];
  };
  for (let n = 0; n < 260000; n++) {
    let x = 5 + rand() * (N - 11), y = 5 + rand() * (N - 11), dx = 0, dy = 0, speed = 1, water = 1, sed = 0;
    for (let life = 0; life < 56; life++) {
      const xi = x | 0, yi = y | 0, k = yi * N + xi, u = x - xi, v = y - yi;
      const [h, gx, gy] = at(x, y);
      if (h < -0.6) break;
      dx = dx * 0.07 - gx * 0.93; dy = dy * 0.07 - gy * 0.93;
      const l = Math.hypot(dx, dy); if (l < 1e-6) break;
      dx /= l; dy /= l; x += dx; y += dy;
      if (x < 5 || y < 5 || x > N - 6 || y > N - 6) break;
      const dh = at(x, y)[0] - h;
      flow[k] += water;
      const cap = Math.max(-dh * speed * water * 5.5, 0.008);
      if (sed > cap || dh > 0) {
        const dep = dh > 0 ? Math.min(dh, sed) : (sed - cap) * 0.28;
        sed -= dep; soil[k] += dep;
        H[k] += dep * (1 - u) * (1 - v); H[k + 1] += dep * u * (1 - v); H[k + N] += dep * (1 - u) * v; H[k + N + 1] += dep * u * v;
      } else {
        const er = Math.min((cap - sed) * 0.32, -dh);
        for (const [bx, by, w] of brush) H[k + by * N + bx] -= er * w;
        sed += er;
      }
      speed = Math.sqrt(Math.max(0.01, speed * speed - dh * 4)); water *= 0.985;
    }
  }
}

// soften single-cell spikes left by the droplets
{
  const C = H.slice();
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; H[k] = C[k] * 0.4 + 0.15 * (C[k - 1] + C[k + 1] + C[k - N] + C[k + N]); }
}

// round off the very top, where steep gullies leave needles
for (let pass = 0; pass < 14; pass++) {
  const C = H.slice();
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const m = Math.exp(-((Math.hypot((i / (N - 1) - 0.5) * WORLD - SUMMIT[0], (j / (N - 1) - 0.5) * WORLD - SUMMIT[1]) / 5.5) ** 2)); if (m < 0.02) continue;
    const k = j * N + i; H[k] = mix(C[k], (C[k - 1] + C[k + 1] + C[k - N] + C[k + N]) / 4, m);
  }
}
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.hypot((i / (N - 1) - 0.5) * WORLD - SUMMIT[0] - 0.6, (j / (N - 1) - 0.5) * WORLD - SUMMIT[1]); H[j * N + i] += 4.4 * Math.exp(-d / 2.1); }

// ---- 3. wave function collapse. Each tile lists its N,E,S,W edges: f = field, p = path. Edges must match.
const T = [
  ["pasture", "ffff", 5], ["rowsX", "ffff", 9], ["rowsZ", "ffff", 9], ["orchard", "ffff", 7], ["grain", "ffff", 6],
  ["pathNS", "pfpf", 5], ["pathEW", "fpfp", 5], ["bendNE", "ppff", 0.7], ["bendSE", "fppf", 0.7], ["bendSW", "ffpp", 0.7], ["bendNW", "pffp", 0.7],
  ["cross", "pppp", 0.6], ["houseN", "pfff", 0.35], ["houseE", "fpff", 0.35], ["houseS", "ffpf", 0.35], ["houseW", "fffp", 0.35],
];
function collapse(W, HH) {
  const ALL = (1 << T.length) - 1;
  const allow = [0, 1, 2, 3].map((d) => T.map((a) => T.reduce((m, b, k) => (a[1][d] === b[1][(d + 2) % 4] ? m | (1 << k) : m), 0)));
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  retry: for (;;) {
    const w = new Int32Array(W * HH).fill(ALL);
    const count = (m) => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
    for (;;) {
      let best = -1, be = 1e9;
      for (let k = 0; k < w.length; k++) { const c = count(w[k]); if (c > 1) { const e = c + rand() * 0.9; if (e < be) { be = e; best = k; } } }
      if (best < 0) return Array.from(w, (m) => Math.log2(m));
      const opts = T.map((t, k) => [k, t[2]]).filter(([k]) => w[best] & (1 << k));
      let r = rand() * opts.reduce((s, o) => s + o[1], 0), pick = opts[0][0];
      for (const [k, wt] of opts) { r -= wt; if (r <= 0) { pick = k; break; } }
      w[best] = 1 << pick;
      const q = [best];
      while (q.length) {
        const k = q.pop(), x = k % W, y = (k / W) | 0;
        for (let d = 0; d < 4; d++) {
          const nx = x + D[d][0], ny = y + D[d][1]; if (nx < 0 || ny < 0 || nx >= W || ny >= HH) continue;
          let m = 0; for (let t = 0; t < T.length; t++) if (w[k] & (1 << t)) m |= allow[d][t];
          const nk = ny * W + nx, next = w[nk] & m;
          if (!next) continue retry;
          if (next !== w[nk]) { w[nk] = next; q.push(nk); }
        }
      }
    }
  }
}

// ---- write terrain.bin: heights (delta-coded 16-bit), flow, soil, tiles; gzipped
let lo = Infinity, hi = -Infinity;
for (const h of H) { lo = Math.min(lo, h); hi = Math.max(hi, h); }
const q = Uint16Array.from(H, (h) => Math.round(((h - lo) / (hi - lo)) * 65535));
const hiB = new Uint8Array(N * N), loB = new Uint8Array(N * N);
for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) {
  // predict from the left and upper neighbours so the bytes compress well
  const a = i ? q[p - 1] : 0, b = j ? q[p - N] : 0, c = i && j ? q[p - N - 1] : 0;
  const pred = i && j ? a + b - c : a || b, d = (q[p] - pred) & 0xffff, z = d < 32768 ? d * 2 : (65536 - d) * 2 - 1;
  hiB[p] = z >> 8; loB[p] = z & 255;
}
const half = (src, f) => { // flow and soil at half resolution
  const M = N / 2, out = new Uint8Array(M * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const k = j * 2 * N + i * 2; out[j * M + i] = Math.round(255 * Math.min(1, f((src[k] + src[k + 1] + src[k + N] + src[k + N + 1]) / 4))); }
  return out;
};
const head = Buffer.alloc(16);
head.writeUInt32LE(N, 0); head.writeUInt32LE(TILES, 4); head.writeFloatLE(lo, 8); head.writeFloatLE(hi, 12);
const tiles = Uint8Array.from(collapse(TILES, TILES));
const bin = gzipSync(Buffer.concat([head, hiB, loB, half(flow, (v) => Math.log2(1 + v) / 8), half(soil, (v) => v * 1.4), tiles]), { level: 9 });
writeFileSync("public/art/terrain.bin", bin);

// ---- fields.svg: a small plot pattern for page backgrounds (single ink colour, shown faintly)
{
  const W = 16, HH = 10, S = 40, t = collapse(W, HH);
  const paths = [];
  for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) {
    const X = x * S, Y = y * S, [name, e] = T[t[y * W + x]], c = S / 2;
    const lines = (n, f) => Array.from({ length: n }, (_, i) => f(((i + 0.5) * (S - 8)) / n + 4)).join("");
    if (name === "rowsX") paths.push(lines(5, (o) => `M${X + 5} ${(Y + o).toFixed(1)}h${S - 10}`));
    if (name === "rowsZ") paths.push(lines(5, (o) => `M${(X + o).toFixed(1)} ${Y + 5}v${S - 10}`));
    if (name === "grain") paths.push(lines(4, (o) => `M${X + 6} ${(Y + o).toFixed(1)}q${(S - 12) / 4} -5 ${(S - 12) / 2} 0t${(S - 12) / 2} 0`));
    if (name === "orchard") for (const [a, b] of [[12, 12], [28, 12], [12, 28], [28, 28]]) paths.push(`M${X + a - 5} ${Y + b}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0`);
    if (name === "pasture") paths.push(`M${X + 10} ${Y + 14}l2 -4l2 4M${X + 25} ${Y + 28}l2 -4l2 4`);
    if (e.includes("p")) for (let d = 0; d < 4; d++) if (e[d] === "p") paths.push([`M${X + c - 4} ${Y}v${c - 4}M${X + c + 4} ${Y}v${c - 4}`, `M${X + S} ${Y + c - 4}h${4 - c}M${X + S} ${Y + c + 4}h${4 - c}`, `M${X + c - 4} ${Y + S}v${4 - c}M${X + c + 4} ${Y + S}v${4 - c}`, `M${X} ${Y + c - 4}h${c - 4}M${X} ${Y + c + 4}h${c - 4}`][d]);
    if (name.startsWith("house")) paths.push(`M${X + 11} ${Y + 20}l9 -8l9 8v9h-18z`);
  }
  writeFileSync("public/art/fields.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${W * S}" height="${HH * S}" fill="none" stroke="#197a56" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths.join("")}"/></svg>\n`);
}
console.log(`terrain.bin ${(bin.length / 1024).toFixed(0)} KB, heights ${lo.toFixed(1)} to ${hi.toFixed(1)}`);
