import { test } from "node:test";
import assert from "node:assert/strict";
import { allocateGoals, generateTwoPlans } from "../finance_engine/engine.ts";
import type { GoalInput } from "../finance_engine/engine.ts";
import { createPlanningExecutor, generateTwoPlansAsync } from "../finance_engine/planning-executor.ts";

const zero = { annualReturn: 0, annualInflation: 0 };
function goal(id: string, target: number, priority = 1): GoalInput {
  return { id, name: id, target, saved: 0, months: 1, priority };
}

function checkInvariants(goals: GoalInput[], surplus: number) {
  const result = generateTwoPlans(goals, surplus, zero);
  assert.deepEqual(result.planA, allocateGoals(goals, surplus, zero, "priority_first"));
  for (const plan of [result.planA, result.planB]) {
    let required = 0n, allocated = 0n, shortfall = 0n;
    assert.deepEqual(plan.goals.map(g => g.id), goals.map(g => g.id));
    for (const g of plan.goals) {
      assert.equal(g.id, goals[g.inputIndex].id);
      assert.ok(Number.isSafeInteger(g.allocatedMonthly));
      assert.ok(g.allocatedMonthly >= 0 && g.allocatedMonthly <= g.requiredMonthly);
      assert.equal(g.shortfall, g.requiredMonthly - g.allocatedMonthly);
      assert.equal(g.fundingStatus, g.shortfall === 0 ? "funded" : g.allocatedMonthly > 0 ? "partially_funded" : "unfunded");
      required += BigInt(g.requiredMonthly);
      allocated += BigInt(g.allocatedMonthly);
      shortfall += BigInt(g.shortfall);
    }
    assert.equal(BigInt(plan.totals.requiredMonthly), required);
    assert.equal(BigInt(plan.totals.allocatedMonthly), allocated);
    assert.equal(BigInt(plan.totals.shortfall), shortfall);
    assert.ok(allocated <= BigInt(Math.max(0, surplus)));
    assert.equal(BigInt(plan.totals.unallocatedSurplus), BigInt(Math.max(0, surplus)) - allocated);
  }
  for (const c of result.comparison) {
    assert.equal(c.difference, c.planBAllocated - c.planAAllocated);
    assert.equal(c.benefitsFrom, c.difference > 0 ? "plan_b" : c.difference < 0 ? "plan_a" : "equal");
  }
  return result;
}

test("priority and proportional plans differ and explain per-goal tradeoffs", () => {
  const goals = [goal("a", 100, 1), goal("b", 100, 2), goal("saved", 0, 3)];
  const before = structuredClone(goals);
  const result = checkInvariants(goals, 100);
  assert.equal(result.planA.policy, "priority_first");
  assert.equal(result.planB.policy, "balanced_proportional");
  assert.deepEqual(result.planA.goals.map(g => g.allocatedMonthly), [100, 0, 0]);
  assert.deepEqual(result.planB.goals.map(g => g.allocatedMonthly), [50, 50, 0]);
  assert.deepEqual(result.comparison.map(c => c.benefitsFrom), ["plan_a", "plan_b", "equal"]);
  assert.deepEqual(goals, before);
});

test("largest remainders and priority ties are independent of input ordering", () => {
  const goals = [goal("z", 3), goal("a", 3), goal("m", 3)];
  const allocations = (items: GoalInput[]) => {
    const { planA, planB } = checkInvariants(items, 4);
    return Object.fromEntries(planB.goals.map((g, i) => [g.id, [planA.goals[i].allocatedMonthly, g.allocatedMonthly]]));
  };
  assert.deepEqual(allocations(goals), { z: [0, 1], a: [3, 2], m: [1, 1] });
  assert.deepEqual(allocations([...goals].reverse()), allocations(goals));
});

test("proportional rounding may naturally match priority-first", () => {
  const goals = [goal("a", 1000000, 1), goal("b", 1, 2)];
  const result = checkInvariants(goals, 1);
  assert.deepEqual(result.planA.goals.map(g => g.allocatedMonthly), [1, 0]);
  assert.deepEqual(result.planB.goals.map(g => g.allocatedMonthly), [1, 0]);
  assert.equal(result.comparisonSummary.identicalAllocations, true);
  assert.match(result.comparisonSummary.explanation, /identical/);
  assert.ok(result.comparison.every(row => row.difference === 0 && row.benefitsFrom === "equal"));
  const small = checkInvariants([goal("a", 2, 1), goal("b", 1, 2)], 1);
  assert.deepEqual(small.planB.goals.map(g => g.allocatedMonthly), [1, 0]);
});

