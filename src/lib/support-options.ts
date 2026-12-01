// Support Pack: ongoing nutrition counseling between goal tickets. Members pick the need it's geared
// to, set an ongoing goal, and send up to 4 short "mini-requests" a month to their nutritionist; a
// physician watches for anything significant or critical. Safe to import from client and server.

export type SupportFocusId = "diabetes" | "renal" | "weight" | "glp1" | "heart" | "digestive" | "pregnancy" | "wellness";

export const SUPPORT_FOCUS: { id: SupportFocusId; label: string; blurb: string; areas: string[]; physicianWatch: string }[] = [
  {
    id: "diabetes",
    label: "Diabetes and prediabetes",
    blurb: "Carb balance, steady blood sugar and A1C goals with foods you already eat.",
    areas: ["diabetes"],
    physicianWatch: "very high or very low blood sugar, and new or changed diabetes medicines",
  },
  {
    id: "renal",
    label: "Kidney health (renal)",
    blurb: "Potassium, phosphorus, sodium, fluid and protein limits, including on dialysis.",
    areas: ["renal"],
    physicianWatch: "swelling, big changes in urine, missed dialysis and new kidney lab results",
  },
  {
    id: "weight",
    label: "Weight loss and management",
    blurb: "Steady loss, keeping it off and habits that fit your week.",
    areas: ["weight"],
    physicianWatch: "very fast weight change, dizziness and fainting",
  },
  {
    id: "glp1",
    label: "GLP-1 medicine support",
    blurb: "Eating through side effects, getting enough protein, and life after the medicine.",
    areas: ["glp1", "weight"],
    physicianWatch: "vomiting that won't stop, dehydration and severe stomach pain",
  },
  {
    id: "heart",
    label: "Heart health and blood pressure",
    blurb: "Cholesterol, sodium and heart-healthy swaps.",
    areas: ["heart"],
    physicianWatch: "chest pain and very high blood pressure readings",
  },
  {
    id: "digestive",
    label: "Digestive health and food allergies",
    blurb: "Celiac, IBS, reflux, intolerances and allergy-safe eating.",
    areas: ["gi", "allergy"],
    physicianWatch: "allergic reactions, blood in stool and ongoing vomiting",
  },
  {
    id: "pregnancy",
    label: "Pregnancy and breastfeeding",
    blurb: "Food safety, healthy weight gain and feeding.",
    areas: ["pregnancy"],
    physicianWatch: "bleeding, severe vomiting and signs of gestational diabetes",
  },
  {
    id: "wellness",
    label: "Healthy eating and performance",
    blurb: "Everyday nutrition, sports fueling and prevention.",
    areas: ["wellness", "sports"],
    physicianWatch: "anything that sounds urgent",
  },
];

export const supportFocus = (id: string | null | undefined) => SUPPORT_FOCUS.find((f) => f.id === id) ?? null;

export type MiniRequestFlag = "routine" | "significant" | "critical";

export const FLAG_LABEL: Record<MiniRequestFlag, string> = {
  routine: "Routine",
  significant: "Physician review",
  critical: "Critical",
};

export const MINI_REQUEST_MIN = 10;
export const MINI_REQUEST_MAX = 600;
