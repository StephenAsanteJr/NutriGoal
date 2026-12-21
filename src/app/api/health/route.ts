import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Hosting health check (fly.toml): 200 when the server is up and the database opens and answers. */
export function GET() {
  try {
    db().prepare("SELECT 1").get();
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[health] database check failed", e);
    return Response.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
