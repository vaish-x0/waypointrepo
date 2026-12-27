import { test } from "node:test";
import assert from "node:assert/strict";
import { monthlyNeeded, planGoals, portfolioAffordability } from "../finance_engine/engine.ts";
import { asha } from "../datasets/asha.ts";
const zero = { annualReturn: 0, annualInflation: 0 };
const laptop = asha.goals[0];

test("laptop needs 5,000 a month", () => assert.equal(monthlyNeeded(laptop, zero), 5_000_00));
test("10% annual inflation rounds the contribution up", () =>
  assert.equal(monthlyNeeded({ ...laptop, months: 12 }, { ...zero, annualInflation: 0.1 }), 833_334));
test("changed target rounds up", () =>
  assert.equal(monthlyNeeded({ ...laptop, target: 1_10_000_00 }, zero), 555_556));
test("funded goal needs nothing", () => assert.equal(monthlyNeeded({ ...laptop, saved: laptop.target }, zero), 0));
test("returns lower the amount", () => assert.ok(monthlyNeeded(laptop, { ...zero, annualReturn: 0.06 }) < 5_000_00));
test("no surplus is not feasible", () => assert.equal(planGoals(asha.goals, 0, zero)[0].status, "not_feasible"));

test("reject invalid money in goals and surplus", () => {
  for (const value of [NaN, Infinity, -Infinity, -1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => monthlyNeeded({ ...laptop, target: value }, zero), RangeError);
    assert.throws(() => monthlyNeeded({ ...laptop, saved: value }, zero), RangeError);
    assert.throws(() => planGoals(asha.goals, value, zero), RangeError);
  }
});

test("reject invalid months and priorities", () => {
  for (const value of [NaN, Infinity, -Infinity, -1, 0, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => monthlyNeeded({ ...laptop, months: value }, zero), RangeError);
    assert.throws(() => monthlyNeeded({ ...laptop, priority: value }, zero), RangeError);
  }
  assert.throws(() => monthlyNeeded({ ...laptop, months: 1201 }, zero), RangeError);
});

test("reject invalid or unsupported assumptions even for an empty portfolio", () => {
  for (const value of [NaN, Infinity, -Infinity, -1.01, 1.01]) {
    assert.throws(() => monthlyNeeded(laptop, { ...zero, annualReturn: value }), RangeError);
    assert.throws(() => planGoals([], 0, { ...zero, annualInflation: value }), RangeError);
  }
  assert.throws(() => monthlyNeeded(laptop, { ...zero, annualInflation: -1 }), RangeError);
  assert.doesNotThrow(() => monthlyNeeded(laptop, { annualReturn: -1, annualInflation: 1 }));
});

test("reject duplicate IDs and blank IDs", () => {
  assert.throws(() => planGoals([laptop, { ...laptop }], 100, zero), /Duplicate goal ID/);
  assert.throws(() => monthlyNeeded({ ...laptop, id: " " }, zero), RangeError);
});

test("funded goal stays comfortable after an unaffordable goal", () => {
  const goals = [
    { ...laptop, id: "a", target: 10000, saved: 0, months: 1, priority: 1 },
    { ...laptop, id: "b", target: 2000, saved: 2000, months: 1, priority: 2 },
  ];
  const planned = planGoals(goals, 6000, zero);
  assert.equal(planned[0].status, "not_feasible");
  assert.equal(planned[1].monthly, 0);
  assert.equal(planned[1].status, "comfortable");
  assert.deepEqual(portfolioAffordability(goals, 6000, zero),
    { requiredMonthly: 10000, shortfall: 4000, status: "not_feasible" });
});

test("individual status and portfolio status are separate", () => {
  const goals = ["a", "b"].map(id => ({ ...laptop, id, target: 6000, saved: 0, months: 1 }));
  assert.deepEqual(planGoals(goals, 10000, zero).map(g => g.status), ["comfortable", "comfortable"]);
  assert.deepEqual(portfolioAffordability(goals, 10000, zero),
    { requiredMonthly: 12000, shortfall: 2000, status: "not_feasible" });
});

