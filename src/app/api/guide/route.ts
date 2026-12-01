// Public endpoint for the website's NutriGoal Guide. Limited by design: three questions per conversation,
// short messages, and a per-network hourly cap so it can't be used as a general chatbot.
import crypto from "node:crypto";
import { GUIDE_GOALS, GUIDE_TURNS } from "@/lib/goal-guide-options";
import { guideReply, type GuideMessage } from "@/lib/goal-guide";

const HOURLY_LIMIT = 30;
const hits = new Map<string, number[]>();

function limited(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const key = crypto.createHash("sha256").update(`ng-guide:${ip}`).digest("hex").slice(0, 24);
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= HOURLY_LIMIT) return true;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { goal?: unknown; messages?: unknown } | null;
  const goal = typeof body?.goal === "string" && GUIDE_GOALS.some((g) => g.id === body.goal) ? body.goal : null;
  if (!goal) return Response.json({ error: "Pick a goal first." }, { status: 400 });
  const raw = Array.isArray(body?.messages) ? body.messages : [];
  const messages: GuideMessage[] = raw
    .filter((m): m is GuideMessage => !!m && typeof m === "object" && ((m as GuideMessage).role === "user" || (m as GuideMessage).role === "assistant") && typeof (m as GuideMessage).content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, m.role === "user" ? 500 : 1200) }));
  const users = messages.filter((m) => m.role === "user").length;
  const alternates = messages.every((m, i) => m.role === (i % 2 === 0 ? "user" : "assistant"));
  if (!messages.length || !alternates || messages[messages.length - 1].role !== "user" || !messages[messages.length - 1].content) {
    return Response.json({ error: "Type a question to continue." }, { status: 400 });
  }
  if (users > GUIDE_TURNS) return Response.json({ error: "The guide answers three questions. A clinician can take it from here.", done: true }, { status: 429 });
  if (limited(req)) return Response.json({ error: "The guide is busy. Please try again later." }, { status: 429 });
  const r = await guideReply(goal, messages);
  return Response.json({ reply: r.reply, ai: r.ai, turnsLeft: GUIDE_TURNS - users, done: users >= GUIDE_TURNS });
}
