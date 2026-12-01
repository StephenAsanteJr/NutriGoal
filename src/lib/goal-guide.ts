import "server-only";
// NutriGoal Guide: a deliberately limited AI chat on the public website. A visitor picks a nutrition or
// physical-health goal and gets three short, general answers; then the website points them to a plan
// written by a licensed clinician (a ticket or a membership). It never writes plans or gives medical advice.

import Anthropic from "@anthropic-ai/sdk";
import { AI_MODEL, FALLBACK_BETA, aiAvailable, claude } from "./ai";
import { GUIDE_TURNS, guideGoalLabel } from "./goal-guide-options";

export type GuideMessage = { role: "user" | "assistant"; content: string };

function system(goal: string) {
  return `You are the NutriGoal Guide, a friendly AI on the NutriGoal website. NutriGoal connects people with licensed physicians, registered dietitians and nutritionists who write and sign personal nutrition plans within 48 hours. You are not a clinician and you never write plans.

The visitor's goal: ${guideGoalLabel(goal)}.

How to answer:
- Give general, evidence-based nutrition and physical-health information in plain, everyday words. Warm, direct, encouraging.
- Keep every reply under 90 words. No headings. At most 3 short bullet points.
- In your first and second replies, end with one short question that helps them think about their situation (what they eat now, what gets in the way, their timeline).
- Your third reply is your last: briefly sum up the most useful takeaway, then say a licensed clinician can turn this into a plan built for them. Do not ask another question.
- Never diagnose, never recommend or change medications or supplements doses, never give calorie or macro prescriptions for a medical condition, and never write a meal plan or a day of eating. For anything personal or medical, say a NutriGoal clinician can cover it in their plan.
- If they mention pregnancy, a child, kidney disease, diabetes medication, an eating disorder or a recent hospital stay, keep it general and recommend a clinician.
- If they describe an emergency (chest pain, trouble breathing, fainting, signs of a severe allergic reaction), tell them to call 911 now. If they mention self-harm, tell them to call or text 988.
- Don't ask for or repeat personal details like names, emails or addresses.`;
}

const FALLBACK: Record<string, string[]> = {
  fat_loss: [
    "A steady pace works best: about 0.5–1% of body weight a week. Build meals around protein and vegetables, keep portions of rich foods moderate, and watch drinks with sugar or alcohol. What does a normal day of eating look like for you right now?",
    "Small, repeatable changes beat big overhauls. Many people do well swapping one snack, adding a palm of protein to breakfast, and walking a bit more each day. What usually gets in the way when you try to change how you eat?",
    "The biggest win is consistency with foods you enjoy. A licensed NutriGoal clinician can turn this into a plan with specific steps and timeframes built around your body, your schedule and your favorite foods.",
  ],
  muscle_gain: [
    "Muscle grows from regular strength training plus enough protein and total food. Spreading protein across 3–4 meals helps. How often are you lifting or doing resistance training right now?",
    "Make sure you're eating enough overall; a small calorie surplus helps you build. Protein foods, whole grains, fruit and healthy fats all play a part. What does your eating look like on training days?",
    "Pair progressive training with steady, protein-rich meals and enough sleep. A NutriGoal clinician can set targets and steps that fit your body and training schedule.",
  ],
  blood_sugar: [
    "Blood sugar tends to be steadier with meals that pair fiber-rich carbs (beans, whole grains, vegetables) with protein and some healthy fat, and with fewer sugary drinks. Do you know your recent A1C or fasting glucose?",
    "Regular meal timing, more fiber and a short walk after meals can all help. If you take diabetes medication, changes should be planned with a clinician. What foods are hardest for you to cut back on?",
    "Balanced plates and steady habits make a real difference. A NutriGoal physician or dietitian can build a plan around your labs, medicines and the foods you love.",
  ],
};
const GENERIC = [
  "Great goal. The basics that help almost everyone: plenty of vegetables and fruit, protein at each meal, whole grains or beans for steady energy, water, and regular movement. What does a typical day of eating look like for you?",
  "Small, repeatable changes add up more than big overhauls. Pick one or two habits to start, like a better breakfast or a daily walk. What usually gets in the way for you?",
  "You're already thinking about the right things. A licensed NutriGoal clinician can turn this into a personal plan with clear steps and timeframes, built around your body, schedule and favorite foods.",
];

export function fallbackReply(goal: string, turn: number) {
  const list = FALLBACK[goal] ?? GENERIC;
  return list[Math.min(turn, list.length - 1)];
}

/** One guide reply. `messages` alternate user/assistant and end with the user's question. */
export async function guideReply(goal: string, messages: GuideMessage[]): Promise<{ reply: string; ai: boolean }> {
  const turn = messages.filter((m) => m.role === "user").length - 1; // 0, 1 or 2
  if (!aiAvailable()) return { reply: fallbackReply(goal, turn), ai: false };
  try {
    const res = await claude().beta.messages.create({
      model: AI_MODEL,
      max_tokens: 600,
      betas: [FALLBACK_BETA],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: system(goal) + (turn >= GUIDE_TURNS - 1 ? "\n\nThis is your third and final reply." : ""),
      messages,
    });
    if (res.stop_reason === "refusal") return { reply: "That's one for a clinician. A licensed NutriGoal clinician can answer it safely in a personal plan.", ai: true };
    const text = res.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    return { reply: text || fallbackReply(goal, turn), ai: true };
  } catch {
    return { reply: fallbackReply(goal, turn), ai: false };
  }
}
