"use server";

import { revalidatePath } from "next/cache";
import { requireMember, requireStaff } from "@/lib/auth";
import { createMiniRequest, escalateMiniRequest, hasSupportPack, replyToMiniRequest, reviewMiniRequest, saveSupportPlan, toggleStep } from "@/lib/support";
import type { MiniRequestFlag } from "@/lib/support-options";

export type SupportState = { error?: string; ok?: string; flag?: MiniRequestFlag; reasons?: string[]; at?: number } | undefined;

/** Members: what the Support Pack is geared to, and the ongoing goal. */
export async function saveSupportPlanAction(_: SupportState, fd: FormData): Promise<SupportState> {
  const user = await requireMember();
  if (!hasSupportPack(user.id)) return { error: "The Support Pack comes with NutriGoal Membership, or as a $7.99/month add-on." };
  const r = saveSupportPlan(user.id, String(fd.get("focus") ?? ""), String(fd.get("goal") ?? ""));
  if ("error" in r) return { error: r.error };
  revalidatePath("/support");
  return { ok: "Saved. Your care team is ready for your mini-requests.", at: Date.now() };
}

/** Members: send a mini-request to their nutritionist (4 a month; critical messages don't count). */
export async function sendMiniRequestAction(_: SupportState, fd: FormData): Promise<SupportState> {
  const user = await requireMember();
  const step = fd.get("step_index");
  const r = createMiniRequest(user, {
    body: String(fd.get("body") ?? ""),
    ticketId: Number(fd.get("ticket_id") || 0) || null,
    stepIndex: step === null || step === "" ? null : Number(step),
  });
  if ("error" in r) return { error: r.error };
  revalidatePath("/support");
  return {
    ok:
      r.flag === "critical"
        ? "Sent, and your physician has been alerted."
        : `Sent to your nutritionist.${r.flag === "significant" ? " A physician will also review it." : ""} ${r.remaining} mini-request${r.remaining === 1 ? "" : "s"} left this month.`,
    flag: r.flag,
    reasons: r.reasons,
    at: Date.now(),
  };
}

/** Members: tick off a step of their plan as they work through it. */
export async function toggleStepAction(fd: FormData) {
  const user = await requireMember();
  const ticketId = Number(fd.get("ticket_id"));
  toggleStep(user.id, ticketId, Number(fd.get("step_index")));
  revalidatePath(`/tickets/${ticketId}`);
}

/** Clinicians: reply to a mini-request (dietitians for their members; physicians for anything flagged). */
export async function replyMiniRequestAction(_: SupportState, fd: FormData): Promise<SupportState> {
  const user = await requireStaff(["clinician"]);
  const r = replyToMiniRequest(user, String(fd.get("request_id") ?? ""), String(fd.get("body") ?? ""));
  if ("error" in r) return { error: r.error };
  revalidatePath("/staff/support");
  return { ok: "Reply sent to the member.", at: Date.now() };
}

export async function escalateMiniRequestAction(fd: FormData) {
  const user = await requireStaff(["clinician"]);
  escalateMiniRequest(user, String(fd.get("request_id") ?? ""), String(fd.get("note") ?? ""));
  revalidatePath("/staff/support");
}

export async function reviewMiniRequestAction(fd: FormData) {
  const user = await requireStaff(["clinician"]);
  reviewMiniRequest(user, String(fd.get("request_id") ?? ""));
  revalidatePath("/staff/support");
}
