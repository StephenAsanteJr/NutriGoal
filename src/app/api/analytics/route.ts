// Member-only analytics beacon. Records a page view only when all of these hold: the visitor is signed
// in as a member, has accepted analytics cookies (ng_consent=analytics), has the analytics id cookie,
// and the browser isn't sending Global Privacy Control. Everyone else is ignored.
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { CONSENT_COOKIE, VISITOR_COOKIE, deleteMemberAnalytics, recordMemberEvent } from "@/lib/member-analytics";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  const jar = await cookies();
  if (!user || user.role !== "member") return new Response(null, { status: 204 });
  if (jar.get(CONSENT_COOKIE)?.value !== "analytics" || req.headers.get("sec-gpc") === "1") return new Response(null, { status: 204 });
  const visitor = jar.get(VISITOR_COOKIE)?.value;
  if (!visitor || !/^[A-Za-z0-9-]{8,64}$/.test(visitor)) return new Response(null, { status: 204 });
  const body = (await req.json().catch(() => ({}))) as { path?: unknown };
  recordMemberEvent(user.id, visitor, typeof body.path === "string" ? body.path : "/");
  return new Response(null, { status: 204 });
}

/** A member turned analytics off: delete the history linked to their account. */
export async function DELETE() {
  const user = await getCurrentUser();
  if (user?.role === "member") deleteMemberAnalytics(user.id);
  return new Response(null, { status: 204 });
}
