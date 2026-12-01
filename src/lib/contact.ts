import "server-only";
import crypto from "node:crypto";
import { db, newId, nowIso } from "./db";
import { notify } from "./data";

export const TOPICS = {
  quote: "Enterprise quote",
  general: "General question",
  privacy: "Privacy or my data",
  legal: "Legal notice",
  clinician: "Clinician question",
} as const;
export type Topic = keyof typeof TOPICS;

export type ContactRow = {
  id: string; topic: Topic; name: string; email: string; organization: string | null; subject: string | null; details: string | null;
  user_id: string | null; status: "new" | "contacted" | "closed"; created_at: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Hash of the sender's network address, only for rate limiting (the address itself is never stored). */
export function sourceHash(ip: string | null) {
  return ip ? crypto.createHash("sha256").update(`ng-contact:${ip}`).digest("hex").slice(0, 32) : null;
}

/** Validate and store a contact or quote request, then tell NutriGoal management. */
export function createContactRequest(input: { topic: string; name: string; email: string; organization?: string; subject?: string; details?: string; userId?: string | null; source?: string | null; requireSubject?: boolean }) {
  const topic = (Object.keys(TOPICS) as Topic[]).includes(input.topic as Topic) ? (input.topic as Topic) : "general";
  const name = input.name.trim().slice(0, 100);
  const email = input.email.trim().toLowerCase().slice(0, 200);
  const organization = (input.organization ?? "").trim().slice(0, 150);
  const details = (input.details ?? "").trim().slice(0, 4000);
  const subject = (input.subject ?? "").trim().slice(0, 150);
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Enter your name.";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";
  if (topic === "quote" && organization.length < 2) errors.organization = "Enter your organization.";
  if (input.requireSubject && subject.length < 2) errors.subject = "Add a subject line.";
  if (topic !== "quote" && details.length < 5) errors.details = "Write a short message.";
  if (Object.keys(errors).length) return { ok: false as const, errors };

  if (input.source) {
    const recent = (db().prepare("SELECT COUNT(*) AS n FROM contact_requests WHERE source_hash = ? AND created_at >= ?").get(input.source, new Date(Date.now() - 3600_000).toISOString()) as { n: number }).n;
    if (recent >= 5) return { ok: false as const, errors: { form: "Too many requests from this network. Please try again in an hour." } };
  }
  const id = newId();
  db()
    .prepare("INSERT INTO contact_requests (id, topic, name, email, organization, subject, details, user_id, source_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(id, topic, name, email, organization || null, subject || null, details || null, input.userId ?? null, input.source ?? null, nowIso());
  const managers = db().prepare("SELECT id FROM users WHERE role = 'manager' AND staff_status = 'active'").all() as { id: string }[];
  const title = topic === "quote" ? `Quote request: ${organization}` : `New message: ${subject || TOPICS[topic]}`;
  for (const m of managers) notify(m.id, title, `${name} (${email})${details ? `: ${details.slice(0, 140)}` : ""}`, "/staff/inbox");
  return { ok: true as const, id };
}

export function listContactRequests(filter: { topic?: string | null; status?: string | null } = {}) {
  const where: string[] = [];
  const args: string[] = [];
  if (filter.topic && filter.topic in TOPICS) { where.push("topic = ?"); args.push(filter.topic); }
  if (filter.status && ["new", "contacted", "closed"].includes(filter.status)) { where.push("status = ?"); args.push(filter.status); }
  return db()
    .prepare(`SELECT id, topic, name, email, organization, subject, details, user_id, status, created_at FROM contact_requests ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC LIMIT 300`)
    .all(...args) as ContactRow[];
}

export const openRequestCount = () => (db().prepare("SELECT COUNT(*) AS n FROM contact_requests WHERE status = 'new'").get() as { n: number }).n;
