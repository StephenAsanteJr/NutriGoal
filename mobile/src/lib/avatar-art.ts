// NutriGoal avatar art: a Bitmoji-style, fully customizable cartoon character drawn on top of the
// member's measured body shape (lib/silhouette.ts). Original artwork. Pure module with no imports:
// the website (components/AvatarBuild.tsx) and the app (mobile/src/components/Character.tsx) render the
// same primitive list, so both look identical. Keep mobile/src/lib/avatar-art.ts an exact copy.

export type AvatarShape = {
  head: { cx: number; cy: number; rx: number; ry: number };
  body: string;
  top: string;
  tee?: string;
  tank?: string;
  shorts: string;
  feet: { cx: number; cy: number; rx: number; ry: number }[];
};

type Opt<T extends string = string> = { id: T; label: string };

export const FACE_SHAPES = [
  { id: "oval", label: "Oval" }, { id: "round", label: "Round" }, { id: "square", label: "Square" },
  { id: "heart", label: "Heart" }, { id: "long", label: "Long" },
] as const satisfies readonly Opt[];
export const EYES = [
  { id: "round", label: "Round" }, { id: "almond", label: "Almond" }, { id: "wide", label: "Wide" },
  { id: "sleepy", label: "Relaxed" }, { id: "smiling", label: "Smiling" },
] as const satisfies readonly Opt[];
export const EYE_COLORS = [
  { id: "#5b3a21", label: "Brown" }, { id: "#2e1d12", label: "Dark brown" }, { id: "#8a6b2e", label: "Hazel" },
  { id: "#3f7d4a", label: "Green" }, { id: "#3b78b5", label: "Blue" }, { id: "#7b8792", label: "Gray" },
] as const satisfies readonly Opt[];
export const BROWS = [
  { id: "natural", label: "Natural" }, { id: "arched", label: "Arched" }, { id: "straight", label: "Straight" },
  { id: "thick", label: "Thick" }, { id: "thin", label: "Thin" },
] as const satisfies readonly Opt[];
export const NOSES = [
  { id: "small", label: "Small" }, { id: "button", label: "Button" }, { id: "broad", label: "Broad" },
  { id: "pointed", label: "Pointed" }, { id: "curved", label: "Curved" },
] as const satisfies readonly Opt[];
export const MOUTHS = [
  { id: "smile", label: "Smile" }, { id: "grin", label: "Big grin" }, { id: "neutral", label: "Calm" },
  { id: "smirk", label: "Smirk" }, { id: "open", label: "Excited" },
] as const satisfies readonly Opt[];
export const LIPS = [
  { id: "natural", label: "Natural" }, { id: "nude", label: "Nude" }, { id: "rose", label: "Rose" },
  { id: "berry", label: "Berry" }, { id: "coral", label: "Coral" },
] as const satisfies readonly Opt[];
export const GLASSES = [
  { id: "none", label: "None" }, { id: "round", label: "Round" }, { id: "square", label: "Square" }, { id: "sunglasses", label: "Sunglasses" },
] as const satisfies readonly Opt[];
export const HEADWEAR = [
  { id: "none", label: "None" }, { id: "cap", label: "Cap" }, { id: "beanie", label: "Beanie" }, { id: "headband", label: "Headband" },
  { id: "headwrap", label: "Headwrap" }, { id: "hijab", label: "Hijab" },
] as const satisfies readonly Opt[];
export const OUTFITS = [
  { id: "tee", label: "T-shirt" }, { id: "tank", label: "Tank" }, { id: "hoodie", label: "Hoodie" }, { id: "polo", label: "Polo" },
  { id: "jacket", label: "Track jacket" }, { id: "athletic", label: "Athletic" },
] as const satisfies readonly Opt[];
export const OUTFIT_COLORS = [
  { id: "#197a56", label: "BCG green" }, { id: "#cc0000", label: "Bain red" }, { id: "#0c2b15", label: "Midnight" },
  { id: "#f4f4ef", label: "White" }, { id: "#8a948e", label: "Heather gray" }, { id: "#e0a526", label: "Gold" },
] as const satisfies readonly Opt[];
export const BOTTOM_COLORS = [
  { id: "#0c2b15", label: "Midnight" }, { id: "#33403a", label: "Charcoal" }, { id: "#8a948e", label: "Gray" }, { id: "#7a6a4f", label: "Khaki" },
] as const satisfies readonly Opt[];

export type AvatarFeatures = {
  face: (typeof FACE_SHAPES)[number]["id"];
  eyes: (typeof EYES)[number]["id"];
  eyeColor: string;
  brows: (typeof BROWS)[number]["id"];
  nose: (typeof NOSES)[number]["id"];
  mouth: (typeof MOUTHS)[number]["id"];
  lips: (typeof LIPS)[number]["id"];
  glasses: (typeof GLASSES)[number]["id"];
  headwear: (typeof HEADWEAR)[number]["id"];
  outfit: (typeof OUTFITS)[number]["id"];
  outfitColor: string;
  bottomColor: string;
  freckles: boolean;
  blush: boolean;
  earrings: boolean;
};

export const DEFAULT_FEATURES: AvatarFeatures = {
  face: "oval", eyes: "round", eyeColor: "#5b3a21", brows: "natural", nose: "small", mouth: "smile", lips: "natural",
  glasses: "none", headwear: "none", outfit: "tee", outfitColor: "#197a56", bottomColor: "#0c2b15", freckles: false, blush: false, earrings: false,
};

