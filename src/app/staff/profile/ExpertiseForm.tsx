"use client";

import { useActionState } from "react";
import { saveExpertise, type ExpertiseState } from "@/actions/expertise";
import { Alert } from "@/components/ui";
import { GOAL_TYPES } from "@/lib/domain";
import { EXPERT_AREAS } from "@/lib/expert-match-options";

export function ExpertiseForm({ areas, goals, languages }: { areas: string[]; goals: string[]; languages: string }) {
  const [state, action, pending] = useActionState<ExpertiseState, FormData>(saveExpertise, undefined);
  return (
    <form action={action} className="space-y-6">
      {state?.error && <Alert>{state.error}</Alert>}
      {state?.ok && <Alert tone="good">{state.ok}</Alert>}
      <ExpertAreaChecks selected={areas} />
      <fieldset>
        <legend className="label">Goal tickets you&apos;d like to take</legend>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {GOAL_TYPES.map((g) => (
            <label key={g.id} className="flex items-center gap-2 text-sm text-slate">
              <input type="checkbox" name="specialties" value={g.id} defaultChecked={goals.includes(g.id)} className="accent-bcg-deep" /> {g.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="languages" className="label">Languages you can practice in</label>
        <input id="languages" name="languages" defaultValue={languages} maxLength={120} className="input" placeholder="e.g. English, Spanish, Twi" />
        <p className="hint">Members who list the same language are matched with you first.</p>
      </div>
      <button className="btn-primary !px-6" disabled={pending}>{pending ? "Saving…" : "Save my expertise"}</button>
    </form>
  );
}

/** Expertise areas, shared by the clinician application and this page. */
export function ExpertAreaChecks({ selected = [] }: { selected?: string[] }) {
  return (
    <fieldset>
      <legend className="label">Areas of expertise</legend>
      <p className="hint !mt-0 mb-2">The same specialties people search for in the Academy of Nutrition and Dietetics&apos; directory. Choose all you&apos;re trained and experienced in.</p>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {EXPERT_AREAS.filter((a) => a.id !== "pediatric").map((a) => (
          <label key={a.id} className="flex items-center gap-2 text-sm text-slate">
            <input type="checkbox" name="areas" value={a.id} defaultChecked={selected.includes(a.id)} className="accent-bcg-deep" /> {a.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