test("equal priorities use ID order without changing the input", () => {
  const goals = ["z", "a", "m"].map(id => ({ ...laptop, id, priority: 1 }));
  assert.deepEqual(planGoals(goals, 10000000, zero).map(g => g.id), ["a", "m", "z"]);
  assert.deepEqual(planGoals([...goals].reverse(), 10000000, zero).map(g => g.id), ["a", "m", "z"]);
  assert.deepEqual(goals.map(g => g.id), ["z", "a", "m"]);
});

test("tiny nonzero returns remain finite near the zero rate limit", () => {
  const goal = { ...laptop, target: 1000, saved: 0, months: 3 };
  for (const annualReturn of [1e-20, -1e-20]) {
    assert.equal(monthlyNeeded(goal, { ...zero, annualReturn }), 334);
  }
});

test("end of month contribution agrees with a monthly balance calculation", () => {
  const goal = { ...laptop, target: 100000, saved: 10000, months: 12 };
  const assumptions = { annualReturn: 0.06, annualInflation: 0.03 };
  const monthly = monthlyNeeded(goal, assumptions);
  const target = goal.target * (1 + assumptions.annualInflation);
  const balance = (payment: number) => {
    let amount = goal.saved;
    for (let i = 0; i < goal.months; i++) amount = amount * (1 + assumptions.annualReturn / 12) + payment;
    return amount;
  };
  assert.ok(balance(monthly) >= target);
  assert.ok(balance(monthly - 1) < target);
});

test("zero rate calculation and portfolio totals respect safe integer limits", () => {
  const goal = { ...laptop, target: Number.MAX_SAFE_INTEGER, saved: 0, months: 2 };
  assert.equal(monthlyNeeded(goal, zero), 4503599627370496);
  assert.throws(() => portfolioAffordability([
    { ...goal, id: "a", months: 1 }, { ...goal, id: "b", months: 1 },
  ], Number.MAX_SAFE_INTEGER, zero), RangeError);
});
test("handle extreme deflation and reject unsafe contributions", () => {
  assert.equal(monthlyNeeded({ ...laptop, target: 1, saved: 0, months: 1200 },
    { ...zero, annualInflation: -1 + Number.EPSILON }), 1);
  assert.throws(() => monthlyNeeded({ ...laptop, target: Number.MAX_SAFE_INTEGER, saved: 0, months: 1 },
    { ...zero, annualInflation: 1 }), RangeError);
});

test("exact decimal regression cases A through E", () => {
  const cases = [
    { target: 200, saved: 0, months: 2, annualReturn: -1e-20, annualInflation: 0, expected: 101 },
    { target: 9007199254740991, saved: 9007199254740990, months: 12, annualReturn: 0, annualInflation: 0.06, expected: 45035996273706 },
    { target: 900, saved: 972, months: 12, annualReturn: 0, annualInflation: 0.08, expected: 0 },
    { target: 201, saved: 0, months: 2, annualReturn: 0.12, annualInflation: 0, expected: 100 },
    { target: 900, saved: 0, months: 12, annualReturn: 0, annualInflation: 0.08, expected: 81 },
  ];
  for (const { target, saved, months, annualReturn, annualInflation, expected } of cases) {
    assert.equal(monthlyNeeded({ ...laptop, target, saved, months }, { annualReturn, annualInflation }), expected);
  }
});

// Independent reference: simulate each month using exact rational balances.
// Compare by raising both nonnegative sides to the twelfth power.
function checkBoundary(
  target: number, saved: number, months: number, annualReturn: number, annualInflation: number,
  growthNum: bigint, growthDen: bigint, inflationNum: bigint, inflationDen: bigint,
) {
  const monthly = monthlyNeeded({ ...laptop, target, saved, months }, { annualReturn, annualInflation });
  function reaches(payment: number) {
    let numerator = BigInt(saved);
    let denominator = 1n;
    for (let month = 0; month < months; month++) {
      denominator *= growthDen;
      numerator = numerator * growthNum + BigInt(payment) * denominator;
    }
    return numerator ** 12n * inflationDen ** BigInt(months)
      >= (BigInt(target) * denominator) ** 12n * inflationNum ** BigInt(months);
  }
  assert.ok(reaches(monthly), "returned payment must fund the goal");
  if (monthly > 0) assert.ok(!reaches(monthly - 1), "one paise less must fail");
}

