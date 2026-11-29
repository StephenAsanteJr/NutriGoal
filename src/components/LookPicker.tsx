"use client";

import { useState } from "react";
import { FACIAL_HAIR, HAIR_COLORS, HAIR_STYLES, SKIN_TONES } from "@/lib/domain";
import {
  BOTTOM_COLORS, BROWS, EYE_COLORS, EYES, FACE_SHAPES, GLASSES, HEADWEAR, LIPS, MOUTHS, NOSES, OUTFIT_COLORS, OUTFITS,
  parseFeatures, type AvatarFeatures,
} from "@/lib/avatar-art";
import type { AvatarLook } from "./AvatarBuild";

const TABS = ["Skin", "Face", "Eyes", "Brows & nose", "Mouth", "Hair", "Outfit", "Extras"] as const;
type Tab = (typeof TABS)[number];

function Chips<T extends string>({ label, options, value, onPick }: { label: string; options: readonly { id: T; label: string }[]; value: string; onPick: (id: T) => void }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onPick(o.id)}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold ${value === o.id ? "border-bcg-deep bg-bcg-tint text-bcg-deep" : "border-line text-slate hover:border-ink"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Swatches({ label, options, value, onPick, big }: { label: string; options: readonly { id: string; label: string; shade?: string }[]; value: string; onPick: (id: string) => void; big?: boolean }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            aria-label={o.label}
            title={o.label}
            onClick={() => onPick(o.id)}
            className={`${big ? "h-10 w-10" : "h-8 w-8"} rounded-full border-2 transition ${value === o.id ? "border-bcg-deep ring-2 ring-bcg/30" : "border-white shadow-[0_0_0_1px_#dfe6e1] hover:scale-105"}`}
            style={{ background: o.shade ? `linear-gradient(135deg, ${o.id} 55%, ${o.shade})` : o.id }}
          />
        ))}
      </div>
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm font-bold text-ink">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-bcg-deep" />
      {label}
    </label>
  );
}

/**
 * Bitmoji-style avatar creator: skin, face shape, eyes, brows, nose, mouth, hair, outfit and
 * accessories. The body itself always comes from the member's measurements. Emits hidden form fields.
 */
export function LookPicker({ value, onChange, extra, sex }: { value: AvatarLook; onChange: (next: AvatarLook) => void; extra?: React.ReactNode; sex?: string }) {
  const [tab, setTab] = useState<Tab>("Skin");
  const f = value.features ?? parseFeatures(null, sex === "male" ? "male" : "female");
  const set = (patch: Partial<AvatarFeatures>) => onChange({ ...value, features: { ...f, ...patch } });
  const skinOptions = SKIN_TONES.map((t) => ({ id: t.id, label: t.label, hex: t.hex, shade: t.shade }));

  return (
    <div className="space-y-4">
      <input type="hidden" name="skin_tone" value={value.skinTone} />
      <input type="hidden" name="hair_style" value={value.hairStyle} />
      <input type="hidden" name="hair_color" value={value.hairColor} />
      <input type="hidden" name="facial_hair" value={sex === "male" ? value.facialHair ?? "none" : "none"} />
      <input type="hidden" name="avatar_json" value={JSON.stringify(f)} />

      <div className="-mx-1 flex gap-1 overflow-x-auto pb-1" role="tablist" aria-label="Avatar options">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${tab === t ? "bg-bain text-white" : "bg-mist text-slate hover:text-ink"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-4" role="tabpanel" aria-label={tab}>
        {tab === "Skin" && (
          <div>
            <span className="label">Skin tone</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Skin tone">
              {skinOptions.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={value.skinTone === t.id}
                  aria-label={t.label}
                  title={t.label}
                  onClick={() => onChange({ ...value, skinTone: t.id })}
                  className={`h-10 w-10 rounded-full border-2 transition ${value.skinTone === t.id ? "border-bcg-deep ring-2 ring-bcg/30" : "border-white shadow-[0_0_0_1px_#dfe6e1] hover:scale-105"}`}
                  style={{ background: `linear-gradient(135deg, ${t.hex} 55%, ${t.shade})` }}
                />
              ))}
            </div>
            <div className="mt-4"><Toggle label="Freckles" on={f.freckles} onChange={(v) => set({ freckles: v })} /></div>
          </div>
        )}
        {tab === "Face" && (
          <>
            <Chips label="Face shape" options={FACE_SHAPES} value={f.face} onPick={(id) => set({ face: id })} />
            <Toggle label="Blush" on={f.blush} onChange={(v) => set({ blush: v })} />
          </>
        )}
        {tab === "Eyes" && (
          <>
            <Chips label="Eyes" options={EYES} value={f.eyes} onPick={(id) => set({ eyes: id })} />
            <Swatches label="Eye colour" options={EYE_COLORS} value={f.eyeColor} onPick={(id) => set({ eyeColor: id })} />
            <Chips label="Glasses" options={GLASSES} value={f.glasses} onPick={(id) => set({ glasses: id })} />
          </>
        )}
        {tab === "Brows & nose" && (
          <>
            <Chips label="Eyebrows" options={BROWS} value={f.brows} onPick={(id) => set({ brows: id })} />
            <Chips label="Nose" options={NOSES} value={f.nose} onPick={(id) => set({ nose: id })} />
          </>
        )}
        {tab === "Mouth" && (
          <>
            <Chips label="Expression" options={MOUTHS} value={f.mouth} onPick={(id) => set({ mouth: id })} />
            <Chips label="Lip colour" options={LIPS} value={f.lips} onPick={(id) => set({ lips: id })} />
          </>
        )}
        {tab === "Hair" && (
          <>
            <Chips label="Hair style" options={HAIR_STYLES} value={value.hairStyle} onPick={(id) => onChange({ ...value, hairStyle: id })} />
            <Swatches label="Hair colour" options={HAIR_COLORS} value={value.hairColor} onPick={(id) => onChange({ ...value, hairColor: id })} />
            {sex === "male" && <Chips label="Facial hair" options={FACIAL_HAIR} value={value.facialHair ?? "none"} onPick={(id) => onChange({ ...value, facialHair: id })} />}
            <Chips label="Headwear" options={HEADWEAR} value={f.headwear} onPick={(id) => set({ headwear: id })} />
          </>
        )}
        {tab === "Outfit" && (
          <>
            <Chips label="Top" options={OUTFITS} value={f.outfit} onPick={(id) => set({ outfit: id })} />
            <Swatches label="Top and headwear colour" options={OUTFIT_COLORS} value={f.outfitColor} onPick={(id) => set({ outfitColor: id })} />
            <Swatches label="Shorts colour" options={BOTTOM_COLORS} value={f.bottomColor} onPick={(id) => set({ bottomColor: id })} />
          </>
        )}
        {tab === "Extras" && (
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Toggle label="Earrings" on={f.earrings} onChange={(v) => set({ earrings: v })} />
            <Toggle label="Freckles" on={f.freckles} onChange={(v) => set({ freckles: v })} />
            <Toggle label="Blush" on={f.blush} onChange={(v) => set({ blush: v })} />
          </div>
        )}
      </div>
      {extra}
    </div>
  );
}
