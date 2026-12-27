import { test } from "node:test";
import assert from "node:assert/strict";
import { mapAIPlanToGoalRecommendations } from "../backend/planning-bridge.ts";
import { RecommendationCreateInput } from "../backend/contracts/index.ts";
import type { AIPlanningResult } from "../ai_agent/planning-service.ts";

const GOAL_1 = "11111111-1111-4111-8111-111111111111";
const GOAL_2 = "22222222-2222-4222-8222-222222222222";

function makeSampleResult(identical: boolean): AIPlanningResult {
  const goal1A = {
    id: GOAL_1,
    name: "Laptop",
    target: 1_00_000_00,
    saved: 10_000_00,
    months: 18,
    priority: 1,
    inputIndex: 0,
    requiredMonthly: 5_000_00,
    allocatedMonthly: identical ? 4_000_00 : 5_000_00,
    shortfall: identical ? 1_000_00 : 0,
    fundingStatus: identical ? ("partially_funded" as const) : ("funded" as const),
  };
  const goal2A = {
    id: GOAL_2,
    name: "Trip",
    target: 30_000_00,
    saved: 5_000_00,
    months: 10,
    priority: 2,
    inputIndex: 1,
    requiredMonthly: 2_500_00,
    allocatedMonthly: identical ? 2_000_00 : 1_000_00,
    shortfall: identical ? 500_00 : 1_500_00,
    fundingStatus: "partially_funded" as const,
  };
  const goal1B = {
    ...goal1A,
    allocatedMonthly: 4_000_00,
    shortfall: 1_000_00,
    fundingStatus: "partially_funded" as const,
  };
  const goal2B = {
    ...goal2A,
    allocatedMonthly: 2_000_00,
    shortfall: 500_00,
  };

  return {
    source: "fallback",
    fallbackReason: "provider_unavailable",
    asOfDate: "2026-12-27",
    assumptions: { annualReturn: 0.07, annualInflation: 0.05 },
    cashFlow: {
      beforeBuffer: 8_000_00,
      monthlyBufferContribution: 2_000_00,
      surplus: 6_000_00,
      commitmentsTreatment: "separate_from_expenses",
    },
    plans: {
      planA: {
        policy: "priority_first",
        goals: [goal1A, goal2A],
        totals: {
          surplus: 6_000_00,
          availableSurplus: 6_000_00,
          requiredMonthly: 7_500_00,
          allocatedMonthly: 6_000_00,
          shortfall: 1_500_00,
          unallocatedSurplus: 0,
        },
      },
      planB: {
        policy: "balanced_proportional",
        goals: [goal1B, goal2B],
        totals: {
          surplus: 6_000_00,
          availableSurplus: 6_000_00,
          requiredMonthly: 7_500_00,
          allocatedMonthly: 6_000_00,
          shortfall: 1_500_00,
          unallocatedSurplus: 0,
        },
      },
      comparison: [
        {
          goalId: GOAL_1,
          inputIndex: 0,
          planAAllocated: goal1A.allocatedMonthly,
          planBAllocated: goal1B.allocatedMonthly,
          difference: goal1B.allocatedMonthly - goal1A.allocatedMonthly,
          benefitsFrom: identical ? "equal" : "plan_a",
        },
        {
          goalId: GOAL_2,
          inputIndex: 1,
          planAAllocated: goal2A.allocatedMonthly,
          planBAllocated: goal2B.allocatedMonthly,
          difference: goal2B.allocatedMonthly - goal2A.allocatedMonthly,
          benefitsFrom: identical ? "equal" : "plan_b",
        },
      ],
      comparisonSummary: {
        identicalAllocations: identical,
        explanation: identical ? "Identical allocations" : "Allocations differ",
      },
    },
    explanations: {
      planA: {
        summary: "Plan A summary",
        risk: "Modeled risk",
        highlights: [{ id: "a.strategy", text: "Priority first" }],
        goals: [
          { goalId: GOAL_1, explanation: "Goal 1 A", risk: "No shortfall" },
          { goalId: GOAL_2, explanation: "Goal 2 A", risk: "Shortfall" },
        ],
      },
      planB: {
        summary: "Plan B summary",
        risk: "Modeled risk",
        highlights: [{ id: "b.strategy", text: "Balanced" }],
        goals: [
          { goalId: GOAL_1, explanation: "Goal 1 B", risk: "Shortfall" },
          { goalId: GOAL_2, explanation: "Goal 2 B", risk: "Shortfall" },
        ],
      },
      comparison: {
        summary: "Comparison summary",
        highlights: [{ id: "compare.summary", text: "Summary" }],
        goals: [
          { goalId: GOAL_1, explanation: "Plan A allocates more to Goal 1" },
          { goalId: GOAL_2, explanation: "Plan B allocates more to Goal 2" },
        ],
      },
    },
    recommendation: {
      status: "pending",
      approvalRequired: true,
      options: identical ? ["plan_a"] : ["plan_a", "plan_b"],
      preferredPlan: null,
      rationale: "Review before approving.",
    },
  };
}

test("mapAIPlanToGoalRecommendations creates 2 pending options when plans differ", () => {
  const drafts = mapAIPlanToGoalRecommendations(makeSampleResult(false));
  assert.equal(drafts.length, 2);
  for (const draft of drafts) {
    const parsed = RecommendationCreateInput.parse(draft);
    assert.equal(parsed.status, "pending");
    assert.equal(parsed.options.length, 2);
  }
  assert.equal(drafts[0].options[0].monthly, 5_000_00);
  assert.equal(drafts[0].options[1].monthly, 4_000_00);
});

test("mapAIPlanToGoalRecommendations emits only 1 option when allocations match", () => {
  const drafts = mapAIPlanToGoalRecommendations(makeSampleResult(true));
  assert.equal(drafts.length, 2);
  for (const draft of drafts) {
    const parsed = RecommendationCreateInput.parse(draft);
    assert.equal(parsed.status, "pending");
    assert.equal(parsed.options.length, 1);
  }
});
