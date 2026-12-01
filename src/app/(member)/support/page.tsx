import Link from "next/link";
import type { Metadata } from "next";
import { requireMember } from "@/lib/auth";
import { getResponse, listTicketsForMember } from "@/lib/data";
import { PRICES, SUPPORT_PACK, money, ticketNumber } from "@/lib/domain";
import { careTeam, getSupportPlan, hasSupportPack, listMiniRequestsForMember, usageFor, type MiniRequestView } from "@/lib/support";
import { FLAG_LABEL, SUPPORT_FOCUS, supportFocus } from "@/lib/support-options";
import { hasMarketplaceAccess } from "@/lib/access";
import { PageHeader, shortDate, timeAgo } from "@/components/ui";
import { Icon } from "@/components/art/Icons";
import { MiniRequestForm, SupportSetupForm } from "./SupportForms";

export const metadata: Metadata = { title: "Support Pack" };

export default async function SupportPage(props: PageProps<"/support">) {
  const user = await requireMember();
  const sp = await props.searchParams;
  const hasPack = hasSupportPack(user.id);

  if (!hasPack) return <NoPack marketplace={hasMarketplaceAccess(user.id)} />;

  const plan = getSupportPlan(user.id);
  const focus = supportFocus(plan?.focus);
  const usage = usageFor(user.id);
  const team = careTeam(user.id);
  const requests = listMiniRequestsForMember(user.id);
  const steps = listTicketsForMember(user.id)
    .filter((t) => t.status === "responded")
    .slice(0, 5)
    .flatMap((t) => (getResponse(t.id)?.steps ?? []).map((s, i) => ({ ticketId: t.id, stepIndex: i, label: `${ticketNumber(t.id)} · Step ${i + 1}: ${s.title}` })));
  const reset = new Date(usage.resetsOn).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });

  return (
    <div>
      <PageHeader eyebrow={SUPPORT_PACK.name} title="Ongoing nutrition counseling">
        Between goal tickets, send short questions and updates to your nutritionist as you work through your plan. A physician watches for anything significant or critical.
      </PageHeader>

      {!plan ? (
        <section className="card p-6">
          <h2 className="text-lg font-bold">Set up your Support Pack</h2>
          <p className="mb-5 text-sm text-slate">Pick the need it&apos;s geared to. We&apos;ll match you with a nutritionist and a monitoring physician who know it well.</p>
          <SupportSetupForm />
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <section id="ask" className="card scroll-mt-24 p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Send a mini-request</h2>
                <Meter used={usage.used} limit={usage.limit} />
              </div>
              <p className="mb-4 text-sm text-slate">
                {usage.remaining > 0
                  ? `${usage.remaining} of ${usage.limit} left this month. They reset on ${reset}. Your nutritionist replies within ${SUPPORT_PACK.replyHours} hours.`
                  : `You've used all ${usage.limit} for this month; they reset on ${reset}. Urgent health concerns still go through to your physician. For a new goal, open a goal ticket.`}
              </p>
              <MiniRequestForm steps={steps} ticketId={Number(sp.ticket) || undefined} stepIndex={sp.step != null && sp.step !== "" ? Number(sp.step) : undefined} remaining={usage.remaining} />
            </section>

            <section>
              <h2 className="mb-3 text-lg font-bold">Your mini-requests</h2>
              {requests.length === 0 ? (
                <p className="card px-6 py-5 text-sm text-slate">Nothing yet. Ask about a step of your plan, share how a week went, or check a food swap.</p>
              ) : (
                <ul className="space-y-3">
                  {requests.map((r) => (
                    <RequestCard key={r.id} r={r} />
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <section className="card p-5">
              <div className="eyebrow">Geared to</div>
              <div className="mt-1 text-lg font-bold">{focus?.label}</div>
              {plan.ongoing_goal && <p className="mt-1 text-sm text-slate">“{plan.ongoing_goal}”</p>}
              <details className="mt-3">
                <summary className="link cursor-pointer text-sm">Change focus or goal</summary>
                <div className="mt-4">
                  <SupportSetupForm focus={plan.focus} goal={plan.ongoing_goal} editing />
                </div>
              </details>
            </section>
            <section className="card p-5">
              <div className="eyebrow">Your care team</div>
              <TeamRow icon="person" role="Nutritionist" person={team?.nutritionist ?? null} empty="Matching you now. Any NutriGoal dietitian can pick up your first request." />
              <TeamRow icon="shield" role="Monitoring physician" person={team?.physician ?? null} empty="A NutriGoal physician reviews anything flagged." />
              {focus && <p className="mt-3 text-xs text-slate">Your physician watches especially for {focus.physicianWatch}.</p>}
            </section>
            <section className="rounded-[6px] border border-bain/30 bg-bain-tint px-5 py-4 text-sm text-ink">
              <strong className="text-bain-dark">Not for emergencies.</strong> If you have chest pain, trouble breathing, fainting or thoughts of harming yourself, call 911, or call or text 988.
            </section>
            <Link href="/tickets/new" className="btn-outline w-full">Bigger change? Open a goal ticket</Link>
          </aside>
        </div>
      )}
    </div>
  );
}

function Meter({ used, limit }: { used: number; limit: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`${used} of ${limit} mini-requests used this month`}>
      {Array.from({ length: limit }, (_, i) => (
        <span key={i} className={`h-2.5 w-6 rounded-full ${i < used ? "bg-bcg-deep" : "bg-line"}`} />
      ))}
      <span className="ml-1 text-xs font-bold text-slate">{used}/{limit}</span>
    </div>
  );
}

function TeamRow({ icon, role, person, empty }: { icon: "person" | "shield"; role: string; person: { name: string; credential: string | null } | null; empty: string }) {
  return (
    <div className="mt-3 flex items-start gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bcg-tint text-bcg-deep">
        <Icon name={icon} className="h-4 w-4" />
      </span>
      <div className="text-sm">
        <div className="text-xs font-bold uppercase tracking-wider text-muted">{role}</div>
        {person ? (
          <div className="font-bold">
            {person.name}
            {person.credential ? <span className="font-normal text-slate">, {person.credential}</span> : null}
          </div>
        ) : (
          <div className="text-slate">{empty}</div>
        )}
      </div>
    </div>
  );
}

function RequestCard({ r }: { r: MiniRequestView }) {
  const flagged = r.flag !== "routine" || !!r.escalated_at;
  return (
    <li id={`r-${r.id}`} className="card scroll-mt-24 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-2.5 text-xs text-muted">
        <span>
          {shortDate(r.created_at)}
          {r.step_title && r.ticket_id ? (
            <>
              {" · "}
              <Link href={`/tickets/${r.ticket_id}`} className="link">
                {ticketNumber(r.ticket_id)} step {(r.step_index ?? 0) + 1}: {r.step_title}
              </Link>
            </>
          ) : null}
        </span>
        <span className="flex items-center gap-2">
          {flagged && <span className={`pill ${r.flag === "critical" ? "bg-bain text-white" : "bg-bain-tint text-bain-dark"}`}>{r.escalated_at && r.flag !== "critical" ? "Sent to physician" : FLAG_LABEL[r.flag]}</span>}
          <span className={`pill ${r.answered_at ? "bg-good-tint text-good" : "bg-mist text-slate"}`}>{r.answered_at ? "Answered" : "Waiting for reply"}</span>
        </span>
      </div>
      <p className="whitespace-pre-line px-5 py-3 text-sm text-ink">{r.body}</p>
      {r.replies.map((x) => (
        <div key={x.id} className={`border-t border-line px-5 py-3 text-sm ${x.author_role === "physician" ? "bg-bain-tint/40" : "bg-bcg-tint/50"}`}>
          <div className="mb-1 text-xs font-bold text-ink">
            {x.author_name}
            {x.author_credential ? `, ${x.author_credential}` : ""} <span className="font-normal text-muted">· {x.author_role === "physician" ? "physician" : "nutritionist"} · {timeAgo(x.created_at)}</span>
          </div>
          <p className="whitespace-pre-line text-ink">{x.body}</p>
        </div>
      ))}
    </li>
  );
}

function NoPack({ marketplace }: { marketplace: boolean }) {
  return (
    <div>
      <PageHeader eyebrow={SUPPORT_PACK.name} title="Ongoing nutrition counseling">
        Lasting change usually takes more than one plan. The Support Pack keeps a nutritionist with you between goal tickets.
      </PageHeader>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <section className="card p-6">
          <h2 className="text-lg font-bold">What you get</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate">
            {[
              `Up to ${SUPPORT_PACK.miniRequestsPerMonth} mini-requests a month to your own nutritionist, on the website or the app`,
              "Ask about any step of your plan as you work through it, or share how your week went",
              "A physician watches for anything significant or critical and responds",
              `Replies within ${SUPPORT_PACK.replyHours} hours, from someone who knows your history`,
              "Meal-timed nudges and grocery lists from your plan",
            ].map((t) => (
              <li key={t} className="flex gap-2"><span className="font-bold text-bcg-deep" aria-hidden>✓</span>{t}</li>
            ))}
          </ul>
          <h3 className="mt-6 text-sm font-bold">Geared to your need</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUPPORT_FOCUS.map((f) => (
              <span key={f.id} className="pill bg-bcg-tint text-bcg-deep">{f.label}</span>
            ))}
          </div>
        </section>
        <aside className="space-y-3">
          <div className="card p-5">
            <div className="eyebrow">Included with membership</div>
            <div className="font-display mt-1 text-3xl">{money(PRICES.subscriptionMonthly)}<span className="text-base text-muted">/month</span></div>
            <p className="mt-1 text-sm text-slate">A goal ticket every month plus the Support Pack. Or {money(PRICES.subscriptionYearly)} a year.</p>
            <Link href="/membership" className="btn-primary mt-4 w-full">Join NutriGoal Membership</Link>
          </div>
          {marketplace && (
            <div className="card p-5 text-sm text-slate">
              Just the Support Pack? Add it for {money(PRICES.supportPack)}/month.
              <Link href="/marketplace#addons" className="link mt-2 block">Add it in the marketplace →</Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
