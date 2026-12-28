import { monthlyNeeded, type Assumptions, type GoalInput } from "../../finance_engine/engine.ts";
import { requireAmount } from "./money.ts";

export function horizon(months: number, max = 1200): number {
  if (!Number.isSafeInteger(months) || months < 1 || months > max) {
    throw new RangeError(`Months must be an integer from 1 to ${max}.`);
  }
  return months;
}

// Invert the engine's exact funding predicate to obtain the floor of a
// nominal future balance. This uses the same end-of-month convention without
// duplicating the growth formula. A capped value is a lower bound.
export function projectBalance(saved: number, monthly: number, months: number, annualReturn: number) {
  requireAmount(saved); requireAmount(monthly);
  if (!Number.isSafeInteger(months) || months < 0 || months > 1200) throw new RangeError("Invalid projection horizon.");
  const assumptions: Assumptions = { annualReturn, annualInflation: 0 };
  const goal: GoalInput = { id: "projection", name: "Projection", target: 0, saved, months: Math.max(1, months), priority: 1 };
  // Validate the rate even for a zero-month projection.
  monthlyNeeded(goal, assumptions);
  if (months === 0) return { balance: saved, capped: false };
  const funds = (target: number) => monthlyNeeded({ ...goal, target }, assumptions) <= monthly;
  let lo = 0n, hi = BigInt(Number.MAX_SAFE_INTEGER);
  while (lo < hi) {
    const mid = (lo + hi + 1n) / 2n;
    if (funds(Number(mid))) lo = mid;
    else hi = mid - 1n;
  }
  return { balance: Number(lo), capped: lo === BigInt(Number.MAX_SAFE_INTEGER) };
}

// Find the first affordable extension in the explicitly bounded search window.
// A linear search is intentional because inflation and negative returns can
// make affordability non-monotonic.
export function findExtension(goal: GoalInput, surplus: number, assumptions: Assumptions, window = 120) {
  requireAmount(surplus, true); horizon(window, 120);
  const available = Math.max(0, surplus);
  for (let extra = 0; extra <= Math.min(window, 1200 - goal.months); extra++) {
    const required = monthlyNeeded({ ...goal, months: goal.months + extra }, assumptions);
    if (required <= available) return { extraMonths: extra, requiredMonthly: required };
  }
  return null;
}
