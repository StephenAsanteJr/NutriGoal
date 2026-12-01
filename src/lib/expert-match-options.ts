// Matching members with the right clinician. The criteria follow the ones the Academy of Nutrition and
// Dietetics' public "Find a Nutrition Expert" directory gives consumers (specialty, language, insurance or
// payment, in-person or telehealth, location), so a need NutriGoal can't meet is easy to look up there.
// Only the names of those search filters are used here; no directory listings are copied or contacted.
// Safe to import from client and server.

export const ACADEMY_FINDER = {
  name: "Find a Nutrition Expert",
  by: "Academy of Nutrition and Dietetics",
  url: "https://www.eatright.org/find-a-nutrition-expert",
} as const;

/**
 * core: NutriGoal plans and the Support Pack cover it.
 * specialist: we match it when a NutriGoal clinician lists it; otherwise we point to a specialist.
 * refer: best served by specialized, usually in-person care, so we point to the Academy's directory.
 */
export type ExpertScope = "core" | "specialist" | "refer";

export const EXPERT_AREAS: { id: string; label: string; academy: string; scope: ExpertScope; referWhy?: string }[] = [
  { id: "diabetes", label: "Diabetes and prediabetes", academy: "Diabetes", scope: "core" },
  { id: "weight", label: "Weight loss and management", academy: "Weight Management", scope: "core" },
  { id: "glp1", label: "GLP-1 and weight-loss medicines", academy: "Weight Management", scope: "core" },
  { id: "renal", label: "Kidney disease and renal diets", academy: "Kidney Disease and Renal", scope: "core" },
  { id: "heart", label: "Heart health and blood pressure", academy: "Heart Health-Heart Disease-High Blood Pressure", scope: "core" },
  { id: "gi", label: "Digestive health, celiac and IBS", academy: "Gluten Intolerance-Digestive Health-GI disorders", scope: "core" },
  { id: "allergy", label: "Food allergies and intolerances", academy: "Food Allergies and Intolerances", scope: "core" },
  { id: "wellness", label: "Healthy eating and prevention", academy: "Healthy Eating-Wellness", scope: "core" },
  { id: "sports", label: "Sports nutrition", academy: "Sports Nutrition", scope: "core" },
  { id: "plant", label: "Vegetarian and plant-based eating", academy: "Vegetarian and Plant-Based Nutrition", scope: "core" },
  { id: "pregnancy", label: "Pregnancy and breastfeeding", academy: "Pregnancy and Breastfeeding", scope: "core" },
  { id: "older", label: "Healthy aging", academy: "Older Adult Nutrition", scope: "core" },
  { id: "oncology", label: "Cancer and oncology nutrition", academy: "Cancer-Oncology Nutrition", scope: "specialist" },
  { id: "immune", label: "HIV and immune conditions", academy: "Immune Disorders", scope: "specialist" },
  { id: "integrative", label: "Integrative and functional nutrition", academy: "Integrative-Complementary-Alternative Nutrition", scope: "specialist" },
  {
    id: "eating_disorders",
    label: "Eating disorders",
    academy: "Eating Disorders",
    scope: "refer",
    referWhy: "Eating disorders are best treated by a specialized team, usually a dietitian, a therapist and a physician working together.",
  },
  { id: "pediatric", label: "A child or teen", academy: "Pediatric Nutrition", scope: "refer", referWhy: "NutriGoal is for adults 18 and older." },
  {
    id: "behavioral",
    label: "Disabilities, behavioral health or addiction",
    academy: "Behavioral Health",
    scope: "refer",
    referWhy: "These needs are best met by a dietitian who works alongside your other care providers, often in person.",
  },
];

export const expertArea = (id: string) => EXPERT_AREAS.find((a) => a.id === id) ?? null;

/** Languages, with the words people type for them (members and clinicians list languages in their own words). */
export const EXPERT_LANGUAGES: { id: string; label: string; aliases: string[] }[] = [
  { id: "english", label: "English", aliases: ["english"] },
  { id: "spanish", label: "Spanish", aliases: ["spanish", "español", "espanol", "castellano"] },
  { id: "chinese", label: "Chinese (Mandarin, Cantonese and others)", aliases: ["chinese", "mandarin", "cantonese", "taiwanese", "hokkien", "hakka"] },
  { id: "hindi", label: "Hindi or another language of India", aliases: ["hindi", "gujarati", "punjabi", "bengali", "bangla", "tamil", "telugu", "marathi", "malayalam", "kannada", "urdu", "odia"] },
  { id: "arabic", label: "Arabic", aliases: ["arabic"] },
  { id: "french", label: "French", aliases: ["french", "français", "francais"] },
  { id: "haitian_creole", label: "Haitian Creole", aliases: ["haitian", "kreyol", "kreyòl", "creole"] },
  { id: "portuguese", label: "Portuguese", aliases: ["portuguese", "português", "portugues"] },
  { id: "russian", label: "Russian", aliases: ["russian"] },
  { id: "tagalog", label: "Tagalog", aliases: ["tagalog", "filipino"] },
  { id: "vietnamese", label: "Vietnamese", aliases: ["vietnamese"] },
  { id: "korean", label: "Korean", aliases: ["korean"] },
  { id: "japanese", label: "Japanese", aliases: ["japanese"] },
  { id: "german", label: "German", aliases: ["german", "deutsch"] },
  { id: "italian", label: "Italian", aliases: ["italian", "italiano"] },
  { id: "polish", label: "Polish", aliases: ["polish", "polski"] },
  { id: "asl", label: "American Sign Language", aliases: ["asl", "sign language"] },
];

export const languageLabel = (id: string) => EXPERT_LANGUAGES.find((l) => l.id === id)?.label ?? id;

/** Turn free text ("English, Twi, some Spanish") into known language ids. */
export function parseLanguages(text: string | null | undefined): string[] {
  const t = (text ?? "").toLowerCase();
  if (!t.trim()) return [];
  return EXPERT_LANGUAGES.filter((l) => l.aliases.some((a) => new RegExp(`(^|[^\\p{L}])${a}($|[^\\p{L}])`, "u").test(t))).map((l) => l.id);
}

export const PAYMENT_OPTIONS: { id: string; label: string; nutrigoal: boolean; academy?: string }[] = [
  { id: "self_pay", label: "I'll pay myself", nutrigoal: true },
  { id: "employer", label: "My employer offers NutriGoal", nutrigoal: true },
  { id: "private", label: "Private or employer health insurance", nutrigoal: false, academy: "Private-commercial insurance" },
  { id: "medicare", label: "Medicare", nutrigoal: false, academy: "Original Medicare (Part B) or Medicare Advantage (Part C)" },
  { id: "medicaid", label: "Medicaid", nutrigoal: false, academy: "Medicaid" },
];

export const VISIT_OPTIONS = [
  { id: "telehealth", label: "Online is fine", academy: "Telehealth" },
  { id: "either", label: "Either works", academy: "Telehealth" },
  { id: "in_person", label: "I want to meet in person", academy: "In-Person" },
] as const;
export type VisitId = (typeof VISIT_OPTIONS)[number]["id"];

/** Legacy goal-type specialties (set at clinician signup) mapped onto the expertise areas above. */
export const GOAL_TO_AREAS: Record<string, string[]> = {
  fat_loss: ["weight"],
  muscle_gain: ["sports"],
  protein: ["sports", "wellness"],
  blood_sugar: ["diabetes"],
  heart_health: ["heart"],
  glp1_side_effects: ["glp1"],
  keep_weight_off: ["weight"],
  budget_meals: ["wellness"],
};