/** Accept stored or posted JSON and keep only known values (anything else falls back to the default). */
export function parseFeatures(raw: unknown, sex?: "male" | "female"): AvatarFeatures {
  let o: Record<string, unknown> = {};
  try {
    o = typeof raw === "string" ? JSON.parse(raw) : raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  } catch {
    o = {};
  }
  const pick = <T extends string>(list: readonly { id: T }[], v: unknown, d: T): T => (list.some((x) => x.id === v) ? (v as T) : d);
  const base = { ...DEFAULT_FEATURES, outfit: sex === "female" ? ("tank" as const) : ("tee" as const), blush: sex === "female" };
  return {
    face: pick(FACE_SHAPES, o.face, base.face),
    eyes: pick(EYES, o.eyes, base.eyes),
    eyeColor: pick(EYE_COLORS, o.eyeColor, base.eyeColor),
    brows: pick(BROWS, o.brows, base.brows),
    nose: pick(NOSES, o.nose, base.nose),
    mouth: pick(MOUTHS, o.mouth, base.mouth),
    lips: pick(LIPS, o.lips, base.lips),
    glasses: pick(GLASSES, o.glasses, base.glasses),
    headwear: pick(HEADWEAR, o.headwear, base.headwear),
    outfit: pick(OUTFITS, o.outfit, base.outfit),
    outfitColor: pick(OUTFIT_COLORS, o.outfitColor, base.outfitColor),
    bottomColor: pick(BOTTOM_COLORS, o.bottomColor, base.bottomColor),
    freckles: typeof o.freckles === "boolean" ? o.freckles : base.freckles,
    blush: typeof o.blush === "boolean" ? o.blush : base.blush,
    earrings: typeof o.earrings === "boolean" ? o.earrings : base.earrings,
  };
}

// ---------- Drawing ----------

/** "SKIN" fills resolve to the renderer's skin gradient. Groups can clip to a path and blink. */
export type Prim =
  | { k: "path"; d: string; fill?: string; stroke?: string; sw?: number; op?: number; cap?: boolean }
  | { k: "ellipse"; cx: number; cy: number; rx: number; ry: number; fill?: string; stroke?: string; sw?: number; op?: number }
  | { k: "circle"; cx: number; cy: number; r: number; fill?: string; stroke?: string; sw?: number; op?: number }
  | { k: "group"; clip?: string; blink?: boolean; children: Prim[] };

export type AvatarLookInput = { skin: string; skinShade: string; hairStyle: string; hairColor: string; facialHair?: string; sex: "male" | "female"; features: AvatarFeatures };

const INK = "#1b1410";
const f1 = (n: number) => Math.round(n * 10) / 10;

