import "server-only";
// The Support Pack: ongoing nutrition counseling between goal tickets. A member picks the need it's geared
// to (diabetes, kidney health, weight, GLP-1 and so on) and an ongoing goal, then sends up to 4 short
// mini-requests a month to their nutritionist, often about a step of their plan. Plain keyword rules flag
// anything significant or critical so the member's physician sees it and can respond. Critical messages
// never count toward the monthly limit.

import { db, newId, nowIso } from "./db";
import { getActiveSubscription, getResponse, notify } from "./data";
import { SUPPORT_PACK } from "./domain";
import { activeClinicianProfiles, memberNeeds, rankClinicians } from "./expert-match";
import { MINI_REQUEST_MAX, MINI_REQUEST_MIN, supportFocus, type MiniRequestFlag } from "./support-options";
import type { User } from "./auth";

export const monthKey = (d = new Date()) => d.toISOString().slice(0, 7);
export const nextReset = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
const firstName = (n: string) => n.replace(/^Dr\.?\s+/i, "").split(" ")[0];

/** Members have the Support Pack with an active membership, or by buying it as an add-on. */
export function hasSupportPack(userId: string) {
  if (getActiveSubscription(userId)) return true;
  return !!db().prepare("SELECT 1 FROM payments WHERE user_id = ? AND kind = 'addon' AND addon_id = 'support_pack' AND status = 'succeeded' LIMIT 1").get(userId);
}

export type SupportPlan = { user_id: string; focus: string; ongoing_goal: string | null; nutritionist_id: string | null; physician_id: string | null; updated_at: string };

export function getSupportPlan(userId: string) {
  return (db().prepare("SELECT * FROM support_plans WHERE user_id = ?").get(userId) as SupportPlan | undefined) ?? null;
}

export function usageFor(userId: string) {
  const used = (db().prepare("SELECT COUNT(*) AS n FROM mini_requests WHERE user_id = ? AND period = ? AND counted = 1").get(userId, monthKey()) as { n: number }).n;
  const limit = SUPPORT_PACK.miniRequestsPerMonth;
  return { used, limit, remaining: Math.max(0, limit - used), resetsOn: nextReset().toISOString() };
}

/** Open mini-requests per clinician, used to spread new members evenly. */
function miniLoad() {
  const rows = db().prepare("SELECT nutritionist_id AS id, COUNT(*) AS n FROM mini_requests WHERE answered_at IS NULL AND nutritionist_id IS NOT NULL GROUP BY nutritionist_id").all() as { id: string; n: number }[];
  const m = new Map(rows.map((r) => [r.id, r.n]));
  return (id: string) => m.get(id) ?? 0;
}

/**
 * Pick (or keep) the member's nutritionist and monitoring physician. Continuity first: the dietitian who
 * wrote the member's latest plan; otherwise the best expertise, language and license match.
 */
export function assignCareTeam(userId: string, opts: { refresh?: boolean } = {}) {
  const plan = getSupportPlan(userId);
  if (!plan) return null;
  const team = activeClinicianProfiles();
  const active = new Set(team.map((p) => p.id));
  const needs = memberNeeds(userId);
  const load = miniLoad();

  let nutritionist = !opts.refresh && plan.nutritionist_id && active.has(plan.nutritionist_id) ? plan.nutritionist_id : null;
  if (!nutritionist) {
    const last = db()
      .prepare(
        `SELECT r.clinician_id AS id FROM ticket_responses r JOIN tickets t ON t.id = r.ticket_id JOIN users u ON u.id = r.clinician_id
         WHERE t.user_id = ? AND u.clinician_type = 'RD' AND u.staff_status = 'active' ORDER BY r.created_at DESC LIMIT 1`,
      )
      .get(userId) as { id: string } | undefined;
    const ranked = rankClinicians(team.filter((p) => p.type === "RD"), needs, load);
    // Keep the dietitian who wrote their plan if they know this need (or nobody knows it better).
    const lastRank = last ? ranked.find((x) => x.p.id === last.id) : undefined;
    const keepLast = !!lastRank && (lastRank.overlap.length > 0 || (ranked[0]?.score ?? 0) <= lastRank.score);
    nutritionist = keepLast ? lastRank!.p.id : (ranked[0]?.p.id ?? null);
  }
  let physician = !opts.refresh && plan.physician_id && active.has(plan.physician_id) ? plan.physician_id : null;
  if (!physician) physician = rankClinicians(team.filter((p) => p.type === "MD"), needs)[0]?.p.id ?? null;

  db().prepare("UPDATE support_plans SET nutritionist_id = ?, physician_id = ? WHERE user_id = ?").run(nutritionist, physician, userId);
  return { nutritionistId: nutritionist, physicianId: physician };
}

