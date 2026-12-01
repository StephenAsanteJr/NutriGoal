// Dietary restrictions a member can list (or that NutriGoal reads from their records). "Must avoid"
// groups are medical or forced (allergies, intolerances, medical diets, medication–food interactions);
// "By choice" covers beliefs and lifestyle. Shared by the website, the server and the app API.

export type RestrictionGroup = { id: string; label: string; kind: "forced" | "voluntary"; items: { id: string; label: string }[] };

export const RESTRICTION_GROUPS: RestrictionGroup[] = [
  {
    id: "allergy",
    label: "Food allergies",
    kind: "forced",
    items: [
      { id: "peanut", label: "Peanuts" },
      { id: "tree_nut", label: "Tree nuts" },
      { id: "milk", label: "Milk (dairy allergy)" },
      { id: "egg", label: "Eggs" },
      { id: "wheat", label: "Wheat" },
      { id: "soy", label: "Soy" },
      { id: "fish", label: "Fish" },
      { id: "shellfish", label: "Shellfish" },
      { id: "sesame", label: "Sesame" },
      { id: "mustard", label: "Mustard" },
      { id: "corn", label: "Corn" },
      { id: "sulfites", label: "Sulfites" },
      { id: "other_allergy", label: "Other food allergy" },
    ],
  },
  {
    id: "intolerance",
    label: "Intolerances and sensitivities",
    kind: "forced",
    items: [
      { id: "lactose", label: "Lactose intolerance" },
      { id: "celiac", label: "Celiac disease (strictly no gluten)" },
      { id: "gluten_sensitivity", label: "Gluten sensitivity" },
      { id: "fodmap", label: "IBS / low-FODMAP" },
      { id: "fructose", label: "Fructose intolerance" },
      { id: "histamine", label: "Histamine intolerance" },
      { id: "caffeine", label: "Caffeine sensitivity" },
    ],
  },
  {
    id: "medical",
    label: "Medical diets",
    kind: "forced",
    items: [
      { id: "low_sodium", label: "Low sodium" },
      { id: "diabetes", label: "Carb-controlled (diabetes)" },
      { id: "renal", label: "Kidney diet (potassium, phosphorus, protein limits)" },
      { id: "heart", label: "Heart-healthy (low saturated fat)" },
      { id: "low_fat", label: "Low fat (gallbladder or pancreas)" },
      { id: "gout", label: "Low purine (gout)" },
      { id: "gerd", label: "Acid reflux / GERD" },
      { id: "low_fiber", label: "Low fiber or low residue" },
      { id: "pregnancy", label: "Pregnancy food safety" },
      { id: "texture", label: "Soft or texture-modified foods" },
    ],
  },
  {
    id: "medication",
    label: "Medication–food interactions",
    kind: "forced",
    items: [
      { id: "warfarin", label: "Warfarin: keep vitamin K steady" },
      { id: "maoi", label: "MAOI: avoid high-tyramine foods" },
      { id: "grapefruit", label: "No grapefruit (statins, some heart medicines)" },
      { id: "levothyroxine", label: "Thyroid medicine timing (soy, fiber, calcium)" },
      { id: "glp1", label: "GLP-1 medicine: smaller, lower-fat meals" },
      { id: "alcohol_med", label: "No alcohol with my medicines" },
    ],
  },
  {
    id: "choice",
    label: "By choice: beliefs and lifestyle",
    kind: "voluntary",
    items: [
      { id: "vegetarian", label: "Vegetarian" },
      { id: "vegan", label: "Vegan" },
      { id: "pescatarian", label: "Pescatarian" },
      { id: "halal", label: "Halal" },
      { id: "kosher", label: "Kosher" },
      { id: "hindu_veg", label: "Hindu vegetarian (no eggs)" },
      { id: "jain", label: "Jain" },
      { id: "no_pork", label: "No pork" },
      { id: "no_beef", label: "No beef" },
      { id: "no_alcohol", label: "No alcohol" },
      { id: "keto", label: "Keto" },
      { id: "low_carb", label: "Low carb" },
      { id: "paleo", label: "Paleo" },
      { id: "fasting", label: "Intermittent or religious fasting" },
      { id: "dairy_free_choice", label: "Dairy-free by choice" },
      { id: "gluten_free_choice", label: "Gluten-free by choice" },
    ],
  },
];

export const NO_KNOWN_FOOD_ALLERGIES = "no_known_food_allergies";

const ALL = new Map(RESTRICTION_GROUPS.flatMap((g) => g.items.map((i) => [i.id, { ...i, group: g }] as const)));
export const restrictionInfo = (id: string) => ALL.get(id);
export const isKnownRestriction = (id: string) => ALL.has(id) || id === NO_KNOWN_FOOD_ALLERGIES;

export type RestrictionSource = "member" | "epic" | "record" | "report";
export type RestrictionItem = { id: string; source: RestrictionSource; detail?: string };

export const SOURCE_LABEL: Record<RestrictionSource, string> = {
  member: "Added by member",
  epic: "From Epic MyChart",
  record: "From a health record",
  report: "From an uploaded report",
};
