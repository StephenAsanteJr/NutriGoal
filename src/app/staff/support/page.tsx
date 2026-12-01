import Link from "next/link";
import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { SUPPORT_PACK, ticketNumber } from "@/lib/domain";
import { listMiniRequestsForStaff, staffCanAct, type MiniRequestView } from "@/lib/support";
import { FLAG_LABEL, supportFocus } from "@/lib/support-options";
import { getRestrictions, restrictionsSummary } from "@/lib/restrictions";
import { PageHeader, shortDate, timeAgo } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { escalateMiniRequestAction, reviewMiniRequestAction } from "@/actions/support";
import { ReplyForm } from "./ReplyForm";

export const metadata: Metadata = { title: "Support Pack mini-requests" };

export default async function StaffSupportPage(props: PageProps<"/staff/support">) {
  const user = await requireStaff();
  const sp = await props.searchParams;
  const physician = user.role === "clinician" && user.clinician_type === "MD";
  const all = listMiniRequestsForStaff(user, 200);
  const view = sp.view === "answered" ? "answered" : sp.view === "physician" ? "physician" : "open";
  const needsPhysician = (r: MiniRequestView) => (r.flag !== "routine" || !!r.escalated_at) && !r.physician_reviewed_at;
  const lists = {
    open: all.filter((r) => !r.answered_at),
    physician: all.filter(needsPhysician),
    answered: all.filter((r) => r.answered_at),
  };
  const shown = lists[view];

  return (
    <div>
      <PageHeader eyebrow={SUPPORT_PACK.name} title="Mini-requests">
        {user.role === "manager"
          ? `Every Support Pack mini-request. Nutritionists reply within ${SUPPORT_PACK.replyHours} hours; physicians review anything flagged significant or critical.`
          : physician
            ? "You monitor your Support Pack members and anything flagged significant or critical. Reply when the member needs a physician's answer, or mark it reviewed."
            : `Short questions from your Support Pack members, often about a step of their plan. Reply within ${SUPPORT_PACK.replyHours} hours, and send anything medical to the physician.`}
      </PageHeader>

      <nav className="mb-5 flex flex-wrap gap-2 text-sm" aria-label="Filter">
        {(
          [
            ["open", "Waiting for a reply"],
            ["physician", "Needs a physician"],
            ["answered", "Answered"],
          ] as const
        ).map(([id, label]) => (
          <Link key={id} href={`/staff/support?view=${id}`} className={`rounded-full border px-3 py-1.5 font-bold ${view === id ? "border-ink bg-ink text-white" : "border-line text-slate hover:border-ink"}`}>
            {label} <span className="opacity-70">{lists[id].length}</span>
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className="card px-6 py-5 text-sm text-slate">Nothing here right now.</p>
      ) : (
        <ul className="space-y-4">
          {shown.map((r) => {
            const can = staffCanAct(user, r);
            const focus = supportFocus(r.focus);
            const restr = restrictionsSummary(getRestrictions(r.user_id));
            const due = new Date(new Date(r.created_at).getTime() + SUPPORT_PACK.replyHours * 3600_000).toISOString();
            return (
              <li key={r.id} id={`r-${r.id}`} className={`card scroll-mt-24 overflow-hidden ${r.flag === "critical" ? "border-bain ring-1 ring-bain" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-6 py-3">
                  <div>
                    <div className="font-bold">{r.member_name}</div>
                    <div className="text-xs text-muted">
                      {focus?.label ?? "Support Pack"}
                      {r.ongoing_goal ? ` · goal: “${r.ongoing_goal}”` : ""} · sent {timeAgo(r.created_at)}
                      {!r.answered_at ? ` · reply due ${shortDate(due)}` : ""}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {(r.flag !== "routine" || r.escalated_at) && (
                      <span className={`pill ${r.flag === "critical" ? "bg-bain text-white" : "bg-bain-tint text-bain-dark"}`}>
                        {r.escalated_at && r.flag !== "critical" ? "Sent to physician" : FLAG_LABEL[r.flag]}
                      </span>
                    )}
                    {r.physician_reviewed_at && <span className="pill bg-good-tint text-good">Physician reviewed</span>}
                    <span className={`pill ${r.answered_at ? "bg-good-tint text-good" : "bg-warn-tint text-warn"}`}>{r.answered_at ? "Answered" : "Open"}</span>
                  </div>
                </div>
                <div className="space-y-3 px-6 py-4">
                  {r.reasons.length > 0 && <p className="text-xs font-bold text-bain-dark">Flagged for: {r.reasons.join(", ")}</p>}
                  {r.escalation_note && <p className="text-xs text-bain-dark">Nutritionist note: {r.escalation_note}</p>}
                  {r.step_title && r.ticket_id && (
                    <p className="text-xs text-slate">
                      About{" "}
                      <Link href={`/staff/tickets/${r.ticket_id}`} className="link">
                        {ticketNumber(r.ticket_id)} step {(r.step_index ?? 0) + 1}: {r.step_title}
                      </Link>
                    </p>
                  )}
                  <p className="whitespace-pre-line text-sm text-ink">{r.body}</p>
                  {!restr.empty && (
                    <p className="text-xs text-slate">
                      <strong className="text-bain-dark">Restrictions:</strong> {[...restr.forced.map((f) => f.label), ...restr.voluntary.map((v) => v.label)].join(", ")}
                    </p>
                  )}
                  <p className="text-xs text-muted">
                    Nutritionist: {r.nutritionist_name ?? "unassigned (any dietitian can reply)"} · Physician: {r.physician_name ?? "any NutriGoal physician"}
                  </p>
                </div>
                {r.replies.map((x) => (
                  <div key={x.id} className={`border-t border-line px-6 py-3 text-sm ${x.author_role === "physician" ? "bg-bain-tint/40" : "bg-bcg-tint/50"}`}>
                    <div className="mb-1 text-xs font-bold">
                      {x.author_name}
                      {x.author_credential ? `, ${x.author_credential}` : ""} <span className="font-normal text-muted">· {x.author_role} · {timeAgo(x.created_at)}</span>
                    </div>
                    <p className="whitespace-pre-line">{x.body}</p>
                  </div>
                ))}
                {(can.reply || can.escalate || can.review) && (
                  <div className="space-y-3 border-t border-line bg-mist/60 px-6 py-4">
                    {can.reply && <ReplyForm requestId={r.id} physician={physician} />}
                    <div className="flex flex-wrap items-end gap-3">
                      {can.escalate && (
                        <form action={escalateMiniRequestAction} className="flex flex-wrap items-end gap-2">
                          <input type="hidden" name="request_id" value={r.id} />
                          <label className="text-xs">
                            <span className="sr-only">Note for the physician</span>
                            <input name="note" maxLength={500} placeholder="Note for the physician (optional)" className="input !py-1.5 text-xs" />
                          </label>
                          <SubmitButton className="btn-outline !py-1.5 text-xs" pendingText="Sending…">Send to physician</SubmitButton>
                        </form>
                      )}
                      {can.review && (
                        <form action={reviewMiniRequestAction}>
                          <input type="hidden" name="request_id" value={r.id} />
                          <SubmitButton className="btn-outline !py-1.5 text-xs" pendingText="Saving…">Mark reviewed, no physician action needed</SubmitButton>
                        </form>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
