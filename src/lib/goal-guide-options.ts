// The website's limited AI goal guide: which goals it covers and how many questions it answers.
// Safe for client and server.
import { GOAL_TYPES } from "./domain";

export const GUIDE_TURNS = 3; // three questions, three answers, then a plan from a clinician

export const GUIDE_GOALS = [
  ...GOAL_TYPES.map((g) => ({ id: g.id as string, label: g.label })),
  { id: "energy", label: "More energy and focus" },
  { id: "gut_health", label: "Better digestion and gut health" },
  { id: "performance", label: "Fitness and sports performance" },
  { id: "general", label: "Overall physical health" },
];

export const guideGoalLabel = (id: string) => GUIDE_GOALS.find((g) => g.id === id)?.label ?? "Overall physical health";
