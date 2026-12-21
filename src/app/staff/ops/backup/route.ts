import fs from "node:fs/promises";
import { getCurrentUser } from "@/lib/auth";
import { backupPath } from "@/lib/backup";

/** Download a daily database backup (?file=nutrigoal-YYYY-MM-DD.db). NutriGoal management only: it holds everyone's health data. */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "manager" || user.staff_status !== "active") return new Response("Managers only.", { status: 403 });
  const name = new URL(req.url).searchParams.get("file") ?? "";
  const file = backupPath(name);
  if (!file) return new Response("Backup not found.", { status: 404 });
  console.log(`[backup] ${name} downloaded by ${user.id}`);
  // Read in pieces as the browser asks for them, so a large database never has to fit in memory. The file
  // is closed at the end, on an error, or when the download is canceled.
  const handle = await fs.open(file, "r");
  const { size } = await handle.stat();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { bytesRead, buffer } = await handle.read({ buffer: new Uint8Array(256 * 1024) });
        if (bytesRead) return controller.enqueue(buffer.subarray(0, bytesRead));
        await handle.close();
        controller.close();
      } catch (e) {
        await handle.close().catch(() => {});
        controller.error(e);
      }
    },
    cancel: () => handle.close(),
  });
  return new Response(body, {
    headers: {
      "Content-Type": "application/vnd.sqlite3",
      "Content-Length": String(size),
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
