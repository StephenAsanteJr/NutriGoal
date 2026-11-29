import { useMemo } from "react";
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Stop } from "react-native-svg";
import { silhouette, VIEW, type Sex } from "@/lib/silhouette";
import { avatarParts, parseFeatures, type AvatarFeatures, type Prim } from "@/lib/avatar-art";

export type Look = { skin: string; skinShade: string; hairStyle: string; hairColor: string; facialHair?: string; features?: AvatarFeatures };

/**
 * The member's Bitmoji-style character on their measured body. Same drawing as the website
 * (lib/avatar-art.ts is an exact copy of the website's file).
 */
export function Character({ sex, heightCm, weightKg, bodyFatPct, look, height = 220, ghost }: {
  sex: Sex; heightCm: number; weightKg: number; bodyFatPct: number; look: Look; height?: number; ghost?: { weightKg: number; bodyFatPct: number };
}) {
  const s = useMemo(() => silhouette({ sex, heightCm, weightKg, bodyFatPct }), [sex, heightCm, weightKg, bodyFatPct]);
  const g = useMemo(() => (ghost ? silhouette({ sex, heightCm, weightKg: ghost.weightKg, bodyFatPct: ghost.bodyFatPct }) : null), [ghost, sex, heightCm]);
  const parts = useMemo(
    () => avatarParts(s, { skin: look.skin, skinShade: look.skinShade, hairStyle: look.hairStyle, hairColor: look.hairColor, facialHair: sex === "male" ? look.facialHair ?? "none" : "none", sex, features: look.features ?? parseFeatures(null, sex) }),
    [s, look, sex],
  );
  const y0 = Math.max(0, Math.floor(s.topY - 20));
  const vbH = VIEW.height - y0;

  let clipN = 0;
  const render = (p: Prim, i: number): React.ReactNode => {
    const fill = "fill" in p && p.fill ? (p.fill === "SKIN" ? "url(#skin)" : p.fill) : "none";
    const common = { fill, stroke: "stroke" in p ? p.stroke : undefined, strokeWidth: "sw" in p ? p.sw : undefined, opacity: "op" in p ? p.op : undefined };
    if (p.k === "path") return <Path key={i} d={p.d} {...common} strokeLinecap={p.cap ? "round" : undefined} strokeLinejoin={p.cap ? "round" : undefined} />;
    if (p.k === "ellipse") return <Ellipse key={i} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} {...common} />;
    if (p.k === "circle") return <Circle key={i} cx={p.cx} cy={p.cy} r={p.r} {...common} />;
    const id = p.clip ? `clip${clipN++}` : undefined;
    return (
      <G key={i} clipPath={id ? `url(#${id})` : undefined}>
        {id && (
          <Defs>
            <ClipPath id={id}>
              <Path d={p.clip} />
            </ClipPath>
          </Defs>
        )}
        {p.children.map(render)}
      </G>
    );
  };

  return (
    <Svg width={(height * VIEW.width) / vbH} height={height} viewBox={`0 ${y0} ${VIEW.width} ${vbH}`}>
      <Defs>
        <LinearGradient id="skin" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor={look.skinShade} />
          <Stop offset="0.3" stopColor={look.skin} />
          <Stop offset="0.7" stopColor={look.skin} />
          <Stop offset="1" stopColor={look.skinShade} />
        </LinearGradient>
      </Defs>
      {g && (
        <G opacity={0.9}>
          <Path d={g.body} fill="none" stroke="#21bf61" strokeWidth={2} strokeDasharray="1.5 4" strokeLinecap="round" />
        </G>
      )}
      {parts.map(render)}
    </Svg>
  );
}
