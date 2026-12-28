import type { ReasoningFact } from "../../ai_agent/planning-provider.ts";

export type AssistantTopic = "requirement" | "gap" | "confidence" | "conflict" | "help";
export function assistantTopic(question: string): AssistantTopic {
  const q = question.toLowerCase();
  if (/risk|safe|confidence/.test(q)) return "confidence";
  if (/conflict|balance|priority/.test(q)) return "conflict";
  if (/gap|short|afford|surplus/.test(q)) return "gap";
  if (/month|need|goal|plan|save|contribution/.test(q)) return "requirement";
  return "help";
}
export const notes: Record<AssistantTopic, ReasoningFact[]> = {
  requirement: [
    { id: "r.target", scope: "plan_a", text: "The required contribution depends on the target, savings, horizon and supplied assumptions." },
    { id: "r.timing", scope: "plan_a", text: "A shorter deadline can leave less time to contribute." },
    { id: "r.gap", scope: "plan_b", text: "Compare the required contribution with the available monthly surplus." },
    { id: "r.risk", scope: "plan_b", text: "Actual returns and prices can differ from the assumptions." },
    { id: "r.compare", scope: "comparison", text: "A goal’s required contribution is distinct from its allocated contribution." },
    { id: "r.options", scope: "comparison", text: "A deadline change can be explored in the Goal Negotiator." },
  ],
  gap: [
    { id: "g.gap", scope: "plan_a", text: "The monthly gap is the portion of the required contribution that is not affordable." },
    { id: "g.cash", scope: "plan_a", text: "A cash-flow deficit provides no available funding for goals." },
    { id: "g.buffer", scope: "plan_b", text: "An extra buffer reduces the surplus available for goals." },
    { id: "g.timing", scope: "plan_b", text: "A longer deadline may change the required contribution." },
    { id: "g.compare", scope: "comparison", text: "Priority-first and proportional allocation can distribute the same budget differently." },
    { id: "g.risk", scope: "comparison", text: "A modeled gap can change when income, costs or assumptions change." },
  ],
  confidence: [
    { id: "c.coverage", scope: "plan_a", text: "The coverage indicator measures available funding against required contributions." },
    { id: "c.margin", scope: "plan_a", text: "The cash-flow margin shows what remains after required contributions." },
    { id: "c.risk", scope: "plan_b", text: "Coverage is a planning indicator and does not predict investment performance." },
    { id: "c.buffer", scope: "plan_b", text: "An additional buffer leaves less cash available to fund goals." },
    { id: "c.compare", scope: "comparison", text: "Both allocation approaches use the same available budget." },
    { id: "c.uncertain", scope: "comparison", text: "Actual future cash flow and prices may differ from the model." },
  ],
  conflict: [
    { id: "f.priority", scope: "plan_a", text: "Priority-first funds earlier priorities before later priorities." },
    { id: "f.tie", scope: "plan_a", text: "Equal priorities are resolved using a stable goal identifier." },
    { id: "f.balance", scope: "plan_b", text: "Balanced allocation shares available funds in proportion to requirements." },
    { id: "f.rounding", scope: "plan_b", text: "Whole-paise rounding can make the two allocations identical." },
    { id: "f.compare", scope: "comparison", text: "Review which goals receive more under each allocation." },
    { id: "f.choice", scope: "comparison", text: "The preferred trade-off depends on the user’s priorities." },
  ],
  help: [],
};
export function defaultNotes(topic: AssistantTopic): string[] {
  return notes[topic].filter((_, i) => i % 2 === 0).map(f => f.text);
}
