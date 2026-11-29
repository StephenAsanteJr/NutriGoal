"use client";

import { useActionState } from "react";
import { updateOrgSettings, type OrgFormState } from "@/actions/org";
import { INDUSTRIES } from "@/lib/enterprise";
import { Alert, Field } from "@/components/ui";

export function OrgSettingsForm({ org }: { org: { name: string; industry: string | null; eligible: number; plan: string } }) {
  const [state, action, pending] = useActionState<OrgFormState, FormData>(updateOrgSettings, undefined);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.error && <Alert>{state.error}</Alert>}
      {state?.ok && <Alert tone="good">{state.ok}</Alert>}
      <Field label="Organization name" name="name" error={fe.name}>
        <input id="name" name="name" defaultValue={org.name} className="input" aria-invalid={!!fe.name} />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Type of organization" name="industry" error={fe.industry}>
          <select id="industry" name="industry" defaultValue={org.industry ?? INDUSTRIES[0]} className="input">
            {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
          </select>
        </Field>
        <Field label="People eligible" name="eligible" error={fe.eligible}>
          <input id="eligible" name="eligible" inputMode="numeric" defaultValue={org.eligible} className="input" aria-invalid={!!fe.eligible} />
        </Field>
      </div>
      <p className="text-xs text-muted">To change plans, request a quote on the Plan page. The NutriGoal team updates your plan once it&apos;s agreed.</p>
      <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
    </form>
  );
}
