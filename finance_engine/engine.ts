// Money inputs and returned contributions are whole paise. All functions are pure.
export type GoalInput = { id: string; name: string; target: number; saved: number; months: number; priority: number };
export type Assumptions = { annualReturn: number; annualInflation: number };
export type Status = "comfortable" | "tight" | "not_feasible";

// Supported input limits, not market estimates. Review these limits before expanding the model.
const MAX_MONTHS = 1200;
const MAX_ANNUAL_RATE = 1;
const MAX_MONEY = BigInt(Number.MAX_SAFE_INTEGER);

function requireMoney(value: number, name: string) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a nonnegative safe integer in paise`);
  }
}

function validateGoal(g: GoalInput) {
  if (!g || typeof g.id !== "string" || !g.id.trim() || typeof g.name !== "string" || !g.name.trim()) {
    throw new RangeError("Goal must have a nonempty ID and name");
  }
  requireMoney(g.target, "target");
  requireMoney(g.saved, "saved");
  if (!Number.isSafeInteger(g.months) || g.months < 1 || g.months > MAX_MONTHS) {
    throw new RangeError(`months must be an integer from 1 to ${MAX_MONTHS}`);
  }
  if (!Number.isSafeInteger(g.priority) || g.priority < 1) {
    throw new RangeError("priority must be a positive safe integer");
  }
}

function validateAssumptions(a: Assumptions) {
  // Return is nominal annual, compounded monthly. Inflation is effective annual.
  if (!a || !Number.isFinite(a.annualReturn) || a.annualReturn < -1 || a.annualReturn > MAX_ANNUAL_RATE) {
    throw new RangeError("annualReturn must be finite and between -1 and 1");
  }
  if (!Number.isFinite(a.annualInflation) || a.annualInflation <= -1 || a.annualInflation > MAX_ANNUAL_RATE) {
    throw new RangeError("annualInflation must be finite, greater than -1 and at most 1");
  }
}

type Rational = { num: bigint; den: bigint };

function gcd(a: bigint, b: bigint): bigint {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

function rational(num: bigint, den: bigint): Rational {
  const divisor = gcd(num, den);
  return { num: num / divisor, den: den / divisor };
}

// Interpret the shortest round-trip decimal string of a finite JS number as
// exact. Parse before dividing by 12 so even subnormal rates remain nonzero.
function decimalRate(value: number): Rational {
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(value.toString());
  if (!match) throw new RangeError("Invalid decimal rate");
  const fraction = match[3] ?? "";
  const exponent = Number(match[4] ?? "0") - fraction.length;
  let num = BigInt(match[2] + fraction);
  if (match[1] === "-") num = -num;
  return exponent >= 0
    ? rational(num * 10n ** BigInt(exponent), 1n)
    : rational(num, 10n ** BigInt(-exponent));
}

// Both arguments are nonnegative and the denominator is positive.
function ceilDiv(num: bigint, den: bigint): bigint {
  return (num + den - 1n) / den;
}

// Exact ceiling of an integer root. Newton iteration starts above the root.
function ceilRoot(value: bigint, degree: bigint): bigint {
  if (value <= 1n || degree === 1n) return value;
  const bits = value.toString(2).length;
  let x = 1n << BigInt(Math.ceil(bits / Number(degree)));
  while (true) {
    const next = ((degree - 1n) * x + value / x ** (degree - 1n)) / degree;
    if (next >= x) break;
    x = next;
  }
  return x ** degree === value ? x : x + 1n;
}

export function monthlyNeeded(g: GoalInput, a: Assumptions) {
  validateGoal(g);
  validateAssumptions(a);
  if (g.target === 0) return 0;

  const annual = decimalRate(a.annualReturn);
  const inflation = decimalRate(a.annualInflation);
  // Monthly growth a/b = 1 + nominal annual return / 12.
  const growth = rational(12n * annual.den + annual.num, 12n * annual.den);
  const inflator = rational(inflation.den + inflation.num, inflation.den);
  const n = BigInt(g.months);
  const H = growth.num ** n;
  const D = growth.den ** n;
  // K is the geometric sum numerator. The balance after n end of month
  // payments is (saved * H + monthly * growth.den * K) / D.
  const K = growth.num === growth.den
    ? n * growth.den ** (n - 1n)
    : (H - D) / (growth.num - growth.den);
  const paymentWeight = growth.den * K;
  const savedBalance = BigInt(g.saved) * H;

  // Target is in today's paise and grows by (1 + inflation)^(n/12).
  // Reduce n/12 to e/h. Since balances and factors are nonnegative,
  // raising both sides to h preserves order. The ceiling of the resulting
  // scaled target gives the minimum integer numerator needed for funding.
  const common = gcd(n, 12n);
  const e = n / common;
  const h = 12n / common;
  const scaledTarget = BigInt(g.target) * D;
  let requiredBalance: bigint;
  if (inflator.num === inflator.den) {
    requiredBalance = scaledTarget;
  } else if (h === 1n) {
    requiredBalance = ceilDiv(scaledTarget * inflator.num ** e, inflator.den ** e);
  } else {
    const powered = ceilDiv(scaledTarget ** h * inflator.num ** e, inflator.den ** e);
    requiredBalance = ceilRoot(powered, h);
  }
  if (savedBalance >= requiredBalance) return 0;
  const monthly = ceilDiv(requiredBalance - savedBalance, paymentWeight);
  if (monthly > MAX_MONEY) {
    throw new RangeError("Required monthly contribution exceeds the safe integer range");
  }
  return Number(monthly);
}

function statusFor(required: number, surplus: number): Status {
  // Preserve the existing 70% comfort threshold as a product heuristic.
  if (required === 0) return "comfortable";
  if (surplus === 0) return "not_feasible";
  return BigInt(required) * 10n <= BigInt(surplus) * 7n
    ? "comfortable" : required <= surplus ? "tight" : "not_feasible";
}

function calculateGoals(goals: GoalInput[], surplus: number, a: Assumptions) {
  requireMoney(surplus, "surplus");
  validateAssumptions(a);
  if (!Array.isArray(goals)) throw new RangeError("goals must be an array");
  const ids = new Set<string>();
  for (const g of goals) {
    validateGoal(g);
    if (ids.has(g.id)) throw new RangeError("Duplicate goal ID");
    ids.add(g.id);
  }
  // Compare IDs by code units for consistent ordering across locales.
  return [...goals]
    .sort((x, y) => x.priority - y.priority || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0))
    .map((g) => {
      const monthly = monthlyNeeded(g, a);
      return { ...g, monthly, status: statusFor(monthly, surplus) };
    });
}

// Status describes each goal against the available surplus in isolation.
// No allocation is made here. Use portfolioAffordability for combined demand.
export function planGoals(goals: GoalInput[], surplus: number, a: Assumptions) {
  return calculateGoals(goals, surplus, a);
}

export function portfolioAffordability(goals: GoalInput[], surplus: number, a: Assumptions) {
  const planned = calculateGoals(goals, surplus, a);
  let requiredMonthly = 0;
  for (const goal of planned) {
    requiredMonthly += goal.monthly;
    requireMoney(requiredMonthly, "total monthly contribution");
  }
  return {
    requiredMonthly,
    shortfall: Math.max(0, requiredMonthly - surplus),
    status: statusFor(requiredMonthly, surplus),
  };
}

// Monthly amounts in paise. The caller must specify whether commitments
// are a component of expenses or a separate outflow.
export type CommitmentsTreatment = "included_in_expenses" | "separate_from_expenses";
export type MonthlySurplusInput = {
  income: number;
  expenses: number;
  commitments: number;
  commitmentsTreatment: CommitmentsTreatment;
};

// Signed monthly cash flow before any buffer contribution. A negative result
// is a deficit. Buffer and savings semantics remain a separate product decision.
export function monthlySurplus(input: MonthlySurplusInput): number {
  if (!input || typeof input !== "object") throw new RangeError("Monthly surplus input is required");
  requireMoney(input.income, "income");
  requireMoney(input.expenses, "expenses");
  requireMoney(input.commitments, "commitments");
  if (input.commitmentsTreatment !== "included_in_expenses"
    && input.commitmentsTreatment !== "separate_from_expenses") {
    throw new RangeError("commitmentsTreatment must specify whether commitments are included in expenses or separate");
  }
  if (input.commitmentsTreatment === "included_in_expenses" && input.commitments > input.expenses) {
    throw new RangeError("Included commitments cannot exceed monthly expenses");
  }
  // Use integers for the subtraction even when combined outflows exceed
  // the safe-number range. Only return a signed safe-integer result.
  const surplus = BigInt(input.income) - BigInt(input.expenses)
    - (input.commitmentsTreatment === "separate_from_expenses" ? BigInt(input.commitments) : 0n);
  if (surplus < -MAX_MONEY || surplus > MAX_MONEY) {
    throw new RangeError("Monthly surplus exceeds the safe integer range");
  }
  return Number(surplus);
}

// Allocation is a planning calculation only. It does not change approved plans.
export type AllocationPolicy = "priority_first";
// Status describes funding for this month. A goal needing zero is funded.
export type GoalFundingStatus = "funded" | "partially_funded" | "unfunded";
export type GoalFunding = {
  requiredMonthly: number;
  allocatedMonthly: number;
  shortfall: number;
  fundingStatus: GoalFundingStatus;
};
export type GoalAllocation = GoalInput & GoalFunding & { inputIndex: number };

// Allocate in priority order, breaking ties by ID. Return goals in input order.
// A signed surplus is accepted, but a deficit provides no funds for goals.
export function allocateGoals(
  goals: GoalInput[], surplus: number, a: Assumptions, policy: AllocationPolicy,
) {
  if (policy !== "priority_first") throw new RangeError("An explicit supported allocation policy is required");
  if (!Number.isSafeInteger(surplus)) {
    throw new RangeError("surplus must be a signed safe integer in paise");
  }
  const availableSurplus = Math.max(0, surplus);
  // This also validates goals, assumptions and duplicate IDs.
  const planned = planGoals(goals, availableSurplus, a);
  let remaining = availableSurplus;
  let requiredTotal = 0n;
  const fundingById = new Map<string, GoalFunding>();
  for (const goal of planned) {
    requiredTotal += BigInt(goal.monthly);
    if (requiredTotal > MAX_MONEY) throw new RangeError("Total required monthly contribution exceeds the safe integer range");
    const allocatedMonthly = Math.min(remaining, goal.monthly);
    const shortfall = goal.monthly - allocatedMonthly;
    const fundingStatus: GoalFundingStatus = shortfall === 0 ? "funded"
      : allocatedMonthly > 0 ? "partially_funded" : "unfunded";
    fundingById.set(goal.id, { requiredMonthly: goal.monthly, allocatedMonthly, shortfall, fundingStatus });
    remaining -= allocatedMonthly;
  }
  const allocatedMonthly = availableSurplus - remaining;
  const requiredMonthly = Number(requiredTotal);
  return {
    policy,
    goals: goals.map((goal, inputIndex): GoalAllocation => ({
      ...goal, inputIndex, ...fundingById.get(goal.id)!,
    })),
    totals: {
      surplus,
      availableSurplus,
      requiredMonthly,
      allocatedMonthly,
      shortfall: requiredMonthly - allocatedMonthly,
      unallocatedSurplus: remaining,
    },
  };
}

// Reverse planning uses the supplied month horizon and assumptions. Status
// describes the modeled outcome, not a guarantee of future investment returns.
export type ReverseGoalStatus =
  | "already_funded"
  | "achievable_within_horizon"
  | "partially_affordable"
  | "currently_unaffordable";

export function reversePlanGoal(goal: GoalInput, surplus: number, assumptions: Assumptions) {
  if (!Number.isSafeInteger(surplus)) {
    throw new RangeError("surplus must be a signed safe integer in paise");
  }
  // The existing engine validates the goal and assumptions and computes the
  // minimum whole-paise contribution under the supplied assumptions.
  const requiredMonthly = monthlyNeeded(goal, assumptions);
  const availableSurplus = Math.max(0, surplus);
  const affordableMonthly = Math.min(requiredMonthly, availableSurplus);
  const monthlyGap = requiredMonthly - affordableMonthly;
  const status: ReverseGoalStatus = requiredMonthly === 0 ? "already_funded"
    : monthlyGap === 0 ? "achievable_within_horizon"
    : affordableMonthly > 0 ? "partially_affordable" : "currently_unaffordable";
  return {
    goal: { id: goal.id, name: goal.name, target: goal.target, saved: goal.saved,
      months: goal.months, priority: goal.priority },
    assumptions: { annualReturn: assumptions.annualReturn, annualInflation: assumptions.annualInflation },
    surplus,
    availableSurplus,
    requiredMonthly,
    affordableMonthly,
    monthlyGap,
    status,
  };
}

/**
 * Compare priority-first with proportional funding of each goal's required
 * monthly contribution. Round quotas by largest remainder, breaking ties by
 * ID. Both strategies may produce the same allocation. Neither executes payments.
 */
export function generateTwoPlans(goals: GoalInput[], surplus: number, assumptions: Assumptions) {
  const planA = allocateGoals(goals, surplus, assumptions, "priority_first");
  const total = BigInt(planA.totals.requiredMonthly);
  const budget = BigInt(planA.totals.allocatedMonthly);
  const rows = planA.goals.map(goal => {
    const required = BigInt(goal.requiredMonthly);
    const numerator = budget * required;
    return { goal, required, amount: total === 0n ? 0n : numerator / total,
      remainder: total === 0n ? 0n : numerator % total };
  });
  const byId = (a: typeof rows[number], b: typeof rows[number]) =>
    a.goal.id < b.goal.id ? -1 : a.goal.id > b.goal.id ? 1 : 0;
  let remaining = budget - rows.reduce((sum, row) => sum + row.amount, 0n);
  const ranked = [...rows].sort((a, b) =>
    a.remainder > b.remainder ? -1 : a.remainder < b.remainder ? 1 : byId(a, b));
  for (const row of ranked) {
    if (remaining === 0n) break;
    row.amount++;
    remaining--;
  }

  const balancedGoals = rows.map(({ goal, amount }): GoalAllocation => {
    // Amount is bounded by the validated safe-integer requirement.
    const allocatedMonthly = Number(amount);
    const shortfall = goal.requiredMonthly - allocatedMonthly;
    const fundingStatus: GoalFundingStatus = shortfall === 0 ? "funded"
      : allocatedMonthly > 0 ? "partially_funded" : "unfunded";
    return { ...goal, allocatedMonthly, shortfall, fundingStatus };
  });
  const planB = {
    policy: "balanced_proportional" as const,
    goals: balancedGoals,
    totals: { ...planA.totals },
  };
  const comparison = balancedGoals.map((goal, index) => {
    const planAAllocated = planA.goals[index].allocatedMonthly;
    const planBAllocated = goal.allocatedMonthly;
    const difference = planBAllocated - planAAllocated;
    const benefitsFrom: "plan_a" | "plan_b" | "equal" = difference > 0 ? "plan_b" : difference < 0 ? "plan_a" : "equal";
    return { goalId: goal.id, inputIndex: goal.inputIndex, planAAllocated, planBAllocated, difference, benefitsFrom };
  });
  const identicalAllocations = comparison.every(row => row.difference === 0);
  const comparisonSummary = {
    identicalAllocations,
    explanation: identicalAllocations
      ? "Priority-first and proportional rounding produced identical monthly allocations for these goals."
      : "Monthly allocations differ. A positive difference means the goal receives more under Plan B.",
  };
  return { planA, planB, comparison, comparisonSummary };
}
