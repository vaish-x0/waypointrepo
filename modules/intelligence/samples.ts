import { asha } from "../../datasets/asha.ts";
import { aarav } from "../../datasets/aarav.ts";
import type { Assumptions, GoalInput } from "../../finance_engine/engine.ts";
export type IntelligenceSample = {
  name: string; surplus: number; goals: GoalInput[]; assumptions: Assumptions;
};
export const samples: Record<"asha" | "aarav", IntelligenceSample> = {
  asha: { name: asha.name, surplus: asha.surplus, goals: asha.goals,
    assumptions: { annualReturn: 0, annualInflation: 0 } },
  aarav: { ...aarav, assumptions: { annualReturn: 0, annualInflation: 0.05 } },
};
