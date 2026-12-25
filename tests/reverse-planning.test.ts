import { test } from "node:test";
import assert from "node:assert/strict";
import { reversePlanGoal } from "../finance_engine/engine.ts";
import type { Assumptions, GoalInput } from "../finance_engine/engine.ts";
import { createPlanningExecutor } from "../finance_engine/planning-executor.ts";

const zero = { annualReturn: 0, annualInflation: 0 };
const goal: GoalInput = { id: "home", name: "Home", target: 1200, saved: 0, months: 12, priority: 1 };

test("already funded goals require no new contribution even with a deficit", () => {
  const result = reversePlanGoal({ ...goal, saved: 1200 }, -50, zero);
  assert.equal(result.status, "already_funded");
  assert.equal(result.requiredMonthly, 0);
  assert.equal(result.affordableMonthly, 0);
  assert.equal(result.monthlyGap, 0);
  assert.equal(result.surplus, -50);
  // Savings can reach the target through the supplied return as well.
  assert.equal(reversePlanGoal({ ...goal, target: 101, saved: 100, months: 2 }, 0,
    { annualReturn: 0.12, annualInflation: 0 }).status, "already_funded");
});

test("achievable goals distinguish required and affordable contributions", () => {
  const result = reversePlanGoal(goal, 250, zero);
  assert.deepEqual(result, {
    goal, assumptions: zero, surplus: 250, availableSurplus: 250,
    requiredMonthly: 100, affordableMonthly: 100, monthlyGap: 0, status: "achievable_within_horizon",
  });
  assert.equal(reversePlanGoal(goal, 100, zero).status, "achievable_within_horizon");
});

test("partial affordability reports the contribution gap", () => {
  const result = reversePlanGoal(goal, 35, zero);
  assert.equal(result.status, "partially_affordable");
  assert.equal(result.requiredMonthly, 100);
  assert.equal(result.affordableMonthly, 35);
  assert.equal(result.monthlyGap, 65);
});

test("zero and negative surplus are currently unaffordable", () => {
  for (const surplus of [0, -1, -Number.MAX_SAFE_INTEGER]) {
    const result = reversePlanGoal(goal, surplus, zero);
    assert.equal(result.status, "currently_unaffordable");
    assert.equal(result.availableSurplus, 0);
    assert.equal(result.affordableMonthly, 0);
    assert.equal(result.requiredMonthly, 100);
    assert.equal(result.monthlyGap, 100);
  }
});

test("zero, negative and inflation assumptions use exact engine calculations", () => {
  assert.equal(reversePlanGoal({ ...goal, target: 1000, saved: 200, months: 4 }, 500, zero).requiredMonthly, 200);
  // Two end-of-month payments grow by a factor of 1.99 at -1% monthly.
  assert.equal(reversePlanGoal({ ...goal, target: 201, months: 2 }, 200,
    { annualReturn: -0.12, annualInflation: 0 }).requiredMonthly, 102);
  assert.equal(reversePlanGoal({ ...goal, target: 900 }, 100,
    { annualReturn: 0, annualInflation: 0.08 }).requiredMonthly, 81);
  assert.equal(reversePlanGoal({ ...goal, target: 1000, saved: 900 }, 0,
    { annualReturn: 0, annualInflation: -0.1 }).status, "already_funded");
});

test("missing, invalid and unsafe inputs are rejected", () => {
  for (const surplus of [NaN, Infinity, -Infinity, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => reversePlanGoal(goal, surplus, zero), RangeError);
  }
  for (const invalid of [
    { ...goal, months: 0 }, { ...goal, months: undefined }, { ...goal, target: -1 },
    { ...goal, saved: 0.5 }, { ...goal, target: Number.MAX_SAFE_INTEGER + 1 },
  ]) {
    assert.throws(() => reversePlanGoal(invalid as GoalInput, 100, zero), RangeError);
  }
  assert.throws(() => reversePlanGoal(goal, 100, undefined as unknown as Assumptions), RangeError);
  assert.throws(() => reversePlanGoal(goal, 100, { ...zero, annualReturn: NaN }), RangeError);
  assert.throws(() => reversePlanGoal(goal, 100, { ...zero, annualInflation: -1 }), RangeError);
  assert.throws(() => reversePlanGoal({ ...goal, target: Number.MAX_SAFE_INTEGER, months: 1 }, 0,
    { ...zero, annualInflation: 1 }), /safe integer range/);
});

test("worker returns the same structured reverse plan and propagates errors", async () => {
  const executor = createPlanningExecutor();
  const assumptions = { annualReturn: 0.06, annualInflation: 0.03 };
  assert.deepEqual(await executor.reversePlanGoal(goal, 40, assumptions), reversePlanGoal(goal, 40, assumptions));
  await assert.rejects(executor.reversePlanGoal(goal, NaN, assumptions), RangeError);
  assert.equal(executor.activeCount, 0);
});