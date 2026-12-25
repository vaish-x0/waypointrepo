import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createPlanningExecutor } from "../finance_engine/planning-executor.ts";

const root = fileURLToPath(new URL("../frontend/.next/standalone/", import.meta.url));
await access(join(root, "frontend", "server.js"));
await access(join(root, "finance_engine", "planning.worker.mjs"));
await access(join(root, "finance_engine", "engine.ts"));
// Match the standalone server's working directory and default worker discovery.
process.chdir(join(root, "frontend"));
const executor = createPlanningExecutor({ timeoutMs: 10_000, maxConcurrency: 1 });
const result = await executor.generateTwoPlans(
  [{ id: "smoke", name: "Smoke", target: 100, saved: 0, months: 2, priority: 1 }],
  30, { annualReturn: 0, annualInflation: 0 },
);
assert.equal(result.planA.goals[0].requiredMonthly, 50);
assert.equal(result.planA.goals[0].allocatedMonthly, 30);
assert.equal(result.planB.goals[0].shortfall, 20);
assert.equal(executor.activeCount, 0);
console.log("Packaged planning worker smoke test passed");
