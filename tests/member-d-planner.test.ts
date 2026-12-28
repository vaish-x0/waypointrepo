import { test } from "node:test";
import assert from "node:assert/strict";
import { aarav } from "../datasets/aarav.ts";
import { asha } from "../datasets/asha.ts";
import {
  analyzeGoalDna,
  buildGoalDigitalTwin,
  compareEmiVsSave,
  compareMultiAsset,
  planMonthlyLife,
  resurrectGoal,
  runCrisisTriage,
  scoutOpportunities,
  simulateAutopilotRules,
  splitSharedGoal,
  substituteGoal,
  visualiseCurrencyImpact,
} from "../modules/planner/index.ts";

const bike = aarav.goals[0];
const assumptions = { annualReturn: 0.07, annualInflation: 0.05 };

test("40. Opportunity Scout identifies yield upgrades and fee leaks", () => {
  const res = scoutOpportunities({
    goal: bike,
    currentMonthlyContributionPaise: aarav.surplus,
    idleSavingsCashPaise: 40_000_00,
    monthlyLeakPaise: 1_000_00,
    availableSurplusPaise: aarav.surplus,
  });
  assert.ok(res.totalHorizonGainPaise > 0);
  assert.equal(res.opportunities.length, 2);
});

test("41. Monthly Life Planner smooths annual events and allocates surplus", () => {
  const res = planMonthlyLife({
    monthlyIncomePaise: 45_000_00,
    fixedBillsPaise: 15_000_00,
    livingExpensesPaise: 10_000_00,
    emergencyBufferPaise: 3_000_00,
    lifeEvents: [{ id: "diwali", name: "Diwali", annualCostPaise: 24_000_00 }],
    goals: asha.goals,
    assumptions,
  });
  assert.equal(res.monthlyEventsReservePaise, 2_000_00);
  assert.equal(res.goalSurplusPaise, 15_000_00);
  assert.equal(res.allocations.length, 2);
});

test("42. Multi-Asset Comparison returns 4 asset classes ordered with illustrative flags", () => {
  const rows = compareMultiAsset(bike, aarav.surplus, 0.05);
  assert.equal(rows.length, 4);
  assert.equal(rows[0].id, "savings");
  assert.equal(rows[1].id, "debt");
  assert.equal(rows[2].illustrativeOnly, true);
  assert.equal(rows[3].illustrativeOnly, true);
  assert.ok(rows[0].requiredMonthlyPaise > rows[1].requiredMonthlyPaise);
});

test("43. Currency Visualiser shows higher INR cost when INR weakens", () => {
  const pts = visualiseCurrencyImpact({
    foreignAmount: 1000,
    baseInrPerUnit: 84.5,
    savedPaise: 10_000_00,
    months: 12,
    assumptions,
  });
  assert.equal(pts.length, 5);
  const base = pts.find((p) => p.shockPct === 0)!;
  const weak = pts.find((p) => p.shockPct === 15)!;
  assert.ok(weak.inrTargetPaise > base.inrTargetPaise);
  assert.ok(weak.deltaMonthlyPaise > 0);
});

test("44. Goal Digital Twin computes inflated target and tapers equity to 0 at end", () => {
  const twin = buildGoalDigitalTwin({
    goal: bike,
    monthlyContributionPaise: 3_500_00,
    assumptions,
  });
  assert.equal(twin.healthStatus, "on_track");
  assert.ok(twin.inflatedTargetPaise >= 1_32_200_00);
  assert.equal(twin.milestones[twin.milestones.length - 1].equityPct, 0);
});

test("45. Purchase Intelligence proves save-first beats high-interest EMI", () => {
  const cmp = compareEmiVsSave({
    itemPricePaise: 1_20_000_00,
    downPaymentPaise: 40_000_00,
    emiAnnualInterest: 0.15,
    tenureMonths: 18,
    processingFeePaise: 1_500_00,
    saveAnnualReturn: 0.07,
  });
  assert.ok(cmp.totalInterestAndFeesPaise > 0);
  assert.ok(cmp.netSavingsBySavingFirstPaise > 0);
});

test("46. Financial Crisis Room protects emergency fund and requires approval", () => {
  const triage = runCrisisTriage({
    emergencyFundPaise: 60_000_00,
    monthlyEssentialBurnPaise: 20_000_00,
    crisisShockCostPaise: 25_000_00,
    incomeDropMonths: 1,
    monthlySurplusPaise: 5_000_00,
    goals: asha.goals,
    assumptions,
  });
  assert.equal(triage.requiresApproval, true);
  assert.equal(triage.emergencyBufferProtected, false);
  assert.ok(triage.suggestedPauseGoals.length >= 1);
});

test("47. Goal DNA scores traits between 0 and 100", () => {
  const dna = analyzeGoalDna({
    months: 12,
    savedPaise: 40_000_00,
    targetPaise: 1_20_000_00,
    annualInflation: 0.05,
    riskComfort: "medium",
  });
  assert.equal(dna.archetype, "Deadline-Protected Sprinter");
  for (const val of Object.values(dna.traits)) {
    assert.ok(val >= 0 && val <= 100);
  }
});

test("48. Goal Collaboration Network splits remaining target to exact whole paise", () => {
  const split = splitSharedGoal({
    goalName: "Sibling Wedding",
    totalTargetPaise: 1_00_000_00,
    savedPaise: 10_000_00,
    months: 12,
    assumptions,
    contributors: [
      { id: "a", name: "A", weightPct: 1 },
      { id: "b", name: "B", weightPct: 1 },
      { id: "c", name: "C", weightPct: 1 },
    ],
  });
  const sum = split.contributors.reduce((s, c) => s + c.shareTargetPaise, 0);
  assert.equal(sum, 90_000_00);
});

test("49. Autopilot Sandbox triggers step-up & de-risking and requires approval", () => {
  const sim = simulateAutopilotRules({
    goal: bike,
    initialMonthlyPaise: 3_000_00,
    annualStepUpPct: 10,
    deriskLastMonths: 6,
    assumptions,
  });
  assert.equal(sim.requiresApproval, true);
  assert.ok(sim.rulesTriggered.length >= 2);
});

test("50. Goal Resurrection provides 3 concrete recovery options", () => {
  const res = resurrectGoal({
    goal: bike,
    availableSurplusPaise: aarav.surplus,
    assumptions,
  });
  assert.equal(res.options.length, 3);
  assert.ok(res.options[1].months > bike.months);
});

test("51. Goal Substitution frees monthly surplus on downsized alternatives", () => {
  const subs = substituteGoal({
    goal: bike,
    availableSurplusPaise: aarav.surplus,
    assumptions,
  });
  assert.equal(subs.length, 4);
  assert.ok(subs[2].monthlyFreedPaise > 0);
});
