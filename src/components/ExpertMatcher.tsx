"use client";

import Link from "next/link";
import { useState } from "react";
import { EXPERT_AREAS, EXPERT_LANGUAGES, PAYMENT_OPTIONS, VISIT_OPTIONS } from "@/lib/expert-match-options";
import { Alert } from "./ui";
import type { ProspectMatch } from "@/lib/expert-match";

const CORE = EXPERT_AREAS.filter((a) => a.scope !== "refer");
const OTHER = EXPERT_AREAS.filter((a) => a.scope === "refer");

/** Public matcher: a few questions, then the kind of NutriGoal clinician you'd get, or where to look instead. */
export function ExpertMatcher({ states, ticketPrice, monthlyPrice }: { states: { code: string; name: string }[]; ticketPrice: string; monthlyPrice: string }) {
  const [areas, setAreas] = useState<string[]>([]);
  const [language, setLanguage] = useState("english");
  const [payment, setPayment] = useState("self_pay");
  const [visit, setVisit] = useState("telehealth");
  const [state, setState] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProspectMatch | null>(null);

  const toggle = (id: string) => setAreas((a) => (a.includes(id) ? a.filter((x) => x !== id) : a.length >= 6 ? a : [...a, id]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ areas, language, payment, visit, state }) });
      const d = await res.json();
      if (!res.ok) setError(d.error ?? "Something went wrong. Try again.");
      else {
        setResult(d as ProspectMatch);
        requestAnimationFrame(() => document.getElementById("match-result")?.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    } catch {
      setError("We couldn't reach NutriGoal. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const chip = (id: string, label: string) => {
    const on = areas.includes(id);
    return (
      <button key={id} type="button" aria-pressed={on} onClick={() => toggle(id)} className={`rounded-full border px-3 py-1.5 text-sm font-bold transition ${on ? "border-bcg-deep bg-bcg-tint text-bcg-deep" : "border-line text-ink hover:border-ink"}`}>
        {on ? "✓ " : ""}
        {label}
      </button>
    );
  };

  return (
    <div className="space-y-8">
      <form onSubmit={submit} className="card space-y-7 p-6 sm:p-8">
        {error && <Alert>{error}</Alert>}
        <fieldset>
          <legend className="label !text-base">1. What would you like help with?</legend>
          <p className="hint !mt-0 mb-3">Choose up to 6.</p>
          <div className="flex flex-wrap gap-2">{CORE.map((a) => chip(a.id, a.label))}</div>
          <div className="mt-3 text-xs font-bold uppercase tracking-wider text-muted">Also</div>
          <div className="mt-2 flex flex-wrap gap-2">{OTHER.map((a) => chip(a.id, a.label))}</div>
        </fieldset>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="m-language" className="label">2. Preferred language</label>
            <select id="m-language" value={language} onChange={(e) => setLanguage(e.target.value)} className="input">
              {EXPERT_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="m-state" className="label">3. Your state</label>
            <select id="m-state" value={state} onChange={(e) => setState(e.target.value)} className="input">
              <option value="">Prefer not to say</option>
              {states.map((s) => (
                <option key={s.code} value={s.code}>{s.name}</option>
              ))}
            </select>
          </div>
        </div>

        <fieldset>
          <legend className="label">4. How would you like to pay?</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {PAYMENT_OPTIONS.map((p) => (
              <label key={p.id} className={`flex cursor-pointer items-center gap-2 rounded-[6px] border px-3 py-2 text-sm ${payment === p.id ? "border-bcg-deep bg-bcg-tint font-bold text-bcg-deep" : "border-line"}`}>
                <input type="radio" name="payment" value={p.id} checked={payment === p.id} onChange={() => setPayment(p.id)} className="accent-bcg-deep" />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">5. Online or in person?</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {VISIT_OPTIONS.map((v) => (
              <label key={v.id} className={`flex cursor-pointer items-center gap-2 rounded-[6px] border px-3 py-2 text-sm ${visit === v.id ? "border-bcg-deep bg-bcg-tint font-bold text-bcg-deep" : "border-line"}`}>
                <input type="radio" name="visit" value={v.id} checked={visit === v.id} onChange={() => setVisit(v.id)} className="accent-bcg-deep" />
                {v.label}
              </label>
            ))}
          </div>
        </fieldset>

        <button className="btn-primary !px-8 !py-3" disabled={busy || areas.length === 0}>{busy ? "Matching…" : "Find my match"}</button>
        <p className="text-xs text-muted">Your answers aren&apos;t saved or shared. They&apos;re only used to show this match.</p>
      </form>

      {result && <Result r={result} ticketPrice={ticketPrice} monthlyPrice={monthlyPrice} />}
    </div>
  );
}

function Result({ r, ticketPrice, monthlyPrice }: { r: ProspectMatch; ticketPrice: string; monthlyPrice: string }) {
  const refer = r.verdict === "refer";
  return (
    <section id="match-result" className="scroll-mt-24 space-y-5" aria-live="polite">
      <div className={`card p-6 sm:p-8 ${refer ? "" : "border-bcg-deep ring-1 ring-bcg-deep"}`}>
        <div className={`eyebrow ${refer ? "!text-bain" : ""}`}>Your match</div>
        <h2 className="font-display mt-1 text-3xl">{r.headline}</h2>
        <p className="mt-2 text-slate">{r.summary}</p>
        {r.team && <p className="mt-2 text-sm text-slate">{r.team}</p>}

        {r.matches.length > 0 && (
          <>
            <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-muted">NutriGoal clinicians who fit</h3>
            <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
              {r.matches.map((m, i) => (
                <li key={i} className="rounded-[6px] border border-line p-4 text-sm">
                  <div className="font-bold text-ink">{m.kind}</div>
                  {m.credential && m.credential !== m.kind && <div className="text-xs text-muted">{m.credential}</div>}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {m.areas.map((a) => (
                      <span key={a} className="pill bg-bcg-tint text-bcg-deep">{a}</span>
                    ))}
                  </div>
                  <div className="mt-2 text-xs text-slate">
                    {m.languages.join(", ")}
                    {m.states.length ? ` · licensed in ${m.states.join(", ")}` : ""}
                    {m.answered ? ` · ${m.answered} plans written` : ""}
                    {m.rating ? ` · ${m.rating}★` : ""}
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">Names are shared once you&apos;re matched. Final matching also uses your health records and dietary restrictions.</p>
          </>
        )}

        {!refer && (
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/signup?role=member" className="btn-primary !py-2.5">Submit a goal ticket · {ticketPrice}</Link>
            <Link href="/signup?role=member" className="btn-outline !py-2.5">Join for ongoing support · {monthlyPrice}/month</Link>
          </div>
        )}
      </div>

      {r.referrals.length > 0 && (
        <div className="card p-6 sm:p-8">
          <h3 className="text-lg font-bold">{refer ? "Where to look instead" : "Good to know"}</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate">
            {r.referrals.map((x) => (
              <li key={x} className="flex gap-2"><span className="text-bain" aria-hidden>•</span>{x}</li>
            ))}
          </ul>
          <div className="mt-5 rounded-[6px] bg-mist p-4 text-sm">
            <div className="font-bold text-ink">{r.academy.name}, from the {r.academy.by}</div>
            <p className="mt-1 text-slate">A free public directory of credentialed dietitians. These filters match what you told us:</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
              {r.academy.filters.map((f) => (
                <div key={f.label} className="contents">
                  <dt className="font-bold text-ink">{f.label}</dt>
                  <dd className="text-slate">{f.value}</dd>
                </div>
              ))}
            </dl>
            <a href={r.academy.url} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4 !py-2 text-sm">
              Open the directory ↗
            </a>
            <p className="mt-2 text-[11px] text-muted">An outside website. NutriGoal isn&apos;t affiliated with the Academy and doesn&apos;t share your answers with it.</p>
          </div>
        </div>
      )}
    </section>
  );
}
