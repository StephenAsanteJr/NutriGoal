import "server-only";
// First-party, consent-based analytics for members only (see the Cookie Policy). Records which page a
// member opened and when: no form contents, no health values, and ids are stripped from paths.
// Only NutriGoal management sees the results, as aggregates on the ops dashboard.

import { db, newId, nowIso } from "./db";

export const CONSENT_COOKIE = "ng_consent";
export const VISITOR_COOKIE = "ng_aid";
const RETENTION_DAYS = 395; // about 13 months
const DAY = 86400_000;

/** "/tickets/123?x" → "/tickets/[id]"; long ids and numbers become [id]. */
export function normalizePath(raw: string) {
  const path = (raw || "/").split(/[?#]/)[0].slice(0, 200);
  const clean = path
    .split("/")
    .map((seg) => (/^\d+$/.test(seg) || /^[0-9a-f-]{16,}$/i.test(seg) || /^[A-Za-z0-9_-]{20,}$/.test(seg) ? "[id]" : seg))
    .join("/");
  return clean.startsWith("/") ? clean : `/${clean}`;
}

const MEMBER_AREAS = ["/dashboard", "/tickets", "/marketplace", "/data", "/membership", "/onboarding", "/notifications", "/payments"];
export const isMemberArea = (path: string) => MEMBER_AREAS.some((a) => path === a || path.startsWith(`${a}/`));

export function recordMemberEvent(userId: string, visitorId: string, path: string, event = "page_view") {
  const p = normalizePath(path);
  if (!isMemberArea(p)) return false;
  db().prepare("INSERT INTO member_analytics (id, user_id, visitor_id, event, path, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(newId(), userId, visitorId.slice(0, 64), event.slice(0, 40), p, nowIso());
  // Keep the table trimmed to the retention window (cheap: indexed by created_at).
  if (Math.random() < 0.02) db().prepare("DELETE FROM member_analytics WHERE created_at < ?").run(new Date(Date.now() - RETENTION_DAYS * DAY).toISOString());
  return true;
}

export const deleteMemberAnalytics = (userId: string) => db().prepare("DELETE FROM member_analytics WHERE user_id = ?").run(userId);

const AREA_LABEL: Record<string, string> = {
  "/dashboard": "My build", "/tickets": "Tickets", "/tickets/new": "New ticket", "/tickets/[id]": "Ticket / plan", "/marketplace": "Marketplace",
  "/data": "Data", "/membership": "Membership", "/onboarding": "Onboarding", "/onboarding/about": "About you", "/onboarding/manual": "Health data",
  "/onboarding/upload": "Report upload", "/notifications": "Alerts", "/payments/[id]": "Receipt",
};

/** Aggregates for NutriGoal management: consent rate, active members, page views and top pages. */
export function engagementSummary(days = 30) {
  const since = new Date(Date.now() - days * DAY).toISOString();
  const conn = db();
  const members = (conn.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'member'").get() as { n: number }).n;
  const tracked = (conn.prepare("SELECT COUNT(DISTINCT user_id) AS n FROM member_analytics WHERE created_at >= ?").get(new Date(Date.now() - RETENTION_DAYS * DAY).toISOString()) as { n: number }).n;
  const active = (d: number) => (conn.prepare("SELECT COUNT(DISTINCT user_id) AS n FROM member_analytics WHERE created_at >= ?").get(new Date(Date.now() - d * DAY).toISOString()) as { n: number }).n;
  const views = (conn.prepare("SELECT COUNT(*) AS n FROM member_analytics WHERE created_at >= ?").get(since) as { n: number }).n;
  const top = conn
    .prepare("SELECT path, COUNT(*) AS n, COUNT(DISTINCT user_id) AS members FROM member_analytics WHERE created_at >= ? GROUP BY path ORDER BY n DESC LIMIT 10")
    .all(since) as { path: string; n: number; members: number }[];
  const daily = conn
    .prepare("SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS n, COUNT(DISTINCT user_id) AS members FROM member_analytics WHERE created_at >= ? GROUP BY day ORDER BY day")
    .all(since) as { day: string; n: number; members: number }[];
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const series = Array.from({ length: days }, (_, i) => {
    const day = new Date(Date.now() - (days - 1 - i) * DAY).toISOString().slice(0, 10);
    const d = byDay.get(day);
    return { label: day.slice(5), views: d?.n ?? 0, members: d?.members ?? 0 };
  });
  return {
    members,
    tracked,
    consentRate: members ? Math.round((tracked / members) * 100) : null,
    active7: active(7),
    active30: active(30),
    views,
    perMember: tracked ? Math.round((views / Math.max(1, active(days))) * 10) / 10 : null,
    top: top.map((t) => ({ key: t.path, label: AREA_LABEL[t.path] ?? t.path, value: t.n, note: `${t.members} member${t.members === 1 ? "" : "s"}` })),
    series,
  };
}
