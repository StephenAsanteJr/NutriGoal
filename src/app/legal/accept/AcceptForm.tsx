"use client";

import { useActionState } from "react";
import { acceptLegal, type LegalState } from "@/actions/legal";

export function AcceptForm({ docs, next }: { docs: { id: string; title: string; label: string }[]; next: string }) {
  const [state, action, pending] = useActionState<LegalState, FormData>(acceptLegal, undefined);
  return (
    <form action={action} className="space-y-4">
      {state?.error && <p role="alert" className="border border-black px-4 py-2.5 text-[14px] font-bold">{state.error}</p>}
      <input type="hidden" name="next" value={next} />
      {docs.map((d) => (
        <label key={d.id} className="flex items-start gap-3 border border-[#9a9a9a] bg-white p-4 text-[15px] text-black">
          <input type="checkbox" name={`accept_${d.id}`} className="mt-1 h-4 w-4 accent-black" />
          <span>
            {d.label}{" "}
            <a href={`/legal/${d.id}`} target="_blank" rel="noopener" className="text-black underline underline-offset-2">Read the {d.title}</a>
          </span>
        </label>
      ))}
      <button className="w-full border border-black bg-black px-5 py-3 text-[15px] font-bold text-white hover:bg-[#222] disabled:opacity-60" disabled={pending}>{pending ? "Saving…" : "I agree and continue"}</button>
    </form>
  );
}
