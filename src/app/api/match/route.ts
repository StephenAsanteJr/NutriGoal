// Public endpoint for the "Find your expert" page: answers in, a NutriGoal match (or a pointer to the
// Academy of Nutrition and Dietetics' directory) out. Reads only NutriGoal's own clinician roster, and
// returns no clinician names or contact details. Lightly rate limited per network.
import crypto from "node:crypto";
import { matchProspect } from "@/lib/expert-match";
import { EXPERT_AREAS, EXPERT_LANGUAGES, PAYMENT_OPTIONS, VISIT_OPTIONS, type VisitId } from "@/lib/expert-match-options";
import { isState } from "@/lib/licensing";

const HOURLY_LIMIT = 60;
const hits = new Map<string, number[]>();

function limited(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const key = crypto.createHash("sha256").update(`ng-match:${ip}`).digest("hex").slice(0, 24);
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= HOURLY_LIMIT) return true;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function POST(req: Request) {
  if (limited(req)) return Response.json({ error: "Too many searches. Please try again later." }, { status: 429 });
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const areas = Array.isArray(b?.areas) ? [...new Set(b.areas.map(String).filter((a) => EXPERT_AREAS.some((x) => x.id === a)))].slice(0, 6) : [];
  if (!areas.length) return Response.json({ error: "Choose at least one thing you'd like help with." }, { status: 400 });
  const str = (k: string) => (typeof b?.[k] === "string" ? (b[k] as string) : null);
  const language = EXPERT_LANGUAGES.some((l) => l.id === str("language")) ? str("language") : null;
  const payment = PAYMENT_OPTIONS.some((p) => p.id === str("payment")) ? str("payment") : null;
  const visit = VISIT_OPTIONS.some((v) => v.id === str("visit")) ? (str("visit") as VisitId) : null;
  const st = str("state")?.toUpperCase() ?? null;
  return Response.json(matchProspect({ areas, language, payment, visit, state: st && isState(st) ? st : null }));
}
