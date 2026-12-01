import "server-only";
// Matching members (and people still deciding) with the right NutriGoal clinician, using the same kinds of
// criteria the Academy of Nutrition and Dietetics' public directory offers: specialty, language, payment,
// in-person or telehealth, and location. Plain rules, no AI. When a need is outside what NutriGoal does
// (eating disorders, children, in-person visits, insurance billing), we say so and point to that directory.

import { db } from "./db";
import { listClinicians, getProfile } from "./data";
import { getDemographics } from "./demographics";
import { getRestrictions } from "./restrictions";
import { stateCode } from "./licensing";
import {
  ACADEMY_FINDER, EXPERT_AREAS, GOAL_TO_AREAS, PAYMENT_OPTIONS, VISIT_OPTIONS, expertArea, languageLabel, parseLanguages, type VisitId,
} from "./expert-match-options";
import { supportFocus } from "./support-options";

const arr = (s: string | null | undefined): string[] => {
  try {
    const v = JSON.parse(s ?? "[]");
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
};

type ClinicianRow = ReturnType<typeof listClinicians>[number] & { expert_areas?: string | null; license_info?: string | null };

export type ClinicianMatchProfile = {
  id: string;
  name: string;
  credential: string | null;
  type: "MD" | "RD";
  areas: string[];
  languages: string[];
  states: string[];
  openCount: number;
  answered: number;
};

/** A clinician's expertise areas: the ones they chose, or (older accounts) mapped from the goal types they take. */
export function clinicianAreas(c: { expert_areas?: string | null; specialties: string | null }) {
  const own = arr(c.expert_areas).filter((a) => expertArea(a));
  if (own.length) return own;
  return [...new Set(arr(c.specialties).flatMap((g) => GOAL_TO_AREAS[g] ?? []))];
}

export function clinicianProfile(c: ClinicianRow): ClinicianMatchProfile {
  const langs = parseLanguages(getDemographics(c.id)?.languages);
  let licState: string | null = null;
  try {
    licState = stateCode((JSON.parse(c.license_info ?? "null") as { state?: string } | null)?.state);
  } catch {
    licState = null;
  }
  return {
    id: c.id,
    name: c.name,
    credential: c.credential,
    type: c.clinician_type === "MD" ? "MD" : "RD",
    areas: clinicianAreas(c),
    languages: langs.length ? langs : ["english"],
    states: licState ? [licState] : [],
    openCount: c.open_count,
    answered: c.done_count,
  };
}

export const activeClinicianProfiles = () => (listClinicians() as ClinicianRow[]).map(clinicianProfile);

// What a member's own records say they need help with.
const RESTRICTION_AREAS: Record<string, string[]> = {
  renal: ["renal"], diabetes: ["diabetes"], heart: ["heart"], low_sodium: ["heart"], celiac: ["gi"], gluten_sensitivity: ["gi"], fodmap: ["gi"],
  gerd: ["gi"], low_fiber: ["gi"], low_fat: ["gi"], lactose: ["allergy"], fructose: ["allergy"], histamine: ["allergy"], pregnancy: ["pregnancy"],
  glp1: ["glp1"], vegan: ["plant"], vegetarian: ["plant"], hindu_veg: ["plant"], jain: ["plant"],
};
const ALLERGIES = new Set(["peanut", "tree_nut", "milk", "egg", "wheat", "soy", "fish", "shellfish", "sesame", "mustard", "corn", "sulfites", "other_allergy"]);

export type MemberNeeds = { areas: string[]; languages: string[]; state: string | null };

export function memberNeeds(userId: string, extra: { goalType?: string } = {}): MemberNeeds {
  const areas = new Set<string>();
  const plan = db().prepare("SELECT focus FROM support_plans WHERE user_id = ?").get(userId) as { focus: string } | undefined;
  supportFocus(plan?.focus)?.areas.forEach((a) => areas.add(a));
  if (extra.goalType) (GOAL_TO_AREAS[extra.goalType] ?? []).forEach((a) => areas.add(a));
  for (const r of getRestrictions(userId).items) {
    (RESTRICTION_AREAS[r.id] ?? []).forEach((a) => areas.add(a));
    if (ALLERGIES.has(r.id)) areas.add("allergy");
  }
  const stage = getProfile(userId)?.medication_stage;
  if (stage === "starting" || stage === "on_glp1" || stage === "coming_off") areas.add("glp1");
  const d = getDemographics(userId);
  return { areas: [...areas], languages: parseLanguages(d?.languages), state: stateCode(d?.region) };
}

/** Plain points: +3 per shared expertise area, +2 for speaking the member's (non-English) language, +1 for a license in their state. */
export function scoreClinician(c: ClinicianMatchProfile, needs: MemberNeeds) {
  const reasons: string[] = [];
  const overlap = needs.areas.filter((a) => c.areas.includes(a));
  let score = overlap.length * 3;
  if (overlap.length) reasons.push(`Expertise: ${overlap.map((a) => expertArea(a)?.label.toLowerCase()).join(", ")}`);
  const spoken = needs.languages.filter((l) => l !== "english" && c.languages.includes(l));
  if (spoken.length) {
    score += 2;
    reasons.push(`Speaks ${spoken.map(languageLabel).join(", ")}`);
  }
  if (needs.state && c.states.includes(needs.state)) {
    score += 1;
    reasons.push(`Licensed in ${needs.state}`);
  }
  return { score, reasons, overlap };
}

/** Best clinicians of a type for a member, highest score first, then the shortest queue. */
export function rankClinicians(pool: ClinicianMatchProfile[], needs: MemberNeeds, load: (id: string) => number = () => 0) {
  return pool
    .map((p) => ({ p, ...scoreClinician(p, needs) }))
    .sort((a, b) => b.score - a.score || load(a.p.id) - load(b.p.id) || a.p.openCount - b.p.openCount || a.p.name.localeCompare(b.p.name));
}

// ---------- People still deciding (public "Find your expert" page) ----------

export type ProspectCriteria = { areas: string[]; language: string | null; payment: string | null; visit: VisitId | null; state: string | null };

export type ProspectMatch = {
  verdict: "nutrigoal" | "both" | "refer";
  headline: string;
  summary: string;
  team: string;
  matches: { kind: string; credential: string | null; areas: string[]; languages: string[]; states: string[]; answered: number; rating: number | null; fit: string[] }[];
  referrals: string[];
  academy: { url: string; name: string; by: string; filters: { label: string; value: string }[] };
};

function ratingFor(clinicianId: string) {
  const r = db().prepare("SELECT AVG(rating) AS avg, COUNT(rating) AS n FROM ticket_responses WHERE clinician_id = ? AND rating IS NOT NULL").get(clinicianId) as { avg: number | null; n: number };
  return r.n >= 3 && r.avg != null ? Math.round(r.avg * 10) / 10 : null;
}

export function matchProspect(c: ProspectCriteria): ProspectMatch {
  const areas = c.areas.map(expertArea).filter((a): a is NonNullable<ReturnType<typeof expertArea>> => !!a);
  const team = activeClinicianProfiles();
  const covered = areas.filter((a) => a.scope === "core" || (a.scope === "specialist" && team.some((p) => p.areas.includes(a.id))));
  const outOfScope = areas.filter((a) => a.scope === "refer");
  const uncoveredSpecialist = areas.filter((a) => a.scope === "specialist" && !covered.includes(a));
  const payment = PAYMENT_OPTIONS.find((p) => p.id === c.payment) ?? null;
  const inPerson = c.visit === "in_person";
  const language = c.language && c.language !== "english" ? c.language : null;
  const languageCovered = !language || team.some((p) => p.languages.includes(language));

  const referrals: string[] = [];
  for (const a of outOfScope) referrals.push(`${a.label}: ${a.referWhy}`);
  for (const a of uncoveredSpecialist) referrals.push(`${a.label}: no NutriGoal clinician lists this specialty yet, so a specialist dietitian is your best bet.`);
  if (inPerson) referrals.push("In-person visits: NutriGoal works online, so for face-to-face care look for a dietitian near you.");
  if (payment && !payment.nutrigoal)
    referrals.push(
      `${payment.label}: NutriGoal doesn't bill insurance. ${payment.id === "medicare" ? "Medicare Part B covers medical nutrition therapy for diabetes and kidney disease when your doctor refers you, so " : ""}an in-network dietitian may cost you less.`,
    );
  if (!languageCovered) referrals.push(`${languageLabel(language!)}: no NutriGoal clinician lists this language yet.`);

  const verdict: ProspectMatch["verdict"] = outOfScope.length || inPerson || (areas.length > 0 && covered.length === 0) ? "refer" : referrals.length ? "both" : "nutrigoal";

  const needs: MemberNeeds = { areas: covered.map((a) => a.id), languages: language ? [language] : [], state: c.state };
  const medical = needs.areas.some((a) => ["diabetes", "renal", "glp1", "heart", "pregnancy"].includes(a));
  const ranked = verdict === "refer" ? [] : rankClinicians(team, needs).filter((r) => r.score > 0 || needs.areas.length === 0).slice(0, 3);
  const areaText = covered.length ? covered.map((a) => a.label.toLowerCase()).join(", ") : "everyday nutrition";

  const filters: { label: string; value: string }[] = [];
  const academySpecialties = [...new Set(areas.map((a) => a.academy))];
  if (academySpecialties.length) filters.push({ label: "Specialty", value: academySpecialties.join("; ") });
  if (language) filters.push({ label: "Language", value: languageLabel(language) });
  if (payment?.academy) filters.push({ label: "Insurance/Payment", value: payment.academy });
  const visit = VISIT_OPTIONS.find((v) => v.id === c.visit);
  filters.push({ label: "Search type", value: visit?.academy ?? "Telehealth" });
  if (c.state) filters.push({ label: inPerson ? "Location" : "State", value: inPerson ? `Your ZIP code or city in ${c.state}` : c.state });

  return {
    verdict,
    headline:
      verdict === "nutrigoal"
        ? "NutriGoal is a good fit for you"
        : verdict === "both"
          ? "NutriGoal can help, with one thing to know"
          : "A specialist near you may suit you better",
    summary:
      verdict === "refer"
        ? "Based on your answers, we'd rather point you to the right care than sell you a plan. The Academy of Nutrition and Dietetics' directory lists credentialed dietitians you can filter by the same things you told us."
        : `We match you with a licensed clinician experienced in ${areaText}${language && languageCovered ? ` who speaks ${languageLabel(language)}` : ""}${c.state ? `, licensed in ${c.state} where possible` : ""}.`,
    team:
      verdict === "refer"
        ? ""
        : medical
          ? `A registered dietitian guides your plan and your Support Pack mini-requests, and a physician reviews anything medical, like ${needs.areas.includes("renal") ? "kidney labs" : needs.areas.includes("glp1") ? "medicine side effects" : "blood sugar readings"}.`
          : "A registered dietitian guides your plan and answers your Support Pack mini-requests, with a physician watching for anything significant.",
    matches: ranked.map((r) => ({
      kind: r.p.type === "MD" ? "Physician" : r.p.credential?.startsWith("RD") ? "Registered dietitian" : r.p.credential ?? "Dietitian",
      credential: r.p.credential,
      areas: [...r.overlap, ...r.p.areas.filter((a) => !r.overlap.includes(a))].slice(0, 4).map((a) => expertArea(a)?.label ?? a),
      languages: r.p.languages.map(languageLabel),
      states: r.p.states,
      answered: r.p.answered,
      rating: ratingFor(r.p.id),
      fit: r.reasons,
    })),
    referrals,
    academy: { url: ACADEMY_FINDER.url, name: ACADEMY_FINDER.name, by: ACADEMY_FINDER.by, filters },
  };
}

export const EXPERT_AREA_IDS = new Set(EXPERT_AREAS.map((a) => a.id));
