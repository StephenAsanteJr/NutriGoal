"use client";

import { useActionState, useState } from "react";
import { saveSupportPlanAction, sendMiniRequestAction, type SupportState } from "@/actions/support";
import { Alert } from "@/components/ui";
import { MINI_REQUEST_MAX, MINI_REQUEST_MIN, SUPPORT_FOCUS } from "@/lib/support-options";

/** Choose what the Support Pack is geared to, and the ongoing goal. */
export function SupportSetupForm({ focus, goal, editing = false }: { focus?: string | null; goal?: string | null; editing?: boolean }) {
  const [state, action, pending] = useActionState<SupportState, FormData>(saveSupportPlanAction, undefined);
  const [picked, setPicked] = useState(focus ?? "");
  return (
    <form action={action} className="space-y-5">
      {state?.error && <Alert>{state.error}</Alert>}
      {state?.ok && <Alert tone="good">{state.ok}</Alert>}
      <fieldset>
        <legend className="label">What should your Support Pack focus on?</legend>
        <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup">
          {SUPPORT_FOCUS.map((f) => (
            <label
              key={f.id}
              className={`flex cursor-pointer gap-3 rounded-[6px] border px-4 py-3 transition ${picked === f.id ? "border-bcg-deep bg-bcg-tint" : "border-line hover:border-ink"}`}
            >
              <input type="radio" name="focus" value={f.id} checked={picked === f.id} onChange={() => setPicked(f.id)} className="mt-1 accent-bcg-deep" />
              <span>
                <span className={`block text-sm font-bold ${picked === f.id ? "text-bcg-deep" : "text-ink"}`}>{f.label}</span>
                <span className="block text-xs text-slate">{f.blurb}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="goal" className="label">Your ongoing goal</label>
        <input id="goal" name="goal" defaultValue={goal ?? ""} maxLength={300} className="input" placeholder="e.g. Keep my A1C under 6.5 while eating the foods my family cooks" />
        <p className="hint">Your nutritionist keeps this in mind with every reply. Change it any time.</p>
      </div>
      <button className="btn-primary !px-6" disabled={pending}>{pending ? "Saving…" : editing ? "Save changes" : "Start my Support Pack"}</button>
    </form>
  );
}

type StepOption = { ticketId: number; stepIndex: number; label: string };

/** Send a mini-request, optionally about one step of a plan. */
export function MiniRequestForm({ steps, ticketId, stepIndex, remaining }: { steps: StepOption[]; ticketId?: number; stepIndex?: number; remaining: number }) {
  const [state, action, pending] = useActionState<SupportState, FormData>(sendMiniRequestAction, undefined);
  const initial = ticketId != null && stepIndex != null && steps.some((s) => s.ticketId === ticketId && s.stepIndex === stepIndex) ? `${ticketId}:${stepIndex}` : "";
  const [about, setAbout] = useState(initial);
  const [text, setText] = useState("");
  const [seenAt, setSeenAt] = useState<number | undefined>(undefined);
  // Clear the box after a successful send (errors keep what the member wrote).
  if (state?.at && state.at !== seenAt) {
    setSeenAt(state.at);
    setText("");
    setAbout("");
  }
  const [tId, sIdx] = about ? about.split(":") : ["", ""];
  return (
    <form action={action} className="space-y-4">
      {state?.error && <Alert>{state.error}</Alert>}
      {state?.flag === "critical" && (
        <Alert>
          <strong>If this is an emergency, call 911 now.</strong> For a mental health crisis, call or text 988. Your physician has been alerted, but mini-requests
          aren&apos;t monitored around the clock.
        </Alert>
      )}
      {state?.ok && state.flag !== "critical" && <Alert tone="good">{state.ok}</Alert>}
      {steps.length > 0 && (
        <div>
          <label htmlFor="about" className="label">About a step of your plan? (optional)</label>
          <select id="about" value={about} onChange={(e) => setAbout(e.target.value)} className="input">
            <option value="">No, a general question</option>
            {steps.map((s) => (
              <option key={`${s.ticketId}:${s.stepIndex}`} value={`${s.ticketId}:${s.stepIndex}`}>{s.label}</option>
            ))}
          </select>
        </div>
      )}
      <input type="hidden" name="ticket_id" value={tId} />
      <input type="hidden" name="step_index" value={sIdx} />
      <div>
        <label htmlFor="body" className="label">Your question or update</label>
        <textarea
          id="body"
          name="body"
          rows={4}
          maxLength={MINI_REQUEST_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="input"
          placeholder="e.g. Step 2 says 30 g of protein at breakfast. I'm vegetarian and hate eggs. What else works?"
        />
        <p className="hint">
          {text.trim().length < MINI_REQUEST_MIN ? `At least ${MINI_REQUEST_MIN} characters.` : `${MINI_REQUEST_MAX - text.length} characters left.`} One question or update per mini-request.
        </p>
      </div>
      <button className="btn-primary !px-6" disabled={pending || text.trim().length < MINI_REQUEST_MIN}>
        {pending ? "Sending…" : remaining > 0 ? "Send to my nutritionist" : "Send (urgent concerns only)"}
      </button>
    </form>
  );
}
