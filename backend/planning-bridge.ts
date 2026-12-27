import {
  createAIPlanningService,
  createPlanningIdentityBoundary,
  validatePlanningResultReceipt,
} from "../ai_agent/planning-service.ts";
import type {
  AIPlanningResult,
  PlanningIdentityBoundary,
} from "../ai_agent/planning-service.ts";
import { createSupabasePlanningVerifier } from "./auth/auth-service.ts";
import type { RecommendationCreateInput } from "./contracts/index.ts";

// ---------------------------------------------------------------------------
// Process-singleton identity boundary & AI planning service.
// Uses globalThis so Next.js dev HMR / multiple route bundles reuse the single
// pinned boundary required by Member B's `createPlanningIdentityBoundary`.
// ---------------------------------------------------------------------------
type GlobalPlanningState = {
  boundary: PlanningIdentityBoundary;
  service: ReturnType<typeof createAIPlanningService>;
};

const GLOBAL_KEY = "__waypoint_planning_bridge__" as const;

export function getPlanningBridge(): GlobalPlanningState {
  const g = globalThis as unknown as Record<string, GlobalPlanningState | undefined>;
  if (!g[GLOBAL_KEY]) {
    const verifier = createSupabasePlanningVerifier();
    const boundary = createPlanningIdentityBoundary(verifier);
    const service = createAIPlanningService({ identityBoundary: boundary });
    g[GLOBAL_KEY] = { boundary, service };
  }
  return g[GLOBAL_KEY]!;
}

export { validatePlanningResultReceipt };

// ---------------------------------------------------------------------------
// DEC-OPEN-01 Resolution: Portfolio AIPlanningResult -> Per-Goal Recommendations
// Converts Member B's multi-goal Two-Plan output into Member A/D's persisted
// per-goal `RecommendationCreateInput` schema.
//   - Always starts with status: "pending" (explicit approval required).
//   - Emits 1 option when Plan A and Plan B allocate identically to a goal,
//     or 2 options when they differ (never forces a duplicate second option).
// ---------------------------------------------------------------------------
export function mapAIPlanToGoalRecommendations(result: AIPlanningResult): RecommendationCreateInput[] {
  const { planA, planB, comparison } = result.plans;
  const cmpByGoal = new Map(comparison.map((row) => [row.goalId, row]));
  const expAByGoal = new Map(result.explanations.planA.goals.map((row) => [row.goalId, row]));
  const expBByGoal = new Map(result.explanations.planB.goals.map((row) => [row.goalId, row]));
  const expCmpByGoal = new Map(result.explanations.comparison.goals.map((row) => [row.goalId, row]));

  const ratePct = (result.assumptions.annualReturn * 100).toFixed(1);
  const infPct = (result.assumptions.annualInflation * 100).toFixed(1);
  const baseAssumptions = [
    `Nominal annual return: ${ratePct}% (monthly compounding)`,
    `Effective annual goal inflation: ${infPct}%`,
    `Commitments treatment: ${result.cashFlow.commitmentsTreatment.replaceAll("_", " ")}`,
    result.source === "ai"
      ? "Highlights selected by grounded AI from engine facts"
      : "Generated via deterministic fallback (no fabricated figures)",
  ];

  return planA.goals.map((goalA, idx) => {
    const goalB = planB.goals[idx];
    const cmp = cmpByGoal.get(goalA.id);
    const expA = expAByGoal.get(goalA.id);
    const expB = expBByGoal.get(goalA.id);
    const expCmp = expCmpByGoal.get(goalA.id);

    const options: RecommendationCreateInput["options"] = [
      {
        label: "Plan A — Priority-First",
        monthly: goalA.allocatedMonthly,
        months: goalA.months,
        why: expA?.explanation ?? "Allocates available surplus strictly in priority order.",
        risks: [expA?.risk ?? result.explanations.planA.risk],
        assumptions: baseAssumptions,
      },
    ];

    if (goalB && cmp && cmp.difference !== 0) {
      options.push({
        label: "Plan B — Balanced Proportional",
        monthly: goalB.allocatedMonthly,
        months: goalB.months,
        why: expB?.explanation ?? "Shares available surplus proportionally across active goals.",
        risks: [expB?.risk ?? result.explanations.planB.risk],
        assumptions: baseAssumptions,
      });
    }

    const whatHappened =
      options.length === 2
        ? `Two allocation plans computed for "${goalA.name}"`
        : `Updated allocation plan computed for "${goalA.name}"`;

    const whyItMatters =
      options.length === 2
        ? (expCmp?.explanation ?? result.explanations.comparison.summary)
        : (expA?.explanation ?? "Both priority-first and proportional strategies give the same monthly amount.");

    return {
      goalId: goalA.id,
      whatHappened,
      whyItMatters,
      options,
      status: "pending",
    };
  });
}
