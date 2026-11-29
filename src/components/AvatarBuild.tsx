"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { silhouette, VIEW, type SilhouetteShape } from "@/lib/silhouette";
import { formatWeight, type Sex } from "@/lib/biometrics";
import { skinTone } from "@/lib/domain";
import { avatarParts, parseFeatures, type AvatarFeatures, type Prim } from "@/lib/avatar-art";

export type AvatarLook = { skinTone: string; hairStyle: string; hairColor: string; facialHair?: string; features?: AvatarFeatures };

type Props = {
  sex: Sex;
  heightCm: number;
  weightKg: number;
  bodyFatPct: number;
  goalWeightKg: number;
  goalBodyFatPct: number;
  weeks: number;
  units: "imperial" | "metric";
  heightLabel: string;
  look: AvatarLook;
  /** "full" shows the Today/Goal controls and the side-by-side comparison. */
  variant?: "full" | "compact";
  className?: string;
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Animated character version of the member's build. Shape follows height, lean
 * mass and body fat; colours follow the member's chosen skin tone and hair.
 * The slider / play button morphs the character from today's body to the goal body.
 */
export function AvatarBuild(p: Props) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const raf = useRef<number | null>(null);
  const variant = p.variant ?? "full";

  const w = p.weightKg + (p.goalWeightKg - p.weightKg) * t;
  const bf = p.bodyFatPct + (p.goalBodyFatPct - p.bodyFatPct) * t;
  const shape = useMemo(() => silhouette({ sex: p.sex, heightCm: p.heightCm, weightKg: w, bodyFatPct: bf }), [p.sex, p.heightCm, w, bf]);
  const start = useMemo(
    () => silhouette({ sex: p.sex, heightCm: p.heightCm, weightKg: p.weightKg, bodyFatPct: p.bodyFatPct }),
    [p.sex, p.heightCm, p.weightKg, p.bodyFatPct],
  );
  const goal = useMemo(
    () => silhouette({ sex: p.sex, heightCm: p.heightCm, weightKg: p.goalWeightKg, bodyFatPct: p.goalBodyFatPct }),
    [p.sex, p.heightCm, p.goalWeightKg, p.goalBodyFatPct],
  );
  const ghost = t < 0.5 ? goal : start;

  useEffect(() => () => {
    if (raf.current) cancelAnimationFrame(raf.current);
  }, []);

  function animateTo(target: number) {
    if (raf.current) cancelAnimationFrame(raf.current);
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setT(target);
      return;
    }
    const from = t;
    const dur = 2200 * Math.abs(target - from) + 200;
    const t0 = performance.now();
    setPlaying(true);
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      setT(from + (target - from) * ease(k));
      if (k < 1) raf.current = requestAnimationFrame(step);
      else setPlaying(false);
    };
    raf.current = requestAnimationFrame(step);
  }

  const week = Math.round(t * p.weeks);
  const y0 = Math.max(0, Math.floor(start.topY - 40));

  return (
    <figure className={p.className}>
      {variant === "full" && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-[2px] border border-line p-0.5 text-xs font-bold" role="group" aria-label="Show build">
            <button type="button" onClick={() => animateTo(0)} aria-pressed={t === 0} className={`rounded-[2px] px-3 py-1.5 ${t === 0 ? "bg-ink text-white" : "text-slate hover:text-ink"}`}>
              Today
            </button>
            <button type="button" onClick={() => animateTo(1)} aria-pressed={t === 1} className={`rounded-[2px] px-3 py-1.5 ${t === 1 ? "bg-bcg-deep text-white" : "text-slate hover:text-ink"}`}>
              Goal
            </button>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-bain hover:underline disabled:opacity-50"
            disabled={playing}
            onClick={() => {
              setT(0);
              requestAnimationFrame(() => animateTo(1));
            }}
          >
            <span aria-hidden>▶</span> Play transformation
          </button>
        </div>
      )}

      <svg
        viewBox={`0 ${y0} ${VIEW.width} ${VIEW.height - y0}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`Animated character at week ${week} of ${p.weeks}: ${formatWeight(w, p.units)}, ${bf.toFixed(0)}% body fat.`}
      >
        <Backdrop y0={y0} />
        <line x1="22" x2="22" y1={start.topY} y2={VIEW.ground} stroke="#77847b" strokeWidth="0.8" />
        {Array.from({ length: 11 }, (_, i) => start.topY + (start.heightPx * i) / 10).map((y, i) => (
          <line key={i} x1={i % 5 === 0 ? 14 : 18} x2="22" y1={y} y2={y} stroke="#77847b" strokeWidth="0.8" />
        ))}
        <text x="8" y={start.topY - 8} fontSize="9" fill="#4b5a51" fontFamily="Arial" fontWeight="700">
          {p.heightLabel}
        </text>
        <ellipse cx={VIEW.centerX} cy={VIEW.ground + 3} rx="64" ry="5" fill="#0c2b15" opacity="0.1" />

        {/* comparison outline: the goal while showing today, today while showing the goal */}
        {variant === "full" && (
          <g fill="none" stroke={t < 0.5 ? "#21bf61" : "#77847b"} strokeWidth="1.6" strokeDasharray="1.5 4" strokeLinecap="round" opacity="0.9">
            <path d={ghost.body} />
            <ellipse cx={ghost.head.cx} cy={ghost.head.cy} rx={ghost.head.rx} ry={ghost.head.ry} />
          </g>
        )}

        <Character shape={shape} look={p.look} sex={p.sex} />
      </svg>

      {variant === "full" ? (
        <>
          <div className="mt-3">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(t * 100)}
              onChange={(e) => setT(Number(e.target.value) / 100)}
              className="w-full accent-bcg-deep"
              aria-label="Timeline from today to goal"
            />
            <div className="flex justify-between text-[11px] text-muted">
              <span>Today</span>
              <span className="font-bold text-ink">
                Week {week} of {p.weeks} · {formatWeight(w, p.units)} · {bf.toFixed(0)}% fat
              </span>
              <span>Goal</span>
            </div>
          </div>
          <Comparison start={start} goal={goal} look={p.look} sex={p.sex} p={p} />
        </>
      ) : null}
    </figure>
  );
}

function Backdrop({ y0 }: { y0: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <>
      <defs>
        <pattern id={`grid-${id}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#e6ece8" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect x="0" y={y0} width={VIEW.width} height={VIEW.height - y0} fill={`url(#grid-${id})`} />
    </>
  );
}