export function saveSupportPlan(userId: string, focus: string, goal: string) {
  if (!supportFocus(focus)) return { error: "Choose what your Support Pack should focus on." };
  const g = goal.trim().slice(0, 300);
  if (g.length < 5) return { error: "Describe your ongoing goal in a few words." };
  const before = getSupportPlan(userId);
  db()
    .prepare(
      `INSERT INTO support_plans (user_id, focus, ongoing_goal, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET focus = excluded.focus, ongoing_goal = excluded.ongoing_goal, updated_at = excluded.updated_at`,
    )
    .run(userId, focus, g, nowIso());
  // A new focus can call for a different specialist; keep the same nutritionist otherwise.
  assignCareTeam(userId, { refresh: !!before && before.focus !== focus });
  return { ok: true as const };
}

// ---------- Safety flags (plain keyword rules; a clinician always reads every message) ----------

const CRITICAL: [RegExp, string][] = [
  [/chest (pain|pressure|tightness)/i, "chest pain"],
  [/(can'?t|cannot|hard to|trouble|struggling to) breath|short(ness)? of breath/i, "trouble breathing"],
  [/\bfaint(ed|ing)?\b|passed out|blacked out|unconscious|seizure/i, "fainting or a seizure"],
  [/suicid|kill myself|end my life|self[- ]?harm|hurt(ing)? myself/i, "thoughts of self-harm"],
  [/throat (is )?(closing|tight|swell)|anaphyla|epi-?pen|tongue (is )?swell|lips? (are |is )?swell/i, "a possible severe allergic reaction"],
  [/(vomit(ing|ed)?|throwing up|threw up) blood|blood in (my )?(vomit|stool|poop)|black,? tarry stool/i, "bleeding"],
  [/(can'?t|cannot|unable to) keep (any )?(water|fluids?|liquids?|anything|food) down/i, "can't keep fluids down"],
  [/severe (stomach|abdominal|belly) pain|worst pain/i, "severe stomach pain"],
  [/pregnan\w*[^.]{0,40}bleed|bleed\w*[^.]{0,40}pregnan/i, "bleeding in pregnancy"],
  [/slurred speech|face (is )?droop|(numb|weak)(ness)? on one side|sudden(ly)? (very )?confus|disoriented|can'?t think straight/i, "stroke-like symptoms or confusion"],
];

const SIGNIFICANT: [RegExp, string][] = [
  [/vomit|throwing up|threw up|diarrh(o)?ea|nause(a|ous)/i, "stomach symptoms"],
  [/dizz|light-?headed|heart (is )?(racing|pounding)|palpitation/i, "dizziness or a racing heart"],
  [/swell|swollen|puffy (ankles|legs|feet)|fluid (build|retention)/i, "swelling"],
  [
    /new (medicine|medication|prescription|diagnosis|dose)|(start(ed|ing)?|stop(ped|ping)?|quit|chang(ed|ing)|increas\w*|decreas\w*|rais\w*|lower\w*|upp(ed)?) (taking |using |on )?(my |the |a )?(dose|dosage|meds?|medicines?|medications?|insulin|ozempic|wegovy|mounjaro|zepbound|semaglutide|tirzepatide|metformin)/i,
    "a medicine change",
  ],
  [/\b(potassium|phosph\w*|creatinine|e?gfr|albumin|dialysis|a1c|ketones?)\b/i, "a lab result or kidney/diabetes marker"],
  [/(lost|dropped|gained|down|up) (1\d|[5-9]|[2-9]\d) ?(lb|lbs|pounds|kg)\b[^.]{0,25}\b(week|days?)/i, "fast weight change"],
  [/not eating|can'?t eat|stopped eating|skipping (all )?(my )?meals|\bbinge|\bpurg|make myself (throw up|sick)|laxatives?/i, "eating concerns"],
  [/allergic reaction|\bhives\b|rash after/i, "an allergic reaction"],
  [/pregnan/i, "pregnancy"],
];

export function flagMiniRequest(text: string): { flag: MiniRequestFlag; reasons: string[] } {
  const critical = CRITICAL.filter(([re]) => re.test(text)).map(([, r]) => r);
  const significant = SIGNIFICANT.filter(([re]) => re.test(text)).map(([, r]) => r);
  const glucose = text.match(/(blood sugar|blood glucose|glucose|\bbg\b|sugar (was|is|reading|level|levels|at|of|hit))\D{0,15}(\d{2,3})\b/i);
  if (glucose) {
    const n = Number(glucose[3]);
    if (n <= 70 || n >= 300) critical.push(`blood sugar of ${n}`);
    else if (n >= 250) significant.push(`blood sugar of ${n}`);
  }
  if (/blood pressure|\bbp\b|pressure/i.test(text)) {
    const bp = text.match(/\b(\d{2,3})\s*\/\s*(\d{2,3})\b/);
    if (bp) {
      const [sys, dia] = [Number(bp[1]), Number(bp[2])];
      if (sys >= 180 || dia >= 120) critical.push(`blood pressure of ${sys}/${dia}`);
      else if (sys >= 160 || dia >= 100) significant.push(`blood pressure of ${sys}/${dia}`);
    }
  }
  if (critical.length) return { flag: "critical", reasons: [...new Set([...critical, ...significant])] };
  if (significant.length) return { flag: "significant", reasons: [...new Set(significant)] };
  return { flag: "routine", reasons: [] };
}

// ---------- Mini-requests ----------

export type MiniRequestRow = {
  id: string; user_id: string; period: string; counted: number; body: string; ticket_id: number | null; step_index: number | null; step_title: string | null;
  flag: MiniRequestFlag; flag_reasons: string; nutritionist_id: string | null; physician_id: string | null; escalated_at: string | null; escalated_by: string | null;
  escalation_note: string | null; physician_reviewed_at: string | null; physician_reviewed_by: string | null; answered_at: string | null; created_at: string;
};
export type MiniReply = { id: string; request_id: string; author_id: string; author_role: "nutritionist" | "physician"; body: string; created_at: string; author_name: string; author_credential: string | null };
export type MiniRequestView = MiniRequestRow & {
  reasons: string[]; replies: MiniReply[]; member_name: string; nutritionist_name: string | null; physician_name: string | null; focus: string | null; ongoing_goal: string | null;
};

const SELECT_VIEW = `SELECT m.*, mu.name AS member_name, n.name AS nutritionist_name, ph.name AS physician_name, sp.focus, sp.ongoing_goal
  FROM mini_requests m JOIN users mu ON mu.id = m.user_id LEFT JOIN users n ON n.id = m.nutritionist_id LEFT JOIN users ph ON ph.id = m.physician_id
  LEFT JOIN support_plans sp ON sp.user_id = m.user_id`;

function withReplies(rows: (MiniRequestRow & { member_name: string; nutritionist_name: string | null; physician_name: string | null; focus: string | null; ongoing_goal: string | null })[]): MiniRequestView[] {
  if (!rows.length) return [];
  const replies = db()
    .prepare(
      `SELECT r.*, u.name AS author_name, u.credential AS author_credential FROM mini_request_replies r JOIN users u ON u.id = r.author_id
       WHERE r.request_id IN (${rows.map(() => "?").join(",")}) ORDER BY r.created_at`,
    )
    .all(...rows.map((r) => r.id)) as MiniReply[];
  return rows.map((r) => ({ ...r, reasons: JSON.parse(r.flag_reasons || "[]") as string[], replies: replies.filter((x) => x.request_id === r.id) }));
}

export function listMiniRequestsForMember(userId: string, limit = 50) {
  return withReplies(db().prepare(`${SELECT_VIEW} WHERE m.user_id = ? ORDER BY m.created_at DESC LIMIT ?`).all(userId, limit) as never);
}

/**
 * Dietitians see their members' requests plus any not yet assigned. Physicians see their members' and
 * everything flagged significant, critical or escalated. NutriGoal management sees all of them.
 */
export function listMiniRequestsForStaff(user: Pick<User, "id" | "role" | "clinician_type">, limit = 100) {
  const order = "ORDER BY (m.answered_at IS NOT NULL), CASE m.flag WHEN 'critical' THEN 0 WHEN 'significant' THEN 1 ELSE 2 END, m.created_at DESC LIMIT ?";
  if (user.role === "manager") return withReplies(db().prepare(`${SELECT_VIEW} ${order}`).all(limit) as never);
  if (user.clinician_type === "MD")
    return withReplies(
      db().prepare(`${SELECT_VIEW} WHERE m.physician_id = ? OR m.flag != 'routine' OR m.escalated_at IS NOT NULL ${order}`).all(user.id, limit) as never,
    );
  return withReplies(db().prepare(`${SELECT_VIEW} WHERE m.nutritionist_id = ? OR m.nutritionist_id IS NULL ${order}`).all(user.id, limit) as never);
}

export function getMiniRequest(id: string) {
  return withReplies(db().prepare(`${SELECT_VIEW} WHERE m.id = ?`).all(id) as never)[0] ?? null;
}

/** Physicians: flagged requests they haven't reviewed. Dietitians: unanswered requests. */
export function staffSupportCounts(user: Pick<User, "id" | "role" | "clinician_type">) {
  const list = listMiniRequestsForStaff(user, 300);
  const open = list.filter((r) => !r.answered_at).length;
  const needsPhysician = list.filter((r) => (r.flag !== "routine" || r.escalated_at) && !r.physician_reviewed_at).length;
  return { open, needsPhysician };
}

function physicianRecipients(physicianId: string | null) {
  if (physicianId) return [physicianId];
  return (db().prepare("SELECT id FROM users WHERE role = 'clinician' AND clinician_type = 'MD' AND staff_status = 'active'").all() as { id: string }[]).map((r) => r.id);
}

function alertManagers(title: string, body: string, link: string) {
  for (const m of db().prepare("SELECT id FROM users WHERE role = 'manager' AND staff_status = 'active'").all() as { id: string }[]) notify(m.id, title, body, link);
}

export function createMiniRequest(user: Pick<User, "id" | "name">, input: { body: string; ticketId?: number | null; stepIndex?: number | null }) {
  if (!hasSupportPack(user.id)) return { error: "Mini-requests come with the Support Pack, included in NutriGoal Membership." } as const;
  const plan = getSupportPlan(user.id);
  if (!plan) return { error: "First choose what your Support Pack should focus on." } as const;
  const body = input.body.trim();
  if (body.length < MINI_REQUEST_MIN) return { error: `Write at least ${MINI_REQUEST_MIN} characters so your nutritionist can help.` } as const;
  if (body.length > MINI_REQUEST_MAX) return { error: `Keep it under ${MINI_REQUEST_MAX} characters. For a bigger goal, open a new ticket.` } as const;

  let ticketId: number | null = null;
  let stepIndex: number | null = null;
  let stepTitle: string | null = null;
  if (input.ticketId) {
    const t = db().prepare("SELECT id FROM tickets WHERE id = ? AND user_id = ? AND status = 'responded'").get(input.ticketId, user.id);
    const steps = t ? getResponse(input.ticketId)?.steps ?? [] : [];
    if (t) {
      ticketId = input.ticketId;
      if (input.stepIndex != null && steps[input.stepIndex]) {
        stepIndex = input.stepIndex;
        stepTitle = steps[input.stepIndex].title;
      }
    }
  }

  const { flag, reasons } = flagMiniRequest(body);
  const usage = usageFor(user.id);
  if (usage.remaining <= 0 && flag !== "critical") {
    const reset = new Date(usage.resetsOn).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
    return { error: `You've used all ${usage.limit} mini-requests this month. They reset on ${reset}. For a new goal, open a goal ticket.` } as const;
  }
  const team = plan.nutritionist_id && plan.physician_id ? { nutritionistId: plan.nutritionist_id, physicianId: plan.physician_id } : assignCareTeam(user.id);
  const id = newId();
  db()
    .prepare(
      `INSERT INTO mini_requests (id, user_id, period, counted, body, ticket_id, step_index, step_title, flag, flag_reasons, nutritionist_id, physician_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(id, user.id, monthKey(), flag === "critical" ? 0 : 1, body, ticketId, stepIndex, stepTitle, flag, JSON.stringify(reasons), team?.nutritionistId ?? null, team?.physicianId ?? null, nowIso());

  const who = firstName(user.name);
  const link = `/staff/support#r-${id}`;
  const preview = `"${body.slice(0, 90)}${body.length > 90 ? "…" : ""}"`;
  if (team?.nutritionistId) notify(team.nutritionistId, `New mini-request from ${who}`, `${preview} Reply within ${SUPPORT_PACK.replyHours} hours.`, link);
  else alertManagers("Mini-request waiting for a nutritionist", `${who} sent a Support Pack mini-request and no dietitian is assigned. Any dietitian can pick it up.`, link);
  if (flag !== "routine")
    for (const p of physicianRecipients(team?.physicianId ?? null))
      notify(p, flag === "critical" ? `Critical: ${who} needs a physician now` : `Physician review: ${who}'s mini-request`, `Flagged for ${reasons.join(", ")}. ${preview}`, link);
  return { ok: true as const, id, flag, reasons, remaining: flag === "critical" ? usage.remaining : usage.remaining - 1 };
}

function canAct(user: Pick<User, "id" | "role" | "clinician_type">, r: MiniRequestRow, what: "reply" | "escalate" | "review") {
  if (user.role !== "clinician") return false;
  if (user.clinician_type === "MD") return what !== "escalate" && (r.physician_id === user.id || r.physician_id == null || r.flag !== "routine" || !!r.escalated_at);
  return what !== "review" && (r.nutritionist_id === user.id || r.nutritionist_id == null);
}

export function replyToMiniRequest(user: Pick<User, "id" | "name" | "role" | "clinician_type" | "credential">, id: string, text: string) {
  const r = getMiniRequest(id);
  if (!r) return { error: "Mini-request not found." } as const;
  if (!canAct(user, r, "reply")) return { error: "This mini-request belongs to another clinician." } as const;
  const body = text.trim();
  if (body.length < 2) return { error: "Write a reply first." } as const;
  if (body.length > 2000) return { error: "Keep replies under 2,000 characters." } as const;
  const role = user.clinician_type === "MD" ? "physician" : "nutritionist";
  const now = nowIso();
  db().prepare("INSERT INTO mini_request_replies (id, request_id, author_id, author_role, body, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(newId(), id, user.id, role, body, now);
  db().prepare("UPDATE mini_requests SET answered_at = COALESCE(answered_at, ?) WHERE id = ?").run(now, id);
  if (role === "nutritionist" && !r.nutritionist_id) {
    db().prepare("UPDATE mini_requests SET nutritionist_id = ? WHERE id = ?").run(user.id, id);
    db().prepare("UPDATE support_plans SET nutritionist_id = COALESCE(nutritionist_id, ?) WHERE user_id = ?").run(user.id, r.user_id);
  }
  if (role === "physician") db().prepare("UPDATE mini_requests SET physician_reviewed_at = COALESCE(physician_reviewed_at, ?), physician_reviewed_by = COALESCE(physician_reviewed_by, ?) WHERE id = ?").run(now, user.id, id);
  notify(r.user_id, role === "physician" ? `Your physician replied` : `Your nutritionist replied`, `${user.name}${user.credential ? `, ${user.credential}` : ""}: "${body.slice(0, 100)}${body.length > 100 ? "…" : ""}"`, `/support#r-${id}`);
  return { ok: true as const };
}

/** A dietitian sends a mini-request to the physician (for example a new symptom or a medicine question). */
export function escalateMiniRequest(user: Pick<User, "id" | "name" | "role" | "clinician_type">, id: string, note: string) {
  const r = getMiniRequest(id);
  if (!r) return { error: "Mini-request not found." } as const;
  if (!canAct(user, r, "escalate")) return { error: "Only the member's nutritionist can send this to a physician." } as const;
  if (r.escalated_at) return { ok: true as const };
  const n = note.trim().slice(0, 500);
  db()
    .prepare("UPDATE mini_requests SET escalated_at = ?, escalated_by = ?, escalation_note = ?, flag = CASE flag WHEN 'routine' THEN 'significant' ELSE flag END, physician_reviewed_at = NULL WHERE id = ?")
    .run(nowIso(), user.id, n || null, id);
  for (const p of physicianRecipients(r.physician_id))
    notify(p, `${user.name} asked for a physician review`, `${firstName(r.member_name)}: "${r.body.slice(0, 90)}"${n ? ` Note: ${n}` : ""}`, `/staff/support#r-${id}`);
  return { ok: true as const };
}

export function reviewMiniRequest(user: Pick<User, "id" | "role" | "clinician_type">, id: string) {
  const r = getMiniRequest(id);
  if (!r) return { error: "Mini-request not found." } as const;
  if (!canAct(user, r, "review")) return { error: "Only a physician can mark this reviewed." } as const;
  db().prepare("UPDATE mini_requests SET physician_reviewed_at = COALESCE(physician_reviewed_at, ?), physician_reviewed_by = COALESCE(physician_reviewed_by, ?) WHERE id = ?").run(nowIso(), user.id, id);
  return { ok: true as const };
}

export function staffCanAct(user: Pick<User, "id" | "role" | "clinician_type">, r: MiniRequestRow) {
  return { reply: canAct(user, r, "reply"), escalate: canAct(user, r, "escalate") && !r.escalated_at, review: canAct(user, r, "review") && (r.flag !== "routine" || !!r.escalated_at) && !r.physician_reviewed_at };
}

// ---------- Working through the plan's steps ----------

export function stepProgress(ticketId: number) {
  return new Set((db().prepare("SELECT step_index FROM plan_step_progress WHERE ticket_id = ?").all(ticketId) as { step_index: number }[]).map((r) => r.step_index));
}

export function toggleStep(userId: string, ticketId: number, stepIndex: number) {
  const t = db().prepare("SELECT id FROM tickets WHERE id = ? AND user_id = ? AND status = 'responded'").get(ticketId, userId);
  if (!t || !getResponse(ticketId)?.steps[stepIndex]) return false;
  const done = db().prepare("SELECT 1 FROM plan_step_progress WHERE ticket_id = ? AND step_index = ?").get(ticketId, stepIndex);
  if (done) db().prepare("DELETE FROM plan_step_progress WHERE ticket_id = ? AND step_index = ?").run(ticketId, stepIndex);
  else db().prepare("INSERT INTO plan_step_progress (ticket_id, step_index, done_at) VALUES (?, ?, ?)").run(ticketId, stepIndex, nowIso());
  return true;
}

/** The member's care team, for display. */
export function careTeam(userId: string) {
  const plan = getSupportPlan(userId);
  if (!plan) return null;
  const pick = (id: string | null) => (id ? (db().prepare("SELECT id, name, credential FROM users WHERE id = ?").get(id) as { id: string; name: string; credential: string | null } | undefined) ?? null : null);
  return { nutritionist: pick(plan.nutritionist_id), physician: pick(plan.physician_id) };
}