test("empty, funded, surplus and deficit cases remain valid", () => {
  for (const surplus of [0, -1, -Number.MAX_SAFE_INTEGER, 100]) {
    const empty = checkInvariants([], surplus);
    assert.equal(empty.comparisonSummary.identicalAllocations, true);
    assert.deepEqual(empty.comparison, []);
    const result = checkInvariants([goal("a", 0), goal("b", 20)], surplus);
      assert.deepEqual(result.planA.goals, result.planB.goals);
  }
  const full = checkInvariants([goal("a", 10), goal("b", 20)], 40);
  assert.equal(full.planB.totals.unallocatedSurplus, 10);
  assert.deepEqual(full.planA.goals, full.planB.goals);
});

test("large safe paise products stay exact and aggregate overflow is rejected", () => {
  const max = Number.MAX_SAFE_INTEGER;
  const result = checkInvariants([goal("a", max - 2), goal("b", 2)], max - 1);
  assert.equal(result.planB.totals.allocatedMonthly, max - 1);
  assert.throws(() => generateTwoPlans([goal("a", max), goal("b", 1)], 1, zero), RangeError);
});

test("validation is inherited for invalid goals, assumptions and surplus", () => {
  for (const surplus of [NaN, Infinity, -Infinity, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => generateTwoPlans([], surplus, zero), RangeError);
  }
  for (const target of [NaN, Infinity, -1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => generateTwoPlans([goal("a", target)], 1, zero), RangeError);
  }
  assert.throws(() => generateTwoPlans([goal("a", 1), goal("a", 2)], 1, zero), /Duplicate/);
  assert.throws(() => generateTwoPlans([], 0, { ...zero, annualInflation: NaN }), RangeError);
});

test("both strategies reuse exact requirements with nonzero assumptions", () => {
  const goals = [{ ...goal("a", 201), months: 2 }, { ...goal("b", 900), months: 12 }];
  const assumptions = { annualReturn: 0.12, annualInflation: 0.08 };
  const result = generateTwoPlans(goals, 100, assumptions);
  assert.deepEqual(result.planA, allocateGoals(goals, 100, assumptions, "priority_first"));
  assert.deepEqual(result.planB.goals.map(g => g.requiredMonthly), result.planA.goals.map(g => g.requiredMonthly));
  assert.equal(result.planB.totals.allocatedMonthly, 100);
});

test("bounded worker and shared async entry point agree with synchronous generation", async () => {
  const goals = [goal("b", 100, 2), goal("a", 100, 1)];
  const direct = generateTwoPlans(goals, 100, zero);
  const executor = createPlanningExecutor({ maxConcurrency: 1 });
  const pending = executor.generateTwoPlans(goals, 100, zero);
  await assert.rejects(executor.generateTwoPlans(goals, 100, zero), { code: "CAPACITY_EXCEEDED" });
  assert.deepEqual(await pending, direct);
  assert.equal(executor.activeCount, 0);
  assert.deepEqual(await generateTwoPlansAsync(goals, 100, zero), direct);
  await assert.rejects(executor.generateTwoPlans(goals, NaN, zero), RangeError);
  assert.equal(executor.activeCount, 0);
});
test("small portfolios achieve the minimum squared proportional rounding error", () => {
  for (let a = 0; a <= 3; a++) for (let b = 0; b <= 3; b++) for (let c = 0; c <= 3; c++) {
    const goals = [goal("a", a, 1), goal("b", b, 2), goal("c", c, 3)];
    for (let surplus = 0; surplus <= a + b + c + 1; surplus++) {
      const result = checkInvariants(goals, surplus);
      const total = BigInt(a + b + c);
      const budget = Math.min(surplus, a + b + c);
      const cost = (values: number[]) => values.reduce((sum, value, index) => {
        const error = BigInt(value) * total - BigInt(budget) * BigInt([a, b, c][index]);
        return sum + error * error;
      }, 0n);
      let minimum: bigint | undefined;
      for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) {
        const z = budget - x - y;
        if (z < 0 || z > c) continue;
        const value = cost([x, y, z]);
        if (minimum === undefined || value < minimum) minimum = value;
      }
      assert.equal(cost(result.planB.goals.map(g => g.allocatedMonthly)), minimum);
      assert.equal(result.comparisonSummary.identicalAllocations, result.comparison.every(row => row.difference === 0));
      const reversed = generateTwoPlans([...goals].reverse(), surplus, zero);
      assert.deepEqual(
        Object.fromEntries(reversed.planB.goals.map(g => [g.id, g.allocatedMonthly])),
        Object.fromEntries(result.planB.goals.map(g => [g.id, g.allocatedMonthly])),
      );
    }
  }
});
