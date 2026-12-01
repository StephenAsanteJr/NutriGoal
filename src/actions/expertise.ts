"use server";

import { revalidatePath } from "next/cache";
import { db, nowIso } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { GOAL_TYPES } from "@/lib/domain";
import { EXPERT_AREAS } from "@/lib/expert-match-options";

export type ExpertiseState = { error?: string; ok?: string } | undefined;

/** Clinicians: the expertise areas, goal types and languages NutriGoal uses to match members to them. */
export async function saveExpertise(_: ExpertiseState, fd: FormData): Promise<ExpertiseState> {
  const user = await requireStaff(["clinician"]);
  const areas = fd.getAll("areas").map(String).filter((a) => EXPERT_AREAS.some((x) => x.id === a));
  const goals = fd.getAll("specialties").map(String).filter((g) => GOAL_TYPES.some((x) => x.id === g));
  const languages = String(fd.get("languages") ?? "").trim().slice(0, 120);
  if (!areas.length) return { error: "Choose at least one area of expertise." };
  db().prepare("UPDATE users SET expert_areas = ?, specialties = ? WHERE id = ?").run(JSON.stringify(areas), JSON.stringify(goals.length ? goals : ["fat_loss", "protein"]), user.id);
  const has = db().prepare("SELECT 1 FROM demographics WHERE user_id = ?").get(user.id);
  if (has) db().prepare("UPDATE demographics SET languages = ?, updated_at = ? WHERE user_id = ?").run(languages || null, nowIso(), user.id);
  else db().prepare("INSERT INTO demographics (user_id, languages, updated_at) VALUES (?, ?, ?)").run(user.id, languages || null, nowIso());
  revalidatePath("/staff/profile");
  revalidatePath("/staff/team");
  return { ok: "Saved. New tickets and Support Pack members are matched using these." };
}