/** Side-by-side Today vs Goal characters. */
function Comparison({ start, goal, look, sex, p }: { start: SilhouetteShape; goal: SilhouetteShape; look: AvatarLook; sex: Sex; p: Props }) {
  const y0 = Math.max(0, Math.floor(start.topY - 20));
  const vb = `0 ${y0} ${VIEW.width} ${VIEW.height - y0}`;
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
      {[
        { label: "Today", s: start, wt: p.weightKg, f: p.bodyFatPct, tone: "text-ink" },
        { label: "Goal", s: goal, wt: p.goalWeightKg, f: p.goalBodyFatPct, tone: "text-bcg-deep" },
      ].map((c) => (
        <div key={c.label} className="text-center">
          <svg viewBox={vb} className="mx-auto block h-28 w-auto" aria-hidden>
            <Character shape={c.s} look={look} sex={sex} still />
          </svg>
          <div className={`mt-1 text-xs font-bold ${c.tone}`}>{c.label}</div>
          <div className="text-[11px] text-slate">
            {formatWeight(c.wt, p.units)} · {c.f.toFixed(0)}%
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * The Bitmoji-style character: the member's measured body with their chosen face, hair, outfit and
 * accessories. Drawing comes from lib/avatar-art.ts (shared with the app).
 */
export function Character({ shape, look, sex, still }: { shape: SilhouetteShape; look: AvatarLook; sex: Sex; still?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const tone = skinTone(look.skinTone);
  const parts = avatarParts(shape, {
    skin: tone.hex,
    skinShade: tone.shade,
    hairStyle: look.hairStyle,
    hairColor: look.hairColor,
    facialHair: sex === "male" ? look.facialHair ?? "none" : "none",
    sex,
    features: look.features ?? parseFeatures(null, sex),
  });
  let clipN = 0;
  const render = (p: Prim, i: number): React.ReactNode => {
    const fill = "fill" in p && p.fill ? (p.fill === "SKIN" ? `url(#skin-${uid})` : p.fill) : "none";
    const common = { fill, stroke: "stroke" in p ? p.stroke : undefined, strokeWidth: "sw" in p ? p.sw : undefined, opacity: "op" in p ? p.op : undefined };
    if (p.k === "path") return <path key={i} d={p.d} {...common} strokeLinecap={p.cap ? "round" : undefined} strokeLinejoin={p.cap ? "round" : undefined} />;
    if (p.k === "ellipse") return <ellipse key={i} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} {...common} />;
    if (p.k === "circle") return <circle key={i} cx={p.cx} cy={p.cy} r={p.r} {...common} />;
    const id = p.clip ? `clip-${uid}-${clipN++}` : undefined;
    return (
      <g key={i} clipPath={id ? `url(#${id})` : undefined} className={p.blink && !still ? "ng-blink" : undefined}>
        {id && (
          <defs>
            <clipPath id={id}>
              <path d={p.clip} />
            </clipPath>
          </defs>
        )}
        {p.children.map(render)}
      </g>
    );
  };
  return (
    <g className={still ? undefined : "ng-breathe"}>
      <defs>
        <linearGradient id={`skin-${uid}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={tone.shade} />
          <stop offset="0.28" stopColor={tone.hex} />
          <stop offset="0.72" stopColor={tone.hex} />
          <stop offset="1" stopColor={tone.shade} />
        </linearGradient>
      </defs>
      {parts.map(render)}
    </g>
  );
}
