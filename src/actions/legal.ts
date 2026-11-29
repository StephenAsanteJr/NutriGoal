"use server";

import { redirect } from "next/navigation";
import { getCurrentUser, homeFor } from "@/lib/auth";
import { pendingDocs, recordAcceptance } from "@/lib/legal-accept";

export type LegalState = { error?: string } | undefined;

/** Accept every pending document; each needs its own box ticked. */
export async function acceptLegal(_: LegalState, fd: FormData): Promise<LegalState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/legal/accept");
  const pending = pendingDocs(user);
  const missing = pending.filter((d) => fd.get(`accept_${d}`) !== "on");
  if (missing.length) return { error: "Please tick each box to continue." };
  recordAcceptance(user.id, pending, "web");
  const next = String(fd.get("next") ?? "");
  redirect(next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/legal/accept") ? next : homeFor(user));
}
