import { test } from "node:test";
import assert from "node:assert/strict";
import { monthlyNeeded, planGoals } from "../src/lib/finance/engine.ts";
import { asha } from "../src/lib/seed/asha.ts";
const zero = { annualReturn: 0, annualInflation: 0 };
const laptop = asha.goals[0];

test("laptop needs 5,000 a month", () => assert.equal(monthlyNeeded(laptop, zero), 5_000_00));
test("10% price rise rounds up", () => assert.equal(monthlyNeeded({ ...laptop, target: 1_10_000_00 }, zero), 555_556));
test("funded goal needs nothing", () => assert.equal(monthlyNeeded({ ...laptop, saved: laptop.target }, zero), 0));
test("returns lower the amount", () => assert.ok(monthlyNeeded(laptop, { ...zero, annualReturn: 0.06 }) < 5_000_00));
test("no surplus is not feasible", () => assert.equal(planGoals(asha.goals, 0, zero)[0].status, "not_feasible"));
