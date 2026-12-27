import { test } from "node:test";
import assert from "node:assert/strict";
import { monthlySurplus, planGoals } from "../finance_engine/engine.ts";
import type { MonthlySurplusInput } from "../finance_engine/engine.ts";
import type { Profile } from "../backend/contracts/index.ts";
import { asha } from "../datasets/asha.ts";

const amounts = { income: 45_000_00, expenses: 25_000_00, commitments: 5_000_00 };

test("commitments already included in expenses are not subtracted twice", () => {
  assert.equal(monthlySurplus({ ...amounts, commitmentsTreatment: "included_in_expenses" }), 20_000_00);
});

test("separate commitments are subtracted once", () => {
  assert.equal(monthlySurplus({ ...amounts, commitmentsTreatment: "separate_from_expenses" }), 15_000_00);
});

test("existing profile values can be used with an explicit treatment", () => {
  const profile: Profile = {
    ...amounts, age: 30, savings: 100_000_00, buffer: 3_000_00, riskComfort: "medium",
  };
  // Buffer and savings are deliberately not treated as monthly outflows.
  const surplus = monthlySurplus({ ...profile, commitmentsTreatment: "separate_from_expenses" });
  assert.equal(surplus, 15_000_00);
  const assumptions = { annualReturn: 0, annualInflation: 0 };
  assert.deepEqual(planGoals(asha.goals, surplus, assumptions), planGoals(asha.goals, 15_000_00, assumptions));
  // Existing callers can continue passing a surplus directly.
  assert.equal(planGoals(asha.goals, asha.surplus, assumptions).length, asha.goals.length);
});

test("missing and invalid treatment or amounts are rejected", () => {
  const valid: MonthlySurplusInput = { ...amounts, commitmentsTreatment: "included_in_expenses" };
  for (const input of [
    undefined, null, {}, amounts, { ...valid, commitmentsTreatment: undefined },
    { ...valid, commitmentsTreatment: "unknown" }, { ...valid, commitmentsTreatment: false },
  ]) {
    assert.throws(() => monthlySurplus(input as MonthlySurplusInput), RangeError);
  }
  for (const field of ["income", "expenses", "commitments"] as const) {
    for (const value of [undefined, null, "1", NaN, Infinity, -Infinity, -1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
      assert.throws(() => monthlySurplus({ ...valid, [field]: value } as MonthlySurplusInput), RangeError);
    }
  }
  assert.throws(() => monthlySurplus({ ...valid, commitments: valid.expenses + 1 }), /cannot exceed/);
});

test("deficits remain signed and unsafe results are rejected", () => {
  assert.equal(monthlySurplus({ income: 100, expenses: 120, commitments: 30,
    commitmentsTreatment: "separate_from_expenses" }), -50);
  const max = Number.MAX_SAFE_INTEGER;
  assert.equal(monthlySurplus({ income: max, expenses: max, commitments: max,
    commitmentsTreatment: "separate_from_expenses" }), -max);
  assert.throws(() => monthlySurplus({ income: 0, expenses: max, commitments: max,
    commitmentsTreatment: "separate_from_expenses" }), /safe integer range/);
  assert.throws(() => planGoals(asha.goals, -50, { annualReturn: 0, annualInflation: 0 }), RangeError);
});