"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser, requireStaff } from "@/lib/auth";
import { createContactRequest, sourceHash } from "@/lib/contact";

export type ContactState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> } | undefined;

/** Public: enterprise quote requests and general / privacy / legal messages. */
export async function submitContact(_: ContactState, fd: FormData): Promise<ContactState> {
  // Honeypot: real people never see or fill this field.
  if (String(fd.get("website") ?? "").trim()) return { ok: true };
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip");
  const user = await getCurrentUser();
  const r = createContactRequest({
    topic: String(fd.get("topic") ?? "general"),
    name: String(fd.get("name") ?? ""),
    email: String(fd.get("email") ?? ""),
    organization: String(fd.get("organization") ?? ""),
    subject: String(fd.get("subject") ?? ""),
    details: String(fd.get("details") ?? ""),
    requireSubject: fd.get("form") === "contact",
    userId: user?.id ?? null,
    source: sourceHash(ip),
  });
  if (!r.ok) return { error: r.errors.form ?? "Please check the highlighted fields.", fieldErrors: r.errors };
  return { ok: true };
}

/** NutriGoal management: mark a request contacted or closed. */
export async function setContactStatus(fd: FormData) {
  await requireStaff(["manager"]);
  const status = String(fd.get("status") ?? "");
  if (["new", "contacted", "closed"].includes(status)) db().prepare("UPDATE contact_requests SET status = ? WHERE id = ?").run(status, String(fd.get("id") ?? ""));
  revalidatePath("/staff/inbox");
}
