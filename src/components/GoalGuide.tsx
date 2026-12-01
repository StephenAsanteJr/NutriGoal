"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GUIDE_GOALS, GUIDE_TURNS, guideGoalLabel } from "@/lib/goal-guide-options";
import { Icon, IconBadge } from "./art/Icons";

type Msg = { role: "user" | "assistant"; content: string };

/** Opens the guide from anywhere on the page (e.g. a section button). */
export const openGoalGuide = () => window.dispatchEvent(new Event("ng-open-guide"));

export function GuideLauncherButton({ className = "btn-primary", label = "Ask the NutriGoal Guide" }: { className?: string; label?: string }) {
  return (
    <button type="button" className={className} onClick={openGoalGuide}>
      {label}
    </button>
  );
}

/**
 * NutriGoal Guide: a limited AI chat for website visitors. Pick a goal, ask three questions, get three
 * short general answers, then choose a clinician-written plan (a ticket or a membership).
 */
export function GoalGuide({ ticketPrice, monthlyPrice }: { ticketPrice: string; monthlyPrice: string }) {
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const asked = messages.filter((m) => m.role === "user").length;
  const done = asked >= GUIDE_TURNS && messages[messages.length - 1]?.role === "assistant";

  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener("ng-open-guide", on);
    return () => window.removeEventListener("ng-open-guide", on);
  }, []);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy, done]);

  const send = async () => {
    const text = draft.trim();
    if (!text || !goal || busy || asked >= GUIDE_TURNS) return;
    const next: Msg[] = [...messages, { role: "user", content: text.slice(0, 500) }];
    setMessages(next);
    setDraft("");
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/guide", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ goal, messages: next }) });
      const data = (await r.json()) as { reply?: string; error?: string };
      if (!r.ok || !data.reply) throw new Error(data.error ?? "The guide couldn't answer just now.");
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setMessages(messages);
      setDraft(text);
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const restart = () => {
    setGoal(null);
    setMessages([]);
    setDraft("");
    setError(null);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-bcg-deep py-2.5 pl-2.5 pr-5 text-sm font-bold text-white shadow-xl transition hover:bg-bcg-dark print:hidden"
          aria-label="Open the NutriGoal Guide"
        >
          <span className="ng-badge flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
            <Icon name="chat" className="h-5 w-5" />
          </span>
          Ask about your goal
        </button>
      )}
      {open && (
        <section
          role="dialog"
          aria-label="NutriGoal Guide"
          className="fixed inset-x-3 bottom-3 z-50 flex max-h-[min(640px,calc(100vh-24px))] flex-col overflow-hidden rounded-[10px] border border-line bg-white shadow-2xl sm:inset-x-auto sm:right-5 sm:w-[400px] print:hidden"
        >
          <header className="flex items-start gap-3 bg-ink px-4 py-3 text-white">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-bcg-fresh">
              <Icon name="spark" className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-bold">NutriGoal Guide</div>
              <div className="text-[11px] text-white/70">AI · general information only · your plan is written by a licensed clinician</div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 text-white/80 hover:bg-white/10" aria-label="Close the guide">✕</button>
          </header>

          <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto bg-mist/60 px-4 py-4">
            {!goal ? (
              <div>
                <p className="text-sm text-ink">
                  Hi! Tell me which goal you&apos;re working toward and ask me up to {GUIDE_TURNS} questions. I&apos;ll point you in the right direction.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {GUIDE_GOALS.map((g) => (
                    <button key={g.id} type="button" onClick={() => setGoal(g.id)} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:border-bcg-deep hover:bg-bcg-tint hover:text-bcg-deep">
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-bcg-tint px-3 py-1 text-xs font-bold text-bcg-deep">Goal: {guideGoalLabel(goal)}</span>
                  {!messages.length && <button type="button" onClick={restart} className="text-xs text-slate underline">Change</button>}
                </div>
                {!messages.length && <p className="text-sm text-slate">Ask your first question, for example what to eat more of or what usually trips you up.</p>}
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm ${m.role === "user" ? "rounded-br-sm bg-bcg-deep text-white" : "rounded-bl-sm border border-line bg-white text-ink"}`}>
                      {m.content}
                    </div>
                  </div>
                ))}
                {busy && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl rounded-bl-sm border border-line bg-white px-3.5 py-2 text-slate">
                      <Icon name="chat" className="h-5 w-5" />
                    </div>
                  </div>
                )}
                {done && (
                  <div className="rounded-[8px] border border-bcg-deep/30 bg-white p-4" data-reveal>
                    <div className="flex items-center gap-2">
                      <IconBadge name="stethoscope" size="sm" />
                      <div className="font-bold text-ink">Ready for a plan made for you?</div>
                    </div>
                    <p className="mt-2 text-sm text-slate">A licensed physician or dietitian reads your goal and writes your plan, with clear steps, within 48 hours.</p>
                    <div className="mt-3 grid gap-2">
                      <Link href="/signup?role=member" className="btn-primary !py-2.5">Submit a goal ticket · {ticketPrice}</Link>
                      <Link href="/signup?role=member" className="btn-outline !py-2.5">Subscribe · {monthlyPrice}/month, 1 ticket every month</Link>
                    </div>
                    <button type="button" onClick={restart} className="mt-3 w-full text-xs text-slate underline">Start over with a different goal</button>
                  </div>
                )}
              </>
            )}
            {error && <p className="rounded-[6px] border border-alert/30 bg-alert-tint px-3 py-2 text-xs text-alert">{error}</p>}
          </div>

          {goal && !done && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="border-t border-line bg-white p-3"
            >
              <div className="flex gap-2">
                <label htmlFor="guide-input" className="sr-only">Your question</label>
                <input
                  id="guide-input"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={500}
                  placeholder={asked ? "Ask a follow-up…" : "Ask your question…"}
                  className="input !py-2 text-sm"
                  disabled={busy}
                  autoComplete="off"
                />
                <button className="btn-primary !px-4 !py-2" disabled={busy || !draft.trim()} aria-label="Send">
                  <Icon name="send" className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-muted">
                <span>{GUIDE_TURNS - asked} of {GUIDE_TURNS} questions left</span>
                <span>Emergency? Call 911.</span>
              </div>
            </form>
          )}
        </section>
      )}
    </>
  );
}
