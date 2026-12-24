// All money is whole paise. Pure functions only: no database, network or AI.
export type GoalInput = { id: string; name: string; target: number; saved: number; months: number; priority: number };
export type Assumptions = { annualReturn: number; annualInflation: number };
export type Status = "comfortable" | "tight" | "not_feasible";

export function monthlyNeeded(g: GoalInput, a: Assumptions) {
  if (g.target < 0 || g.saved < 0) throw new RangeError("Amounts cannot be negative");
  const n = Math.max(1, Math.floor(g.months));
  const r = a.annualReturn / 12;
  const inflated = g.target * Math.pow(1 + a.annualInflation, n / 12);
  const gap = inflated - g.saved * Math.pow(1 + r, n);
  if (gap <= 0) return 0;
  return Math.ceil(r === 0 ? gap / n : (gap * r) / (Math.pow(1 + r, n) - 1));
}

// Goals claim the monthly surplus in priority order (1 = most important).
export function planGoals(goals: GoalInput[], surplus: number, a: Assumptions) {
  let used = 0;
  return [...goals].sort((x, y) => x.priority - y.priority).map((g) => {
    const monthly = monthlyNeeded(g, a);
    used += monthly;
    const share = used === 0 ? 0 : surplus > 0 ? used / surplus : Infinity;
    const status: Status = share <= 0.7 ? "comfortable" : share <= 1 ? "tight" : "not_feasible";
    return { ...g, monthly, status };
  });
}
