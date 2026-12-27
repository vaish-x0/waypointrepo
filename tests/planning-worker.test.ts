import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { monthlyNeeded, planGoals, portfolioAffordability } from "../finance_engine/engine.ts";
import { createPlanningExecutor, PlanningExecutionError } from "../finance_engine/planning-executor.ts";
import { asha } from "../datasets/asha.ts";

const assumptions = { annualReturn: 0.06, annualInflation: 0.03 };
const fixture = fileURLToPath(new URL("./planning-worker-fixture.mjs", import.meta.url));
const goal = asha.goals[0];

function hasCode(code: PlanningExecutionError["code"]) {
  return (error: unknown) => error instanceof PlanningExecutionError && error.code === code;
}

test("worker results match the exact engine and preserve input order", async () => {
  const executor = createPlanningExecutor();
  const goals = [asha.goals[1], asha.goals[0]];
  const direct = planGoals(goals, asha.surplus, assumptions);
  const planned = await executor.planGoals(goals, asha.surplus, assumptions);
  assert.deepEqual(planned, goals.map(g => direct.find(row => row.id === g.id)));
  assert.deepEqual(planned.map(g => g.id), goals.map(g => g.id));
  assert.equal(await executor.monthlyNeeded(goal, assumptions), monthlyNeeded(goal, assumptions));
  assert.deepEqual(await executor.portfolioAffordability(goals, asha.surplus, assumptions),
    portfolioAffordability(goals, asha.surplus, assumptions));
  assert.equal(executor.activeCount, 0);
});

test("concurrent requests run within the configured capacity", async () => {
  const executor = createPlanningExecutor({ maxConcurrency: 2, workerPath: fixture });
  const first = executor.monthlyNeeded(goal, assumptions);
  const second = executor.monthlyNeeded(goal, assumptions);
  assert.equal(executor.activeCount, 2);
  await assert.rejects(executor.monthlyNeeded(goal, assumptions), hasCode("CAPACITY_EXCEEDED"));
  assert.deepEqual(await Promise.all([first, second]), [123, 123]);
  assert.equal(executor.activeCount, 0);
  assert.equal(await executor.monthlyNeeded(goal, assumptions), 123);
});

test("engine validation errors propagate and release capacity", async () => {
  const executor = createPlanningExecutor({ maxConcurrency: 1 });
  await assert.rejects(executor.monthlyNeeded({ ...goal, months: 0 }, assumptions), RangeError);
  assert.equal(executor.activeCount, 0);
  assert.equal(await executor.monthlyNeeded(goal, assumptions), monthlyNeeded(goal, assumptions));
});

test("worker errors, unexpected exits and invalid replies release capacity", async () => {
  const executor = createPlanningExecutor({ maxConcurrency: 1, workerPath: fixture });
  for (const [mode, code] of [
    ["throw", "WORKER_ERROR"], ["exit", "WORKER_EXIT"], ["exit-zero", "WORKER_EXIT"], ["invalid", "INVALID_RESPONSE"],
  ] as const) {
    await assert.rejects(executor.monthlyNeeded({ ...goal, name: mode }, assumptions), hasCode(code));
    assert.equal(executor.activeCount, 0);
  }
  assert.equal(await executor.monthlyNeeded(goal, assumptions), 123);
});

test("timeout terminates the worker and frees the slot", async () => {
  const executor = createPlanningExecutor({ maxConcurrency: 1, timeoutMs: 300, workerPath: fixture });
  await assert.rejects(executor.monthlyNeeded({ ...goal, name: "hang" }, assumptions), hasCode("TIMEOUT"));
  assert.equal(executor.activeCount, 0);
  // A new request can use the released slot.
  const next = executor.monthlyNeeded({ ...goal, name: "hang" }, assumptions);
  await assert.rejects(next, hasCode("TIMEOUT"));
  assert.equal(executor.activeCount, 0);
});

test("invalid executor configuration is rejected", () => {
  for (const maxConcurrency of [0, -1, 1.5, Infinity, 33]) {
    assert.throws(() => createPlanningExecutor({ maxConcurrency }), RangeError);
  }
  for (const timeoutMs of [0, -1, 1.5, Infinity, 2_147_483_648]) {
    assert.throws(() => createPlanningExecutor({ timeoutMs }), RangeError);
  }
  assert.throws(() => createPlanningExecutor({ workerPath: "relative.mjs" }), RangeError);
});