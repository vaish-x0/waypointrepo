import { test } from "node:test";
import assert from "node:assert/strict";
import { allocateGoals, monthlyNeeded } from "../finance_engine/engine.ts";
import type { AllocationPolicy, GoalInput } from "../finance_engine/engine.ts";
import { createPlanningExecutor } from "../finance_engine/planning-executor.ts";

const zero = { annualReturn: 0, annualInflation: 0 };
const policy = "priority_first" as const;
function goal(id: string, target: number, priority: number, saved = 0, months = 1): GoalInput {
  return { id, name: id, target, saved, months, priority };
}

test("priority first allocates fully, partially and then zero in input order", () => {
  const goals = [goal("c", 50, 3), goal("b", 80, 2), goal("a", 100, 1), goal("saved", 40, 4, 40)];
  const original = structuredClone(goals);
  const result = allocateGoals(goals, 140, zero, policy);
  assert.equal(result.policy, policy);
  assert.deepEqual(result.goals.map(g => [g.id, g.inputIndex, g.requiredMonthly, g.allocatedMonthly, g.shortfall, g.fundingStatus]), [
    ["c", 0, 50, 0, 50, "unfunded"],
    ["b", 1, 80, 40, 40, "partially_funded"],
    ["a", 2, 100, 100, 0, "funded"],
    ["saved", 3, 0, 0, 0, "funded"],
  ]);
  assert.deepEqual(result.totals, {
    surplus: 140, availableSurplus: 140, requiredMonthly: 230,
    allocatedMonthly: 140, shortfall: 90, unallocatedSurplus: 0,
  });
  assert.deepEqual(goals, original);
});

test("equal priorities use ID order regardless of input order", () => {
  const goals = [goal("z", 80, 1), goal("a", 80, 1), goal("m", 80, 2)];
  const allocation = (items: GoalInput[]) => Object.fromEntries(
    allocateGoals(items, 100, zero, policy).goals.map(g => [g.id, g.allocatedMonthly]),
  );
  assert.deepEqual(allocation(goals), { z: 20, a: 80, m: 0 });
  assert.deepEqual(allocation([...goals].reverse()), allocation(goals));
});

test("full funding leaves only the unused positive surplus", () => {
  const result = allocateGoals([goal("a", 10, 1), goal("b", 20, 2)], 45, zero, policy);
  assert.equal(result.totals.allocatedMonthly, 30);
  assert.equal(result.totals.shortfall, 0);
  assert.equal(result.totals.unallocatedSurplus, 15);
  assert.ok(result.goals.every(g => g.fundingStatus === "funded"));
  assert.deepEqual(allocateGoals([], 45, zero, policy).totals, {
    surplus: 45, availableSurplus: 45, requiredMonthly: 0,
    allocatedMonthly: 0, shortfall: 0, unallocatedSurplus: 45,
  });
});

test("zero and negative surplus never allocate and funded goals remain funded", () => {
  for (const surplus of [0, -1, -Number.MAX_SAFE_INTEGER]) {
    const result = allocateGoals([goal("a", 10, 1), goal("b", 5, 2, 5)], surplus, zero, policy);
    assert.deepEqual(result.goals.map(g => [g.allocatedMonthly, g.shortfall, g.fundingStatus]),
      [[0, 10, "unfunded"], [0, 0, "funded"]]);
    assert.equal(result.totals.surplus, surplus);
    assert.equal(result.totals.availableSurplus, 0);
    assert.equal(result.totals.allocatedMonthly, 0);
    assert.equal(result.totals.shortfall, 10);
    assert.equal(result.totals.unallocatedSurplus, 0);
  }
});

test("requirements use the existing exact calculation", () => {
  const goals = [goal("a", 201, 1, 0, 2), goal("b", 900, 2, 0, 12)];
  const assumptions = { annualReturn: 0.12, annualInflation: 0.08 };
  const result = allocateGoals(goals, 1000, assumptions, policy);
  for (const g of result.goals) {
    assert.equal(g.requiredMonthly, monthlyNeeded(g, assumptions));
    assert.ok(g.allocatedMonthly <= g.requiredMonthly);
    assert.equal(g.shortfall, g.requiredMonthly - g.allocatedMonthly);
  }
  assert.equal(result.totals.requiredMonthly, result.goals.reduce((sum, g) => sum + g.requiredMonthly, 0));
  assert.equal(result.totals.allocatedMonthly, result.goals.reduce((sum, g) => sum + g.allocatedMonthly, 0));
});

test("policy, surplus, goals and assumptions are validated", () => {
  for (const invalid of [undefined, null, "other", ""]) {
    assert.throws(() => allocateGoals([], 0, zero, invalid as AllocationPolicy), /policy/);
  }
  for (const surplus of [NaN, Infinity, -Infinity, 0.5, Number.MAX_SAFE_INTEGER + 1, -Number.MAX_SAFE_INTEGER - 1]) {
    assert.throws(() => allocateGoals([], surplus, zero, policy), RangeError);
  }
  for (const target of [NaN, Infinity, -1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => allocateGoals([goal("a", target, 1)], 10, zero, policy), RangeError);
  }
  assert.throws(() => allocateGoals([goal("a", 1, 1, -1)], 10, zero, policy), RangeError);
  assert.throws(() => allocateGoals([goal("a", 1, 0)], 10, zero, policy), RangeError);
  assert.throws(() => allocateGoals([goal("a", 1, 1), goal("a", 2, 2)], 10, zero, policy), /Duplicate/);
  assert.throws(() => allocateGoals([], 0, { ...zero, annualReturn: NaN }, policy), RangeError);
});

test("safe integer limits and portfolio overflow", () => {
  const max = Number.MAX_SAFE_INTEGER;
  const result = allocateGoals([goal("a", max, 1)], max, zero, policy);
  assert.equal(result.totals.requiredMonthly, max);
  assert.equal(result.totals.allocatedMonthly, max);
  assert.equal(result.totals.shortfall, 0);
  assert.throws(() => allocateGoals([goal("a", max, 1), goal("b", 1, 2)], max, zero, policy),
    /Total required monthly contribution exceeds the safe integer range/);
});

test("worker allocation matches the synchronous result", async () => {
  const executor = createPlanningExecutor();
  const goals = [goal("b", 80, 2), goal("a", 100, 1), goal("c", 0, 3)];
  assert.deepEqual(await executor.allocateGoals(goals, 130, zero, policy), allocateGoals(goals, 130, zero, policy));
  assert.equal(executor.activeCount, 0);
});