/** Darken (amt > 0) or lighten (amt < 0) a hex colour. */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v * (1 - amt) : v + (255 - v) * -amt)));
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const roundRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${f1(x + r)},${f1(y)} H${f1(x + w - r)} Q${f1(x + w)},${f1(y)} ${f1(x + w)},${f1(y + r)} V${f1(y + h - r)} Q${f1(x + w)},${f1(y + h)} ${f1(x + w - r)},${f1(y + h)} H${f1(x + r)} Q${f1(x)},${f1(y + h)} ${f1(x)},${f1(y + h - r)} V${f1(y + r)} Q${f1(x)},${f1(y)} ${f1(x + r)},${f1(y)} Z`;

/** Everything to draw, back to front. */
export function avatarParts(shape: AvatarShape, look: AvatarLookInput): Prim[] {
  const F = look.features;
  const male = look.sex === "male";
  // Slightly larger, friendlier head (anchored at the chin) for the Bitmoji-style look.
  const S = 1.08;
  const base = shape.head;
  const rx = base.rx * S, ry = base.ry * S, cx = base.cx, cy = base.cy + base.ry - ry;
  const H = base.ry / 0.066; // body height in px (see silhouette.ts)
  const hair = look.hairColor;
  const covered = F.headwear === "hijab";
  const wrapped = F.headwear === "headwrap";
  const out: Prim[] = [];
  const col = F.outfitColor;
  const colDark = shade(col, col === "#f4f4ef" ? 0.12 : 0.22);

  // ---- behind the body: long hair, locs, braids, ponytail, afro ----
  if (!covered && !wrapped) out.push(...hairBack(look.hairStyle, hair, cx, cy, rx, ry));

  // ---- body and clothes ----
  out.push({ k: "path", d: shape.body, fill: "SKIN", stroke: look.skinShade, sw: 0.8 });
  const tank = F.outfit === "tank" || F.outfit === "athletic";
  const topPath = tank ? shape.tank ?? shape.top : shape.tee ?? shape.top;
  const clothes: Prim[] = [{ k: "path", d: topPath, fill: F.outfit === "jacket" ? "#f4f4ef" : col }];
  const Y = (k: number) => cy + ry * k; // in head-heights below the head centre (shoulders ≈ 1.5, hips ≈ 6.1)
  if (F.outfit === "jacket") {
    const half = 0.22 * H;
    clothes.push({ k: "group", clip: topPath, children: [
      { k: "path", d: `M${f1(cx - half)},${f1(Y(0.8))} H${f1(cx - rx * 0.16)} V${f1(Y(7))} H${f1(cx - half)} Z`, fill: col },
      { k: "path", d: `M${f1(cx + rx * 0.16)},${f1(Y(0.8))} H${f1(cx + half)} V${f1(Y(7))} H${f1(cx + rx * 0.16)} Z`, fill: col },
      { k: "path", d: `M${f1(cx - half)},${f1(Y(2.9))} H${f1(cx - rx * 0.16)} M${f1(cx + rx * 0.16)},${f1(Y(2.9))} H${f1(cx + half)}`, stroke: "#f4f4ef", sw: rx * 0.12, op: 0.85 },
      { k: "path", d: `M${f1(cx + rx * 0.16)},${f1(Y(1.1))} V${f1(Y(6.3))}`, stroke: colDark, sw: rx * 0.06 },
    ] });
  }
  if (F.outfit === "athletic") {
    clothes.push({ k: "group", clip: topPath, children: [
      { k: "path", d: `M${f1(cx - 0.2 * H)},${f1(Y(1.2))} L${f1(cx - 0.12 * H)},${f1(Y(1.2))} L${f1(cx + 0.2 * H)},${f1(Y(6.4))} L${f1(cx + 0.12 * H)},${f1(Y(6.4))} Z`, fill: col === "#f4f4ef" ? "#197a56" : "#f4f4ef", op: 0.9 },
    ] });
  }
  if (F.outfit === "polo") {
    clothes.push(
      { k: "path", d: `M${f1(cx)},${f1(Y(1.32))} V${f1(Y(2.45))}`, stroke: colDark, sw: rx * 0.05 },
      { k: "circle", cx, cy: Y(1.78), r: rx * 0.05, fill: "#f4f4ef" },
      { k: "circle", cx, cy: Y(2.18), r: rx * 0.05, fill: "#f4f4ef" },
    );
  }
  if (F.outfit === "hoodie") {
    clothes.push(
      { k: "path", d: `M${f1(cx - rx * 1.25)},${f1(Y(4.45))} H${f1(cx + rx * 1.25)} L${f1(cx + rx * 1.55)},${f1(Y(5.7))} H${f1(cx - rx * 1.55)} Z`, fill: colDark, op: 0.9 },
      { k: "path", d: `M${f1(cx - rx * 0.28)},${f1(Y(1.45))} V${f1(Y(2.35))} M${f1(cx + rx * 0.28)},${f1(Y(1.45))} V${f1(Y(2.35))}`, stroke: "#f4f4ef", sw: rx * 0.05, cap: true },
    );
  }
  if (F.outfit !== "jacket") clothes.push({ k: "circle", cx: cx + rx * 0.85, cy: Y(2.4), r: rx * 0.14, fill: col === "#cc0000" ? "#f4f4ef" : "#cc0000", op: 0.9 });
  clothes.push({ k: "path", d: shape.shorts, fill: F.bottomColor });
  out.push({ k: "group", clip: shape.body, children: clothes });
  if (F.outfit === "hoodie") {
    out.push({ k: "path", d: `M${f1(cx - rx * 1.3)},${f1(Y(1.45))} C${f1(cx - rx * 1.45)},${f1(Y(0.65))} ${f1(cx - rx * 0.95)},${f1(Y(0.55))} ${f1(cx - rx * 0.62)},${f1(Y(1.0))} L${f1(cx + rx * 0.62)},${f1(Y(1.0))} C${f1(cx + rx * 0.95)},${f1(Y(0.55))} ${f1(cx + rx * 1.45)},${f1(Y(0.65))} ${f1(cx + rx * 1.3)},${f1(Y(1.45))} Q${f1(cx)},${f1(Y(1.8))} ${f1(cx - rx * 1.3)},${f1(Y(1.45))} Z`, fill: colDark });
  }
  if (F.outfit === "polo") {
    for (const s of [-1, 1]) out.push({ k: "path", d: `M${f1(cx)},${f1(Y(1.3))} L${f1(cx + s * rx * 0.66)},${f1(Y(1.0))} L${f1(cx + s * rx * 0.52)},${f1(Y(1.58))} Z`, fill: shade(col, -0.25) });
  }
  for (const ft of shape.feet) {
    out.push({ k: "ellipse", cx: ft.cx, cy: ft.cy, rx: ft.rx, ry: ft.ry, fill: "#ffffff", stroke: "#0c2b15", sw: 0.9 });
    out.push({ k: "path", d: `M${f1(ft.cx - ft.rx * 0.8)},${f1(ft.cy + ft.ry * 0.35)} L${f1(ft.cx + ft.rx * 0.8)},${f1(ft.cy + ft.ry * 0.35)}`, stroke: "#cc0000", sw: 1.2 });
  }

  // ---- hijab drape (over the shoulders, behind the face) ----
  if (covered) {
    out.push({ k: "path", d: `M${f1(cx)},${f1(cy - ry * 1.24)} C${f1(cx + rx * 1.5)},${f1(cy - ry * 1.2)} ${f1(cx + rx * 1.55)},${f1(cy + ry * 0.9)} ${f1(cx + rx * 1.28)},${f1(Y(1.55))} L${f1(cx + rx * 1.95)},${f1(Y(2.45))} Q${f1(cx)},${f1(Y(3.0))} ${f1(cx - rx * 1.95)},${f1(Y(2.45))} L${f1(cx - rx * 1.28)},${f1(Y(1.55))} C${f1(cx - rx * 1.55)},${f1(cy + ry * 0.9)} ${f1(cx - rx * 1.5)},${f1(cy - ry * 1.2)} ${f1(cx)},${f1(cy - ry * 1.24)} Z`, fill: col === "#f4f4ef" ? "#e6e2d8" : col });
  }

  // ---- ears and head ----
  if (!covered) {
    for (const s of [-1, 1]) out.push({ k: "ellipse", cx: cx + s * rx * 0.98, cy: cy + ry * 0.1, rx: rx * 0.17, ry: ry * 0.21, fill: look.skinShade });
  }
  out.push({ k: "path", d: headPath(F.face, cx, cy, rx, ry), fill: look.skin, stroke: look.skinShade, sw: 0.8 });

  // ---- cheeks ----
  if (F.blush) for (const s of [-1, 1]) out.push({ k: "circle", cx: cx + s * rx * 0.56, cy: cy + ry * 0.36, r: rx * 0.14, fill: "#e0707a", op: 0.25 });
  if (F.freckles) for (const s of [-1, 1]) for (const [dx, dy] of [[0.46, 0.27], [0.56, 0.31], [0.51, 0.37], [0.62, 0.25]]) {
    out.push({ k: "circle", cx: cx + s * rx * dx, cy: cy + ry * dy, r: rx * 0.022, fill: shade(look.skinShade, 0.25), op: 0.75 });
  }

  // ---- eyes (blink together) ----
  out.push({ k: "group", blink: F.eyes !== "smiling", children: eyes(F, male, look, cx, cy, rx, ry) });
  out.push(...brows(F.brows, male, hair, cx, cy, rx, ry));
  out.push(...nose(F.nose, look.skinShade, cx, cy, rx, ry));

  // ---- facial hair, then mouth ----
  const facial = look.facialHair ?? "none";
  if (facial === "beard" || facial === "stubble") {
    out.push({ k: "path", d: `M${f1(cx - rx * 0.98)},${f1(cy)} C${f1(cx - rx * 0.95)},${f1(cy + ry * 0.85)} ${f1(cx - rx * 0.45)},${f1(cy + ry * 1.1)} ${f1(cx)},${f1(cy + ry * 1.1)} C${f1(cx + rx * 0.45)},${f1(cy + ry * 1.1)} ${f1(cx + rx * 0.95)},${f1(cy + ry * 0.85)} ${f1(cx + rx * 0.98)},${f1(cy)} C${f1(cx + rx * 0.78)},${f1(cy + ry * 0.36)} ${f1(cx + rx * 0.5)},${f1(cy + ry * 0.3)} ${f1(cx)},${f1(cy + ry * 0.33)} C${f1(cx - rx * 0.5)},${f1(cy + ry * 0.3)} ${f1(cx - rx * 0.78)},${f1(cy + ry * 0.36)} ${f1(cx - rx * 0.98)},${f1(cy)} Z`, fill: hair, op: facial === "stubble" ? 0.22 : 0.95 });
  }
  if (facial === "beard") out.push({ k: "ellipse", cx, cy: cy + ry * 0.53, rx: rx * 0.34, ry: ry * 0.14, fill: look.skin });
  if (facial === "mustache" || facial === "beard") out.push({ k: "path", d: `M${f1(cx - rx * 0.3)},${f1(cy + ry * 0.38)} Q${f1(cx)},${f1(cy + ry * 0.26)} ${f1(cx + rx * 0.3)},${f1(cy + ry * 0.38)}`, stroke: hair, sw: rx * 0.11, cap: true });
  out.push(...mouth(F, male, cx, cy, rx, ry));

  // ---- hair (front), headwear, glasses, earrings ----
  if (!covered && !wrapped) out.push(...hairFront(look.hairStyle, hair, male, cx, cy, rx, ry));
  out.push(...headwear(F.headwear, col, cx, cy, rx, ry));
  out.push(...glasses(F.glasses, cx, cy, rx, ry));
  if (F.earrings && !covered) for (const s of [-1, 1]) out.push({ k: "circle", cx: cx + s * rx * 1.0, cy: cy + ry * 0.3, r: rx * 0.065, fill: "#e0a526", stroke: "#b07d12", sw: 0.4 });
  return out;
}

function headPath(face: AvatarFeatures["face"], cx: number, cy: number, rx: number, ry: number) {
  const ell = (a: number, b: number) => `M${f1(cx - a)},${f1(cy)} A${f1(a)},${f1(b)} 0 1 0 ${f1(cx + a)},${f1(cy)} A${f1(a)},${f1(b)} 0 1 0 ${f1(cx - a)},${f1(cy)} Z`;
  switch (face) {
    case "round": return ell(rx * 1.05, ry * 0.97);
    case "long": return ell(rx * 0.92, ry * 1.04);
    case "square": return `M${f1(cx - rx)},${f1(cy - ry * 0.3)} C${f1(cx - rx)},${f1(cy - ry * 1.05)} ${f1(cx + rx)},${f1(cy - ry * 1.05)} ${f1(cx + rx)},${f1(cy - ry * 0.3)} L${f1(cx + rx * 0.98)},${f1(cy + ry * 0.5)} Q${f1(cx + rx * 0.94)},${f1(cy + ry * 0.98)} ${f1(cx + rx * 0.45)},${f1(cy + ry * 1.0)} L${f1(cx - rx * 0.45)},${f1(cy + ry * 1.0)} Q${f1(cx - rx * 0.94)},${f1(cy + ry * 0.98)} ${f1(cx - rx * 0.98)},${f1(cy + ry * 0.5)} Z`;
    case "heart": return `M${f1(cx - rx * 1.02)},${f1(cy - ry * 0.2)} C${f1(cx - rx * 1.06)},${f1(cy - ry * 1.08)} ${f1(cx + rx * 1.06)},${f1(cy - ry * 1.08)} ${f1(cx + rx * 1.02)},${f1(cy - ry * 0.2)} C${f1(cx + rx * 0.98)},${f1(cy + ry * 0.45)} ${f1(cx + rx * 0.42)},${f1(cy + ry * 1.0)} ${f1(cx)},${f1(cy + ry * 1.03)} C${f1(cx - rx * 0.42)},${f1(cy + ry * 1.0)} ${f1(cx - rx * 0.98)},${f1(cy + ry * 0.45)} ${f1(cx - rx * 1.02)},${f1(cy - ry * 0.2)} Z`;
    default: return ell(rx, ry);
  }
}

function eyes(F: AvatarFeatures, male: boolean, look: AvatarLookInput, cx: number, cy: number, rx: number, ry: number): Prim[] {
  const out: Prim[] = [];
  const size = { round: [0.15, 0.155, 0.095], wide: [0.17, 0.185, 0.11], almond: [0.17, 0.11, 0.08], sleepy: [0.15, 0.14, 0.088], smiling: [0.15, 0.12, 0] }[F.eyes];
  for (const s of [-1, 1]) {
    const ex = cx + s * rx * 0.36, ey = cy + ry * 0.05;
    const wx = rx * size[0], wy = ry * size[1], ir = rx * size[2];
    if (F.eyes === "smiling") {
      out.push({ k: "path", d: `M${f1(ex - wx)},${f1(ey + wy * 0.3)} Q${f1(ex)},${f1(ey - wy * 1.1)} ${f1(ex + wx)},${f1(ey + wy * 0.3)}`, stroke: INK, sw: rx * 0.055, cap: true });
      continue;
    }
    if (F.eyes === "almond") out.push({ k: "path", d: `M${f1(ex - wx)},${f1(ey)} Q${f1(ex)},${f1(ey - wy * 1.7)} ${f1(ex + wx)},${f1(ey)} Q${f1(ex)},${f1(ey + wy * 1.35)} ${f1(ex - wx)},${f1(ey)} Z`, fill: "#ffffff", stroke: INK, sw: rx * 0.02 });
    else out.push({ k: "ellipse", cx: ex, cy: ey, rx: wx, ry: wy, fill: "#ffffff", stroke: INK, sw: rx * 0.02 });
    const iy = ey + (F.eyes === "sleepy" ? wy * 0.25 : wy * 0.08);
    out.push({ k: "circle", cx: ex + s * rx * -0.01, cy: iy, r: ir, fill: F.eyeColor });
    out.push({ k: "circle", cx: ex + s * rx * -0.01, cy: iy, r: ir * 0.5, fill: INK });
    out.push({ k: "circle", cx: ex + ir * 0.38, cy: iy - ir * 0.38, r: ir * 0.32, fill: "#ffffff" });
    if (F.eyes === "sleepy") {
      out.push({ k: "path", d: `M${f1(ex - wx * 1.15)},${f1(ey - wy * 1.25)} H${f1(ex + wx * 1.15)} V${f1(ey - wy * 0.05)} Q${f1(ex)},${f1(ey + wy * 0.2)} ${f1(ex - wx * 1.15)},${f1(ey - wy * 0.05)} Z`, fill: look.skin });
      out.push({ k: "path", d: `M${f1(ex - wx * 1.05)},${f1(ey - wy * 0.05)} Q${f1(ex)},${f1(ey + wy * 0.2)} ${f1(ex + wx * 1.05)},${f1(ey - wy * 0.05)}`, stroke: INK, sw: rx * 0.045, cap: true });
    } else {
      out.push({ k: "path", d: `M${f1(ex - wx * 1.08)},${f1(ey - wy * 0.15)} Q${f1(ex)},${f1(ey - wy * 1.45)} ${f1(ex + wx * 1.08)},${f1(ey - wy * 0.15)}`, stroke: INK, sw: rx * 0.04, cap: true });
    }
    if (!male) out.push({ k: "path", d: `M${f1(ex + s * wx * 0.9)},${f1(ey - wy * 0.55)} l${f1(s * rx * 0.08)},${f1(-ry * 0.06)}`, stroke: INK, sw: rx * 0.035, cap: true });
  }
  return out;
}

function brows(style: AvatarFeatures["brows"], male: boolean, hair: string, cx: number, cy: number, rx: number, ry: number): Prim[] {
  const by = cy - ry * 0.23;
  const w = { natural: male ? 0.1 : 0.075, arched: 0.07, straight: 0.09, thick: 0.14, thin: 0.045 }[style];
  const lift = { natural: 0.07, arched: 0.14, straight: 0, thick: 0.04, thin: 0.08 }[style];
  return [-1, 1].map((s) => {
    const inner = cx + s * rx * 0.19, outer = cx + s * rx * 0.57, mid = cx + s * rx * 0.4;
    const d = style === "straight"
      ? `M${f1(inner)},${f1(by)} L${f1(outer)},${f1(by - ry * 0.02)}`
      : `M${f1(inner)},${f1(by + ry * 0.02)} Q${f1(mid)},${f1(by - ry * lift)} ${f1(outer)},${f1(by + ry * 0.02)}`;
    return { k: "path" as const, d, stroke: hair, sw: rx * w, cap: true };
  });
}

function nose(style: AvatarFeatures["nose"], tone: string, cx: number, cy: number, rx: number, ry: number): Prim[] {
  switch (style) {
    case "button": return [{ k: "ellipse", cx, cy: cy + ry * 0.25, rx: rx * 0.075, ry: ry * 0.048, fill: tone, op: 0.7 }];
    case "broad": return [{ k: "path", d: `M${f1(cx - rx * 0.13)},${f1(cy + ry * 0.21)} Q${f1(cx - rx * 0.16)},${f1(cy + ry * 0.3)} ${f1(cx - rx * 0.06)},${f1(cy + ry * 0.3)} Q${f1(cx)},${f1(cy + ry * 0.33)} ${f1(cx + rx * 0.06)},${f1(cy + ry * 0.3)} Q${f1(cx + rx * 0.16)},${f1(cy + ry * 0.3)} ${f1(cx + rx * 0.13)},${f1(cy + ry * 0.21)}`, stroke: tone, sw: 1.1, cap: true }];
    case "pointed": return [{ k: "path", d: `M${f1(cx + rx * 0.02)},${f1(cy + ry * 0.02)} L${f1(cx + rx * 0.09)},${f1(cy + ry * 0.25)} L${f1(cx - rx * 0.03)},${f1(cy + ry * 0.27)}`, stroke: tone, sw: 1.1, cap: true }];
    case "curved": return [{ k: "path", d: `M${f1(cx - rx * 0.01)},${f1(cy + ry * 0.04)} Q${f1(cx + rx * 0.13)},${f1(cy + ry * 0.22)} ${f1(cx + rx * 0.02)},${f1(cy + ry * 0.28)}`, stroke: tone, sw: 1.1, cap: true }];
    default: return [{ k: "path", d: `M${f1(cx - rx * 0.07)},${f1(cy + ry * 0.21)} Q${f1(cx)},${f1(cy + ry * 0.31)} ${f1(cx + rx * 0.07)},${f1(cy + ry * 0.21)}`, stroke: tone, sw: 1, cap: true }];
  }
}

function mouth(F: AvatarFeatures, male: boolean, cx: number, cy: number, rx: number, ry: number): Prim[] {
  const lip = F.lips === "natural" ? (male ? "#5a3328" : "#9c3b48") : { nude: "#a0645a", rose: "#c04a63", berry: "#7c2140", coral: "#d9624f" }[F.lips];
  const my = cy + ry * 0.48;
  const w = rx * (male && F.lips === "natural" ? 0.06 : 0.075);
  switch (F.mouth) {
    case "grin":
      return [{ k: "path", d: `M${f1(cx - rx * 0.28)},${f1(my - ry * 0.05)} Q${f1(cx)},${f1(my + ry * 0.22)} ${f1(cx + rx * 0.28)},${f1(my - ry * 0.05)} Q${f1(cx)},${f1(my + ry * 0.02)} ${f1(cx - rx * 0.28)},${f1(my - ry * 0.05)} Z`, fill: "#ffffff", stroke: lip, sw: rx * 0.045 }];
    case "neutral":
      return [{ k: "path", d: `M${f1(cx - rx * 0.2)},${f1(my)} Q${f1(cx)},${f1(my + ry * 0.03)} ${f1(cx + rx * 0.2)},${f1(my)}`, stroke: lip, sw: w, cap: true }];
    case "smirk":
      return [{ k: "path", d: `M${f1(cx - rx * 0.18)},${f1(my + ry * 0.02)} Q${f1(cx + rx * 0.05)},${f1(my + ry * 0.07)} ${f1(cx + rx * 0.27)},${f1(my - ry * 0.06)}`, stroke: lip, sw: w, cap: true }];
    case "open":
      return [
        { k: "path", d: `M${f1(cx - rx * 0.23)},${f1(my - ry * 0.04)} Q${f1(cx)},${f1(my + ry * 0.28)} ${f1(cx + rx * 0.23)},${f1(my - ry * 0.04)} Q${f1(cx)},${f1(my + ry * 0.02)} ${f1(cx - rx * 0.23)},${f1(my - ry * 0.04)} Z`, fill: "#5a1f22", stroke: lip, sw: rx * 0.04 },
        { k: "ellipse", cx, cy: my + ry * 0.12, rx: rx * 0.1, ry: ry * 0.045, fill: "#e06a6a" },
      ];
    default:
      return [{ k: "path", d: `M${f1(cx - rx * 0.26)},${f1(my - ry * 0.04)} Q${f1(cx)},${f1(my + ry * 0.13)} ${f1(cx + rx * 0.26)},${f1(my - ry * 0.04)}`, stroke: lip, sw: w, cap: true }];
  }
}

function capPath(cx: number, cy: number, rx: number, ry: number) {
  return `M${f1(cx - rx * 1.04)},${f1(cy + ry * 0.08)} C${f1(cx - rx * 1.12)},${f1(cy - ry * 1.4)} ${f1(cx + rx * 1.12)},${f1(cy - ry * 1.4)} ${f1(cx + rx * 1.04)},${f1(cy + ry * 0.08)} L${f1(cx + rx * 0.9)},${f1(cy - ry * 0.32)} Q${f1(cx + rx * 0.3)},${f1(cy - ry * 0.62)} ${f1(cx - rx * 0.15)},${f1(cy - ry * 0.42)} Q${f1(cx - rx * 0.6)},${f1(cy - ry * 0.55)} ${f1(cx - rx * 0.9)},${f1(cy - ry * 0.3)} Z`;
}

function hairBack(style: string, c: string, cx: number, cy: number, rx: number, ry: number): Prim[] {
  switch (style) {
    case "long":
    case "wavy":
      return [{ k: "path", d: `M${f1(cx - rx * 1.08)},${f1(cy - ry * 0.2)} C${f1(cx - rx * 1.4)},${f1(cy + ry * 1.2)} ${f1(cx - rx * 1.25)},${f1(cy + ry * 2.2)} ${f1(cx - rx * 0.7)},${f1(cy + ry * 2.3)} L${f1(cx + rx * 0.7)},${f1(cy + ry * 2.3)} C${f1(cx + rx * 1.25)},${f1(cy + ry * 2.2)} ${f1(cx + rx * 1.4)},${f1(cy + ry * 1.2)} ${f1(cx + rx * 1.08)},${f1(cy - ry * 0.2)} Z`, fill: c }];
    case "afro":
      return [{ k: "ellipse", cx, cy: cy - ry * 0.3, rx: rx * 1.55, ry: ry * 1.32, fill: c }];
    case "locs":
      return Array.from({ length: 9 }, (_, i) => {
        const x = cx - rx * 1.05 + (i * rx * 2.1) / 8;
        const len = ry * (1.9 + (i % 3) * 0.15);
        return { k: "path" as const, d: `M${f1(x)},${f1(cy - ry * 0.4)} L${f1(x + (i < 4 ? -rx * 0.12 : i > 4 ? rx * 0.12 : 0))},${f1(cy + len)}`, stroke: c, sw: rx * 0.24, cap: true };
      });
    case "braids":
      return [-1, 1].flatMap((s) => Array.from({ length: 7 }, (_, i) => ({ k: "ellipse" as const, cx: cx + s * rx * (1.0 - i * 0.02), cy: cy + ry * (0.2 + i * 0.34), rx: rx * 0.17, ry: ry * 0.19, fill: c, stroke: shade(c, -0.15), sw: 0.5 })));
    case "ponytail":
      return [{ k: "path", d: `M${f1(cx + rx * 0.7)},${f1(cy - ry * 0.75)} C${f1(cx + rx * 1.7)},${f1(cy - ry * 0.6)} ${f1(cx + rx * 1.6)},${f1(cy + ry * 1.2)} ${f1(cx + rx * 1.15)},${f1(cy + ry * 1.7)} C${f1(cx + rx * 1.25)},${f1(cy + ry * 0.8)} ${f1(cx + rx * 1.05)},${f1(cy - ry * 0.1)} ${f1(cx + rx * 0.7)},${f1(cy - ry * 0.4)} Z`, fill: c }];
    default:
      return [];
  }
}

function hairFront(style: string, c: string, male: boolean, cx: number, cy: number, rx: number, ry: number): Prim[] {
  const cap = capPath(cx, cy, rx, ry);
  switch (style) {
    case "bald": return [{ k: "ellipse", cx: cx - rx * 0.3, cy: cy - ry * 0.7, rx: rx * 0.25, ry: ry * 0.1, fill: "#ffffff", op: 0.25 }];
    case "buzz": return [{ k: "path", d: cap, fill: c, op: 0.55 }];
    case "waves": return [
      { k: "path", d: cap, fill: c, op: 0.8 },
      ...[0.5, 0.75, 1.0].map((k) => ({ k: "path" as const, d: `M${f1(cx - rx * 0.75)},${f1(cy - ry * k)} Q${f1(cx - rx * 0.37)},${f1(cy - ry * (k + 0.1))} ${f1(cx)},${f1(cy - ry * k)} Q${f1(cx + rx * 0.37)},${f1(cy - ry * (k + 0.1))} ${f1(cx + rx * 0.75)},${f1(cy - ry * k)}`, stroke: shade(c, -0.3), sw: rx * 0.04, op: 0.6 })),
    ];
    case "curly":
      return [
        ...Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI * (1.02 + (i / 10) * 0.96);
          return { k: "circle" as const, cx: cx + Math.cos(a) * rx * 0.95, cy: cy - ry * 0.05 + Math.sin(a) * ry * 0.95, r: rx * 0.3, fill: c };
        }),
        { k: "ellipse", cx, cy: cy - ry * 0.62, rx: rx * 0.85, ry: ry * 0.42, fill: c },
      ];
    case "afro":
      return Array.from({ length: 7 }, (_, i) => ({ k: "circle" as const, cx: cx - rx * 0.78 + i * rx * 0.26, cy: cy - ry * 0.62 + (i % 2) * ry * 0.06, r: rx * 0.24, fill: c }));
    case "bun":
      return [{ k: "circle", cx, cy: cy - ry * 1.12, r: rx * 0.42, fill: c }, { k: "path", d: cap, fill: c }];
    case "braids":
      return [{ k: "path", d: cap, fill: c }, { k: "path", d: `M${f1(cx)},${f1(cy - ry * 0.96)} L${f1(cx)},${f1(cy - ry * 0.45)}`, stroke: shade(c, -0.35), sw: rx * 0.04 }];
    case "locs":
      return [{ k: "path", d: cap, fill: c }, ...Array.from({ length: 5 }, (_, i) => ({ k: "path" as const, d: `M${f1(cx - rx * 0.6 + i * rx * 0.3)},${f1(cy - ry * 0.95)} L${f1(cx - rx * 0.62 + i * rx * 0.3)},${f1(cy - ry * 0.4)}`, stroke: shade(c, -0.25), sw: rx * 0.05, op: 0.7 }))];
    case "ponytail":
      return [{ k: "path", d: `M${f1(cx - rx * 1.03)},${f1(cy - ry * 0.05)} C${f1(cx - rx * 1.1)},${f1(cy - ry * 1.37)} ${f1(cx + rx * 1.1)},${f1(cy - ry * 1.37)} ${f1(cx + rx * 1.03)},${f1(cy - ry * 0.05)} Q${f1(cx + rx * 0.6)},${f1(cy - ry * 0.75)} ${f1(cx - rx * 0.1)},${f1(cy - ry * 0.6)} Q${f1(cx - rx * 0.75)},${f1(cy - ry * 0.55)} ${f1(cx - rx * 1.03)},${f1(cy - ry * 0.05)} Z`, fill: c }];
    case "wavy":
      return [{ k: "path", d: cap, fill: c }, { k: "path", d: `M${f1(cx - rx * 0.9)},${f1(cy - ry * 0.3)} Q${f1(cx - rx * 1.1)},${f1(cy + ry * 0.2)} ${f1(cx - rx * 0.95)},${f1(cy + ry * 0.6)}`, stroke: c, sw: rx * 0.2, cap: true }];
    case "long":
      return [{ k: "path", d: cap, fill: c }];
    case "spiky":
      return [{ k: "path", d: `M${f1(cx - rx * 1.02)},${f1(cy - ry * 0.1)} L${f1(cx - rx * 0.95)},${f1(cy - ry * 0.85)} L${f1(cx - rx * 0.62)},${f1(cy - ry * 1.32)} L${f1(cx - rx * 0.42)},${f1(cy - ry * 1.02)} L${f1(cx - rx * 0.12)},${f1(cy - ry * 1.42)} L${f1(cx + rx * 0.1)},${f1(cy - ry * 1.05)} L${f1(cx + rx * 0.42)},${f1(cy - ry * 1.38)} L${f1(cx + rx * 0.55)},${f1(cy - ry * 1.0)} L${f1(cx + rx * 0.92)},${f1(cy - ry * 1.18)} L${f1(cx + rx * 1.02)},${f1(cy - ry * 0.1)} L${f1(cx + rx * 0.9)},${f1(cy - ry * 0.4)} L${f1(cx - rx * 0.9)},${f1(cy - ry * 0.4)} Z`, fill: c }];
    case "short":
    default:
      return male
        ? [{ k: "path", d: `M${f1(cx - rx * 1.02)},${f1(cy - ry * 0.05)} C${f1(cx - rx * 1.08)},${f1(cy - ry * 1.37)} ${f1(cx + rx * 1.08)},${f1(cy - ry * 1.37)} ${f1(cx + rx * 1.02)},${f1(cy - ry * 0.05)} L${f1(cx + rx * 0.92)},${f1(cy - ry * 0.38)} L${f1(cx - rx * 0.92)},${f1(cy - ry * 0.38)} Z`, fill: c }]
        : [{ k: "path", d: cap, fill: c }];
  }
}

function headwear(kind: AvatarFeatures["headwear"], col: string, cx: number, cy: number, rx: number, ry: number): Prim[] {
  const dark = shade(col, col === "#f4f4ef" ? 0.15 : 0.25);
  switch (kind) {
    case "cap":
      return [
        { k: "path", d: `M${f1(cx - rx * 1.07)},${f1(cy - ry * 0.18)} C${f1(cx - rx * 1.12)},${f1(cy - ry * 1.32)} ${f1(cx + rx * 1.12)},${f1(cy - ry * 1.32)} ${f1(cx + rx * 1.07)},${f1(cy - ry * 0.18)} Q${f1(cx)},${f1(cy - ry * 0.38)} ${f1(cx - rx * 1.07)},${f1(cy - ry * 0.18)} Z`, fill: col },
        { k: "path", d: `M${f1(cx - rx * 1.08)},${f1(cy - ry * 0.22)} Q${f1(cx + rx * 0.2)},${f1(cy - ry * 0.46)} ${f1(cx + rx * 1.6)},${f1(cy - ry * 0.14)} Q${f1(cx + rx * 0.4)},${f1(cy - ry * 0.04)} ${f1(cx - rx * 1.08)},${f1(cy - ry * 0.22)} Z`, fill: dark },
        { k: "circle", cx, cy: cy - ry * 1.05, r: rx * 0.08, fill: dark },
      ];
    case "beanie":
      return [
        { k: "path", d: `M${f1(cx - rx * 1.08)},${f1(cy - ry * 0.3)} C${f1(cx - rx * 1.14)},${f1(cy - ry * 1.5)} ${f1(cx + rx * 1.14)},${f1(cy - ry * 1.5)} ${f1(cx + rx * 1.08)},${f1(cy - ry * 0.3)} Z`, fill: col },
        { k: "path", d: roundRect(cx - rx * 1.12, cy - ry * 0.5, rx * 2.24, ry * 0.3, ry * 0.08), fill: dark },
        { k: "circle", cx, cy: cy - ry * 1.24, r: rx * 0.2, fill: dark },
      ];
    case "headband":
      return [{ k: "path", d: `M${f1(cx - rx * 1.03)},${f1(cy - ry * 0.44)} Q${f1(cx)},${f1(cy - ry * 0.66)} ${f1(cx + rx * 1.03)},${f1(cy - ry * 0.44)} L${f1(cx + rx * 1.0)},${f1(cy - ry * 0.29)} Q${f1(cx)},${f1(cy - ry * 0.49)} ${f1(cx - rx * 1.0)},${f1(cy - ry * 0.29)} Z`, fill: col === "#cc0000" ? "#f4f4ef" : "#cc0000" }];
    case "headwrap":
      return [
        { k: "path", d: `M${f1(cx - rx * 1.08)},${f1(cy - ry * 0.12)} C${f1(cx - rx * 1.28)},${f1(cy - ry * 1.6)} ${f1(cx + rx * 1.28)},${f1(cy - ry * 1.6)} ${f1(cx + rx * 1.08)},${f1(cy - ry * 0.12)} Q${f1(cx)},${f1(cy - ry * 0.48)} ${f1(cx - rx * 1.08)},${f1(cy - ry * 0.12)} Z`, fill: col },
        { k: "path", d: `M${f1(cx - rx * 0.9)},${f1(cy - ry * 0.55)} Q${f1(cx)},${f1(cy - ry * 1.15)} ${f1(cx + rx * 0.9)},${f1(cy - ry * 0.55)} M${f1(cx - rx * 0.7)},${f1(cy - ry * 0.95)} Q${f1(cx)},${f1(cy - ry * 1.4)} ${f1(cx + rx * 0.7)},${f1(cy - ry * 0.95)}`, stroke: dark, sw: rx * 0.05, op: 0.8 },
        { k: "ellipse", cx: cx - rx * 0.2, cy: cy - ry * 1.22, rx: rx * 0.28, ry: ry * 0.18, fill: dark },
        { k: "ellipse", cx: cx + rx * 0.2, cy: cy - ry * 1.22, rx: rx * 0.28, ry: ry * 0.18, fill: col },
      ];
    case "hijab":
      return [{ k: "path", d: `M${f1(cx - rx * 1.06)},${f1(cy + ry * 0.4)} C${f1(cx - rx * 1.16)},${f1(cy - ry * 1.5)} ${f1(cx + rx * 1.16)},${f1(cy - ry * 1.5)} ${f1(cx + rx * 1.06)},${f1(cy + ry * 0.4)} C${f1(cx + rx * 0.94)},${f1(cy - ry * 0.8)} ${f1(cx - rx * 0.94)},${f1(cy - ry * 0.8)} ${f1(cx - rx * 1.06)},${f1(cy + ry * 0.4)} Z`, fill: col === "#f4f4ef" ? "#e6e2d8" : col }];
    default:
      return [];
  }
}

function glasses(kind: AvatarFeatures["glasses"], cx: number, cy: number, rx: number, ry: number): Prim[] {
  if (kind === "none") return [];
  const out: Prim[] = [];
  const ey = cy + ry * 0.05;
  const frame = kind === "sunglasses" ? "#111111" : "#2a211c";
  for (const s of [-1, 1]) {
    const ex = cx + s * rx * 0.36;
    if (kind === "round") out.push({ k: "circle", cx: ex, cy: ey, r: rx * 0.21, fill: "#ffffff", op: 0.12, stroke: frame, sw: rx * 0.045 });
    else out.push({ k: "path", d: roundRect(ex - rx * 0.22, ey - ry * 0.15, rx * 0.44, ry * 0.28, rx * 0.07), fill: kind === "sunglasses" ? "#111111" : "#ffffff", op: kind === "sunglasses" ? 0.92 : 0.12, stroke: frame, sw: rx * 0.045 });
    if (kind === "sunglasses") out.push({ k: "path", d: `M${f1(ex - rx * 0.12)},${f1(ey - ry * 0.06)} l${f1(rx * 0.1)},${f1(-ry * 0.05)}`, stroke: "#ffffff", sw: rx * 0.04, op: 0.6, cap: true });
    out.push({ k: "path", d: `M${f1(ex + s * rx * 0.21)},${f1(ey - ry * 0.04)} L${f1(cx + s * rx * 0.96)},${f1(ey - ry * 0.08)}`, stroke: frame, sw: rx * 0.04 });
  }
  out.push({ k: "path", d: `M${f1(cx - rx * 0.15)},${f1(ey - ry * 0.03)} Q${f1(cx)},${f1(ey - ry * 0.1)} ${f1(cx + rx * 0.15)},${f1(ey - ry * 0.03)}`, stroke: frame, sw: rx * 0.04 });
  return out;
}