test("independent balances for positive and negative returns and fractional inflation", () => {
  checkBoundary(100000, 10000, 7, 0.12, 0.08, 101n, 100n, 108n, 100n);
  checkBoundary(100000, 10000, 7, -0.12, -0.1, 99n, 100n, 9n, 10n);
  checkBoundary(201, 0, 2, 0.12, 0, 101n, 100n, 1n, 1n);
  checkBoundary(900, 972, 12, 0, 0.08, 1n, 1n, 108n, 100n);
  checkBoundary(9007199254740991, 9007199254740990, 12, 0, 0.06, 1n, 1n, 106n, 100n);
});

test("tiny rates and scientific notation retain their sign", () => {
  const goal = { ...laptop, target: 200, saved: 0, months: 2 };
  assert.equal(monthlyNeeded(goal, { ...zero, annualReturn: 1e-20 }), 100);
  assert.equal(monthlyNeeded(goal, { ...zero, annualReturn: -1e-20 }), 101);
  assert.equal(monthlyNeeded(goal, { ...zero, annualReturn: Number.MIN_VALUE }), 100);
  assert.equal(monthlyNeeded(goal, { ...zero, annualReturn: -Number.MIN_VALUE }), 101);
  assert.equal(monthlyNeeded({ ...goal, target: 1200, months: 12 }, { ...zero, annualInflation: 1e-20 }), 101);
  assert.equal(monthlyNeeded({ ...goal, target: 1200, months: 12 }, { ...zero, annualInflation: -1e-20 }), 100);
  assert.equal(monthlyNeeded({ ...goal, target: 200, saved: 200 }, { ...zero, annualReturn: -1e-20 }), 1);
});

test("exact funded balances and negative inflation", () => {
  assert.equal(monthlyNeeded({ ...laptop, target: 900, saved: 972, months: 12 },
    { ...zero, annualInflation: 0.08 }), 0);
  assert.equal(monthlyNeeded({ ...laptop, target: 1000, saved: 900, months: 12 },
    { ...zero, annualInflation: -0.1 }), 0);
  assert.equal(monthlyNeeded({ ...laptop, target: 0, saved: 0 }, zero), 0);
});

test("unrepresentable contributions throw a clear range error", () => {
  assert.throws(() => monthlyNeeded({ ...laptop, target: Number.MAX_SAFE_INTEGER, saved: 0, months: 1 },
    { ...zero, annualInflation: 1 }), /Required monthly contribution exceeds the safe integer range/);
});

test("empty portfolio, zero surplus and exact status boundaries", () => {
  assert.deepEqual(portfolioAffordability([], 0, zero), { requiredMonthly: 0, shortfall: 0, status: "comfortable" });
  assert.deepEqual(planGoals([], 0, zero), []);
  const goal = { ...laptop, target: 0, saved: 0, months: 1 };
  assert.equal(planGoals([goal], 0, zero)[0].status, "comfortable");
  for (const [target, status] of [[70, "comfortable"], [71, "tight"], [100, "tight"], [101, "not_feasible"]] as const) {
    assert.equal(planGoals([{ ...goal, target }], 100, zero)[0].status, status);
    assert.equal(portfolioAffordability([{ ...goal, target }], 100, zero).status, status);
  }
});

test("maximum horizon supports positive and negative rates", () => {
  checkBoundary(1000000, 0, 1200, 0.12, 0, 101n, 100n, 1n, 1n);
  checkBoundary(1000000, 0, 1200, -0.12, -0.1, 99n, 100n, 9n, 10n);
});
