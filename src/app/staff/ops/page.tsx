import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { hasDemoHistory, opsDashboard, parseFilters, RANGES } from "@/lib/analytics";
import { GOAL_TYPES } from "@/lib/domain";
import { BarList, Funnel, LineChart } from "@/components/dash/Charts";
import { DataTable, FilterBar, Kpi, Panel } from "@/components/dash/Parts";
import { engagementSummary } from "@/lib/member-analytics";
import { BACKUPS_KEPT, listBackups } from "@/lib/backup";

export const metadata: Metadata = { title: "Operations dashboard" };

export default async function OpsDashboard(props: PageProps<"/staff/ops">) {
  await requireStaff(["manager"]);
  const f = parseFilters(await props.searchParams);
  const d = opsDashboard(f);
  const k = d.kpis;
  const e = engagementSummary(30);
  const backups = listBackups();
  const scope = [f.clinician && d.clinicianOptions.find((c) => c.id === f.clinician)?.name, f.goal && GOAL_TYPES.find((g) => g.id === f.goal)?.label].filter(Boolean).join(" · ");

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow">Operations</div>
          <h1 className="font-display text-4xl">Operations dashboard</h1>
          <p className="mt-1 text-sm text-slate">
            Ticket flow, the 48-hour promise, clinician load and the member funnel{scope ? ` · filtered to ${scope}` : ""}. Click bars and rows to filter.
          </p>
        </div>
      </header>

      <FilterBar ranges={RANGES} clinicians={d.clinicianOptions} goals={GOAL_TYPES.map((g) => ({ id: g.id, label: g.label }))} exportBase="/staff/ops/export" showDemo={hasDemoHistory()} />

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[3px] border border-line bg-line md:grid-cols-4">
        <Kpi label="Tickets submitted" value={k.submitted.value} prev={k.submitted.prev} />
        <Kpi label="Plans sent" value={k.responded.value} prev={k.responded.prev} />
        <Kpi label="Avg time to plan" value={k.avgHours.value} prev={k.avgHours.prev} format="hours" goodWhen="down" sub={`median ${k.medianHours == null ? "–" : `${k.medianHours.toFixed(0)} h`}`} />
        <Kpi label="Within 48 hours" value={k.sla.value} prev={k.sla.prev} format="pct" tone={k.sla.value != null && k.sla.value >= 90 ? "good" : undefined} />
        <Kpi label="Open now" value={k.open} sub={`${k.dueSoon} due within 12 h`} />
        <Kpi label="Overdue" value={k.overdue} tone={k.overdue ? "alert" : undefined} sub={k.overdue ? "past the 48-hour promise" : "none past 48 hours"} />
        <Kpi label="Average rating" value={k.rating.value} format="rating" sub={`${k.rating.count.toLocaleString()} ratings`} />
        <Kpi label="New members" value={k.newMembers} sub={`${k.activeClinicians} active clinicians · ${k.pendingApplications} applying`} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Tickets submitted vs. plans sent" subtitle="Hover for exact counts">
          <LineChart labels={d.series.map((s) => s.label)} series={[{ name: "Submitted", values: d.series.map((s) => s.submitted) }, { name: "Plans sent", values: d.series.map((s) => s.responded) }]} />
        </Panel>
        <Panel title="Time to plan" subtitle={`Plans sent in this period · ${k.nudges} nudges from members`}>
          <BarList items={d.responseBuckets} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Panel title="Goal mix" subtitle="Click a goal to filter the whole dashboard">
          <BarList items={d.goals} filterParam="goal" selected={f.goal} color="#197a56" />
        </Panel>
        <Panel title="Open backlog by age" subtitle="Hours since payment, open tickets now">
          <BarList items={d.aging} showShare={false} color="#cc0000" />
        </Panel>
        <Panel title="Member funnel" subtitle="Members who joined in this period">
          <Funnel steps={d.funnel} />
        </Panel>
      </div>

      <Panel title="Clinician performance" subtitle="Click a clinician to filter the dashboard · utilization = plans in the last 7 days ÷ weekly capacity">
        <DataTable
          rows={d.clinicians}
          filterParam="clinician"
          selected={f.clinician}
          initialSort={{ key: "responded", dir: "desc" }}
          columns={[
            { key: "name", label: "Clinician" },
            { key: "credential", label: "Credential" },
            { key: "open", label: "Open", format: "int" },
            { key: "responded", label: "Plans sent", format: "int" },
            { key: "avgHours", label: "Avg time", format: "hours" },
            { key: "sla", label: "≤ 48 h", format: "pct" },
            { key: "rating", label: "Rating", format: "rating" },
            { key: "utilization", label: "Utilization", format: "pct" },
            { key: "capacity", label: "Capacity / wk", format: "int" },
          ]}
        />
      </Panel>

      <section className="space-y-4" aria-labelledby="engagement">
        <div>
          <h2 id="engagement" className="font-display text-2xl">Member engagement</h2>
          <p className="text-sm text-slate">
            From first-party analytics cookies, members only and only with their consent ({e.tracked} of {e.members} members). Pages are recorded
            without ids, form contents or health values. Last 30 days.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[3px] border border-line bg-line md:grid-cols-4">
          <Kpi label="Members sharing analytics" value={e.consentRate} format="pct" sub={`${e.tracked} of ${e.members} members`} />
          <Kpi label="Active members, 7 days" value={e.active7} sub={`${e.active30} in the last 30 days`} />
          <Kpi label="Page views, 30 days" value={e.views} />
          <Kpi label="Pages per active member" value={e.perMember} format="decimal" />
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
          <Panel title="Daily page views and active members" subtitle="Hover for exact counts">
            {e.views ? (
              <LineChart labels={e.series.map((x) => x.label)} series={[{ name: "Page views", values: e.series.map((x) => x.views) }, { name: "Active members", values: e.series.map((x) => x.members) }]} />
            ) : (
              <p className="text-sm text-slate">No analytics yet. Members see a cookie choice the first time they sign in.</p>
            )}
          </Panel>
          <Panel title="Most-used pages" subtitle="Page views, with how many members opened each">
            {e.top.length ? <BarList items={e.top} /> : <p className="text-sm text-slate">Nothing recorded yet.</p>}
          </Panel>
        </div>
      </section>

      <Panel title="Database backups" subtitle={`Saved daily, newest ${BACKUPS_KEPT} kept. Uploaded reports aren't included.`}>
        {backups.length ? (
          <>
            <ul className="divide-y divide-line text-sm">
              {backups.map((b) => (
                <li key={b.name} className="flex items-center justify-between gap-3 py-2">
                  <span>
                    {b.day} <span className="text-muted">· {(b.bytes / 1048576).toFixed(1)} MB</span>
                  </span>
                  <a href={`/staff/ops/backup?file=${b.name}`} download className="link">Download</a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">Each file holds members&apos; health information. Keep downloads encrypted and delete them when you&apos;re done.</p>
          </>
        ) : (
          <p className="text-sm text-slate">No backups yet. The live site saves the first one about a minute after it starts.</p>
        )}
      </Panel>

      <Panel title="Ticket log" subtitle="Every paid ticket in this period, newest first">
        <DataTable
          rows={d.rows}
          rowKey="ticket"
          initialSort={{ key: "submitted", dir: "desc" }}
          columns={[
            { key: "ticket", label: "Ticket" },
            { key: "submitted", label: "Submitted", format: "date" },
            { key: "goal", label: "Goal" },
            { key: "clinician", label: "Clinician" },
            { key: "status", label: "Status" },
            { key: "hours", label: "Hours to plan", format: "decimal" },
            { key: "rating", label: "Rating", format: "int" },
            { key: "nudges", label: "Nudges", format: "int" },
            { key: "payment", label: "Paid with" },
          ]}
        />
      </Panel>
    </div>
  );
}
