"use client";

import { useState } from "react";
import { NO_KNOWN_FOOD_ALLERGIES, RESTRICTION_GROUPS, SOURCE_LABEL, type RestrictionItem } from "@/lib/restrictions-options";

const SHORT_SOURCE: Record<string, string> = { epic: "Epic", record: "Record", report: "Report" };

/**
 * Members list every dietary restriction, forced (allergies, intolerances, medical diets, medicines) or
 * by choice. Items NutriGoal read from an Epic record or an uploaded report arrive pre-selected and marked.
 * Posts "restrictions" (one per id), "restriction_other" and "restriction_notes".
 */
export function RestrictionsPicker({ initial = [], notes = "" }: { initial?: RestrictionItem[]; notes?: string | null }) {
  const sources = new Map(initial.map((i) => [i.id, i.source]));
  const [picked, setPicked] = useState<string[]>(initial.map((i) => i.id));
  const [other, setOther] = useState(initial.find((i) => i.id === "other_allergy")?.detail ?? "");
  const allergyIds = RESTRICTION_GROUPS.find((g) => g.id === "allergy")!.items.map((i) => i.id);
  const imported = initial.filter((i) => i.source !== "member" && picked.includes(i.id));
  const none = picked.includes(NO_KNOWN_FOOD_ALLERGIES);

  const toggle = (id: string) =>
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      if (id === NO_KNOWN_FOOD_ALLERGIES) return [...p.filter((x) => !allergyIds.includes(x)), id];
      if (allergyIds.includes(id)) return [...p.filter((x) => x !== NO_KNOWN_FOOD_ALLERGIES), id];
      return [...p, id];
    });

  return (
    <fieldset className="space-y-4 border-t border-line pt-5">
      <div>
        <legend className="label !mb-0 text-base">Dietary restrictions</legend>
        <p className="hint !mt-1">
          Choose everything your clinician should plan around. Red items are treated as must-avoid; green items are your choices and are always respected.
        </p>
      </div>
      {picked.map((id) => <input key={id} type="hidden" name="restrictions" value={id} />)}

      {imported.length > 0 && (
        <div className="rounded-[6px] border border-bcg-deep/30 bg-bcg-tint/60 px-3 py-2 text-xs text-ink">
          <strong>{imported.length} added from your health records.</strong> Items marked{" "}
          <span className="rounded bg-white px-1 font-bold text-bcg-deep">Epic</span> or{" "}
          <span className="rounded bg-white px-1 font-bold text-bcg-deep">Report</span> came from an import. Tap any that are wrong to remove them.
        </div>
      )}

      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={none} onChange={() => toggle(NO_KNOWN_FOOD_ALLERGIES)} className="h-4 w-4 accent-bcg-deep" />
        No known food allergies
      </label>

      {RESTRICTION_GROUPS.map((g) => {
        const forced = g.kind === "forced";
        return (
          <div key={g.id}>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted">
              <span className={`h-2 w-2 rounded-full ${forced ? "bg-bain" : "bg-bcg"}`} aria-hidden />
              {g.label}
              <span className="font-normal normal-case tracking-normal">{forced ? "· must avoid" : "· by choice"}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {g.items.map((it) => {
                const on = picked.includes(it.id);
                const src = sources.get(it.id);
                const tag = on && src && src !== "member" ? SHORT_SOURCE[src] : null;
                const onClass = forced ? "border-bain bg-bain-tint text-bain-dark" : "border-bcg-deep bg-bcg-tint text-bcg-deep";
                return (
                  <button
                    key={it.id}
                    type="button"
                    aria-pressed={on}
                    title={tag && src ? SOURCE_LABEL[src] : undefined}
                    onClick={() => toggle(it.id)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-bold transition ${on ? onClass : "border-line text-ink hover:border-ink"}`}
                  >
                    {on ? "✓ " : ""}
                    {it.label}
                    {tag && <span className="ml-1.5 rounded bg-white px-1 text-[10px] text-bcg-deep">{tag}</span>}
                  </button>
                );
              })}
            </div>
            {g.id === "allergy" && picked.includes("other_allergy") && (
              <div className="mt-2 max-w-md">
                <label htmlFor="restriction_other" className="sr-only">Other food allergy</label>
                <input
                  id="restriction_other"
                  name="restriction_other"
                  value={other}
                  onChange={(e) => setOther(e.target.value)}
                  maxLength={200}
                  placeholder="Which foods? e.g. kiwi, strawberries"
                  className="input !py-2 text-sm"
                />
              </div>
            )}
          </div>
        );
      })}

      <div>
        <label htmlFor="restriction_notes" className="label">Anything else about how you eat (optional)</label>
        <textarea
          id="restriction_notes"
          name="restriction_notes"
          rows={3}
          maxLength={1000}
          defaultValue={notes ?? ""}
          placeholder="e.g. how severe a reaction is, fasting times, foods you can't stand"
          className="input text-sm"
        />
      </div>
    </fieldset>
  );
}
