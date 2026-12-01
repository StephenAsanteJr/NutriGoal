import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { TOPICS, listContactRequests } from "@/lib/contact";
import { setContactStatus } from "@/actions/contact";
import { shortDate } from "@/components/ui";
import { IconBadge } from "@/components/art/Icons";

export const metadata: Metadata = { title: "Inbox" };

const STATUS_STYLE = { new: "bg-bain-tint text-bain", contacted: "bg-warn-tint text-warn", closed: "bg-mist text-slate" } as const;

/** NutriGoal management: enterprise quote requests and messages from the contact form. */
export default async function Inbox(props: PageProps<"/staff/inbox">) {
  await requireStaff(["manager"]);
  const sp = await props.searchParams;
  const topic = typeof sp.topic === "string" ? sp.topic : null;
  const status = typeof sp.status === "string" ? sp.status : null;
  const rows = listContactRequests({ topic, status });
  const chip = (label: string, href: string, on: boolean) => (
    <Link key={href} href={href} className={`rounded-full border px-3 py-1 text-xs font-bold ${on ? "border-bain bg-bain text-white" : "border-line bg-white text-ink hover:border-ink"}`}>{label}</Link>
  );
  return (
    <div className="space-y-5">
      <header>
        <div className="eyebrow">Inbox</div>
        <h1 className="font-display text-4xl">Quote requests and messages</h1>
        <p className="mt-1 text-sm text-slate">From the enterprise &ldquo;Get a quote&rdquo; sheet and the contact page. Reply by email, then mark each one contacted or closed.</p>
      </header>
      <div className="flex flex-wrap gap-2">
        {chip("All", "/staff/inbox", !topic && !status)}
        {Object.entries(TOPICS).map(([id, label]) => chip(label, `/staff/inbox?topic=${id}`, topic === id))}
        {chip("New only", "/staff/inbox?status=new", status === "new")}
      </div>
      {rows.length === 0 ? (
        <div className="card px-6 py-10 text-center text-sm text-slate">
          <IconBadge name="chat" size="lg" className="ng-drift mb-3" />
          <p>Nothing here yet.</p>
        </div>
      ) : (
        <ul className="card divide-y divide-line">
          {rows.map((r) => (
            <li key={r.id} className="grid gap-3 px-6 py-4 text-sm md:grid-cols-[1fr_auto]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`pill ${STATUS_STYLE[r.status]}`}>{r.status}</span>
                  <span className="text-xs font-bold uppercase tracking-wider text-muted">{TOPICS[r.topic] ?? r.topic}</span>
                  <span className="text-xs text-muted">· {shortDate(r.created_at)}</span>
                </div>
                <div className="mt-1 font-bold">
                  {r.name}{r.organization ? <span className="font-normal text-slate"> · {r.organization}</span> : null}
                </div>
                <a href={`mailto:${r.email}?subject=${encodeURIComponent(r.topic === "quote" ? "Your NutriGoal quote" : `Re: ${r.subject ?? "your message to NutriGoal"}`)}`} className="link text-xs">{r.email}</a>
                {r.subject && <p className="mt-2 font-bold text-ink">{r.subject}</p>}
                {r.details && <p className="mt-1 whitespace-pre-line text-slate">{r.details}</p>}
              </div>
              <form action={setContactStatus} className="flex items-start gap-2">
                <input type="hidden" name="id" value={r.id} />
                {r.status !== "contacted" && <button name="status" value="contacted" className="btn-outline !px-3 !py-1.5 text-xs">Mark contacted</button>}
                {r.status !== "closed" && <button name="status" value="closed" className="btn-dark !px-3 !py-1.5 text-xs">Close</button>}
                {r.status === "closed" && <button name="status" value="new" className="btn-ghost !py-1.5 text-xs">Reopen</button>}
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
