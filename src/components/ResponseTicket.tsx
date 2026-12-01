import type { Step } from "@/lib/data";
import { goalLabel, ticketNumber } from "@/lib/domain";
import { planScript } from "@/lib/voice-text";
import { ListenButton } from "./Voice";
import { ClinicianFoodsList } from "./FoodGuide";
import type { ClinicianFoods } from "@/lib/foods";
import Link from "next/link";
import { toggleStepAction } from "@/actions/support";

type Props = {
  ticketId: number;
  goalType: string;
  goalStatement: string;
  recommendation: string;
  steps: Step[];
  clinicianName: string;
  clinicianCredential: string | null;
  aiAssist: "none" | "wording";
  respondedAt: string;
  foods?: ClinicianFoods | null;
  /** Member view: tick off steps and ask the nutritionist about one (Support Pack). */
  progress?: { done: number[]; supportPack: boolean };
};

/** The response ticket pushed back to the member. */
export function ResponseTicket(p: Props) {
  const date = new Date(p.respondedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return (
    <article className="card overflow-hidden" aria-label="Response ticket">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-ink px-6 py-4 text-white">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-bcg-fresh">Response ticket · {ticketNumber(p.ticketId)}</div>
          <div className="mt-1 text-sm text-white/80">
            {goalLabel(p.goalType)} — “{p.goalStatement}”
          </div>
        </div>
        <div className="text-right text-xs text-white/70">
          <div className="font-bold text-white">{p.clinicianName}</div>
          <div>
            {p.clinicianCredential} · {date}
          </div>
        </div>
      </header>

      <section className="border-b border-line bg-bcg-tint/60 px-6 py-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="eyebrow !mb-0">Recommendation</div>
          <ListenButton label="Listen to this plan" title={`Plan for ${ticketNumber(p.ticketId)}`} text={planScript({ recommendation: p.recommendation, steps: p.steps, foods: p.foods, clinician: `${p.clinicianName}${p.clinicianCredential ? `, ${p.clinicianCredential}` : ""}` })} />
        </div>
        <p className="font-display text-[22px] leading-snug text-ink">{p.recommendation}</p>
      </section>

      <section className="px-6 py-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="eyebrow !mb-0">Your action steps</div>
          {p.progress && <span className="text-xs font-bold text-slate">{p.progress.done.length} of {p.steps.length} done</span>}
        </div>
        <ol className="space-y-0">
          {p.steps.map((s, i) => (
            <li key={i} className="grid grid-cols-[40px_1fr_auto] items-start gap-4 border-b border-line py-4 last:border-b-0">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">{i + 1}</span>
              <div>
                <div className={`font-bold ${p.progress?.done.includes(i) ? "text-muted line-through" : "text-ink"}`}>{s.title}</div>
                <p className="mt-0.5 text-sm text-slate">{s.detail}</p>
                {p.progress && (
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <form action={toggleStepAction}>
                      <input type="hidden" name="ticket_id" value={p.ticketId} />
                      <input type="hidden" name="step_index" value={i} />
                      <button className={`rounded-full border px-2.5 py-1 font-bold ${p.progress.done.includes(i) ? "border-bcg-deep bg-bcg-tint text-bcg-deep" : "border-line text-slate hover:border-ink"}`}>
                        {p.progress.done.includes(i) ? "✓ Done" : "Mark done"}
                      </button>
                    </form>
                    <Link href={p.progress.supportPack ? `/support?ticket=${p.ticketId}&step=${i}#ask` : "/support"} className="link">
                      {p.progress.supportPack ? "Ask your nutritionist about this step" : "Questions about this step? Get the Support Pack"}
                    </Link>
                  </div>
                )}
              </div>
              <span className="pill whitespace-nowrap bg-bain-tint text-bain">
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <circle cx="8" cy="8" r="6.5" />
                  <path d="M8 4.5V8l2.3 1.5" />
                </svg>
                {s.timeframe}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {p.foods && <ClinicianFoodsList foods={p.foods} clinician={p.clinicianName} />}

      <footer className="border-t border-line bg-mist px-6 py-3 text-xs text-slate">
        Written and reviewed by {p.clinicianName}
        {p.clinicianCredential ? `, ${p.clinicianCredential}` : ""}. AI writing help:{" "}
        {p.aiAssist === "wording" ? "used for wording only" : "not used"}. This plan is general nutrition guidance, not a diagnosis;
        talk to your own doctor before changing medicines.
      </footer>
    </article>
  );
}
