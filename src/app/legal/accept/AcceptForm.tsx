"use client";

import { useActionState } from "react";
import { acceptLegal, type LegalState } from "@/actions/legal";
import { Alert } from "@/components/ui";

export function AcceptForm({ docs, next }: { docs: { id: string; title: string; label: string }[]; next: string }) {
  const [state, action, pending] = useActionState<LegalState, FormData>(acceptLegal, undefined);
  return (
    <form action={action} className="space-y-4">
      {state?.error && <Alert>{state.error}</Alert>}
      <input type="hidden" name="next" value={next} />
      {docs.map((d) => (
        <label key={d.id} className="flex items-start gap-3 rounded-[3px] border border-line bg-white p-4 text-sm text-slate">
          <input type="checkbox" name={`accept_${d.id}`} className="mt-0.5 h-4 w-4 accent-bcg-deep" />
          <span>
            {d.label}{" "}
            <a href={`/legal/${d.id}`} target="_blank" rel="noopener" className="link">Read the {d.title}</a>
          </span>
        </label>
      ))}
      <button className="btn-primary w-full !py-3" disabled={pending}>{pending ? "Saving…" : "Agree and continue"}</button>
    </form>
  );
}
