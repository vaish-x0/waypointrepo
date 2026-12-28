import {
  generateTwoPlans, monthlyNeeded, planGoals, reversePlanGoal,
  type Assumptions, type GoalInput,
} from "../../finance_engine/engine.ts";
import { formatPaise, requireAmount, safeMoney } from "./money.ts";
import { findExtension, horizon, projectBalance } from "./projection.ts";

export type Context = { goals: GoalInput[]; surplus: number; assumptions: Assumptions };
export type Insight = {
  summary: string;
  metrics: { label: string; value: string }[];
  rows: { label: string; detail: string }[];
  notes: string[];
};
export const DISCLAIMER = "Educational illustration only. Assumptions are hypothetical, returns are uncertain, and this is not SEBI-regulated investment advice.";
const money = (label: string, value: number) => ({ label, value: formatPaise(value) });
const insight = (summary: string, metrics: Insight["metrics"] = [], rows: Insight["rows"] = [], notes: string[] = []): Insight =>
  ({ summary, metrics, rows, notes });
function selected(ctx: Context, id: string): GoalInput {
  const goal = ctx.goals.find(g => g.id === id);
  if (!goal) throw new RangeError("Select an existing goal.");
  return goal;
}
export function adjustedSurplus(surplus: number, delta: number): number {
  requireAmount(surplus, true); requireAmount(delta, true);
  return safeMoney(BigInt(surplus) + BigInt(delta));
}
function plans(ctx: Context) {
  if (!ctx.goals.length) throw new RangeError("At least one goal is required.");
  return generateTwoPlans(ctx.goals, ctx.surplus, ctx.assumptions);
}

// A small deterministic question router. Answers contain only engine values.
export function assistant(ctx: Context, id: string, question: string): Insight {
  const goal = selected(ctx, id), result = reversePlanGoal(goal, ctx.surplus, ctx.assumptions);
  const q = question.toLowerCase();
  if (/risk|safe|confidence/.test(q)) return confidence(ctx);
  if (/conflict|balance|priority/.test(q)) return goalConflict(ctx);
  if (/gap|short|afford|surplus/.test(q)) {
    return insight(`For ${goal.name}, the gap is the required amount less the affordable amount.`,
      [money("Required monthly", result.requiredMonthly), money("Affordable monthly", result.affordableMonthly),
        money("Monthly gap", result.monthlyGap)]);
  }
  if (/month|need|goal|plan|save|contribution/.test(q)) {
    return insight(`${goal.name} needs this monthly contribution under the supplied assumptions.`,
      [money("Required monthly", result.requiredMonthly), money("Monthly gap", result.monthlyGap)],
      [], ["Try asking about affordability, confidence or goal conflicts."]);
  }
  return insight("I can explain this goal’s required contribution, affordability, confidence or goal conflicts.",
    [], [], ["Choose a suggested question to get a calculation-backed answer."]);
}

export function regret(ctx: Context, id: string, lossPaise: number): Insight {
  const g = selected(ctx, id); requireAmount(lossPaise);
  if (lossPaise > g.saved) throw new RangeError("Exit loss cannot exceed this goal’s saved balance.");
  const baseline = monthlyNeeded(g, ctx.assumptions);
  const rows: Insight["rows"] = [];
  for (const wait of [6, 12]) {
    if (wait >= g.months) { rows.push({ label: `Wait ${wait} months`, detail: "The target date falls within the wait." }); continue; }
    // Preserve the original deadline and today's target. Accrued savings are
    // carried forward in whole paise. Inflation is applied over the full horizon
    // by comparing against an inflated terminal target via a funding predicate.
    // A fixed-price comparison avoids resetting the inflation clock mid-plan.
    const carried = projectBalance(g.saved, 0, wait, ctx.assumptions.annualReturn);
    if (carried.capped) throw new RangeError("Projected savings exceed the safe display range.");
    const required = delayedRequirement(g, wait, carried.balance, ctx.assumptions);
    rows.push({ label: `Wait ${wait} months`, detail: `${formatPaise(required)} monthly for the remaining ${g.months - wait} months.` });
  }
  rows.push({ label: "Panic exit", detail: `${formatPaise(monthlyNeeded({ ...g, saved: g.saved - lossPaise }, ctx.assumptions))} monthly after the specified one-time loss.` });
  return insight("Compare a pause or a specified loss with acting now. No market outcome is predicted.",
    [money("Act now · monthly", baseline)], rows, ["Paused contributions are zero. Carried savings are rounded down to whole paise."]);
}

// Search the minimum remaining payment using the engine's full-horizon
// requirement and a separately projected opening balance. The target is kept
// at the original valuation date using a whole-paise terminal target.
function delayedRequirement(g: GoalInput, wait: number, carried: number, a: Assumptions): number {
  // Find the smallest terminal paise target whose zero-return funding test
  // reaches the original inflation-adjusted target at the original horizon.
  let low = 0n, high = BigInt(Number.MAX_SAFE_INTEGER);
  const reached = (terminal: number) => monthlyNeeded(
    { ...g, saved: terminal, months: g.months },
    { annualReturn: 0, annualInflation: a.annualInflation },
  ) === 0;
  if (!reached(Number(high))) throw new RangeError("Inflated target exceeds the safe paise range.");
  while (low < high) {
    const mid = (low + high) / 2n;
    if (reached(Number(mid))) high = mid; else low = mid + 1n;
  }
  return monthlyNeeded({ ...g, target: Number(low), saved: carried, months: g.months - wait },
    { annualReturn: a.annualReturn, annualInflation: 0 });
}

export function eventImpact(ctx: Context, monthlyDelta: number, savingsChange: number, id: string): Insight {
  requireAmount(savingsChange, true);
  const goal = selected(ctx, id);
  const saved = adjustedSurplus(goal.saved, savingsChange);
  requireAmount(saved);
  const changed: Context = { ...ctx, surplus: adjustedSurplus(ctx.surplus, monthlyDelta),
    goals: ctx.goals.map(g => g.id === id ? { ...g, saved } : g) };
  const before = plans(ctx), after = plans(changed);
  return insight("The event changes monthly cash flow and the selected goal’s opening savings.",
    [money("Surplus before", ctx.surplus), money("Surplus after", changed.surplus)],
    after.planA.goals.map((g, i) => ({ label: g.name,
      detail: `${formatPaise(before.planA.goals[i].allocatedMonthly)} → ${formatPaise(g.allocatedMonthly)} allocated monthly.` })));
}

export type NewsTopic = "rates" | "inflation" | "markets";
export function newsExplainer(ctx: Context, id: string, topic: NewsTopic, direction: "up" | "down" | "unchanged"): Insight {
  const g = selected(ctx, id), required = monthlyNeeded(g, ctx.assumptions);
  const explanations = {
    rates: ["RBI policy rates can influence borrowing and deposit rates. Individual rates may adjust differently.", "https://www.rbi.org.in/",
      { up: "New borrowing may become more expensive.", down: "New borrowing may become less expensive.", unchanged: "Lending and deposit rates can still change." }],
    inflation: ["Inflation describes changes in prices. A particular goal’s price may move differently from the overall index.", "https://www.mospi.gov.in/",
      { up: "A higher inflation rate may increase future goal costs.", down: "A lower inflation rate can mean prices rise more slowly.", unchanged: "Individual goal costs can still change." }],
    markets: ["Market prices can change the value of exposed savings. A market move does not determine a future return.", "https://www.sebi.gov.in/",
      { up: "Exposed assets may gain value, depending on their holdings.", down: "Exposed assets may lose value, depending on their holdings.", unchanged: "Individual holdings may still move." }],
  } as const;
  const entry = explanations[topic];
  if (!entry || !["up", "down", "unchanged"].includes(direction)) throw new RangeError("Select a supported news topic and direction.");
  const [text, source, effects] = entry;
  return insight(`Selected news direction: ${direction}. ${text} ${effects[direction]}`,
    [money(`${g.name} · current modeled monthly requirement`, required)], [],
    ["This is a conditional explanation, not a live or verified news report.", `Official information: ${source}`]);
}

export function confidence(ctx: Context): Insight {
  const p = plans(ctx), required = p.planA.totals.requiredMonthly, available = p.planA.totals.availableSurplus;
  const covered = required === 0 ? 100 : Number(BigInt(Math.min(available, required)) * 100n / BigInt(required));
  const margin = adjustedSurplus(ctx.surplus, -required);
  return insight(`Funding coverage score: ${covered}/100. This is a coverage indicator, not a probability.`,
    [money("Required monthly", required), money("Cash-flow margin", margin), { label: "Coverage", value: `${covered}%` }],
    p.planA.goals.map(g => ({ label: g.name, detail: `${g.fundingStatus}; ${formatPaise(g.shortfall)} short monthly.` })),
    ["Score = min(available surplus, requirement) ÷ requirement, rounded down. Zero requirement scores 100. Margin excludes any separate buffer unless already reflected in surplus."]);
}

export type LifeEvent = "job_switch" | "rent_hike" | "bonus" | "relocation";
export function lifeChange(ctx: Context, event: LifeEvent, monthlyDelta: number, savingsChange: number, id: string): Insight {
  const result = eventImpact(ctx, monthlyDelta, savingsChange, id);
  return { ...result, summary: `${event.replaceAll("_", " ")} scenario. ${result.summary}`,
    notes: ["Enter the net recurring change and any one-time change to the selected goal’s savings. A bonus is not treated as recurring income."] };
}

export function timeMachine(ctx: Context, id: string, months: number): Insight {
  const g = selected(ctx, id); horizon(months, 36);
  const payment = reversePlanGoal(g, ctx.surplus, ctx.assumptions).affordableMonthly;
  const rows: Insight["rows"] = [];
  for (let m = 0; m <= months; m++) {
    const p = projectBalance(g.saved, payment, m, ctx.assumptions.annualReturn);
    rows.push({ label: `Month ${m}`, detail: `${p.capped ? "At least " : ""}${formatPaise(p.balance)}` });
  }
  return insight("Nominal end-of-month balances under the supplied return assumption.",
    [money("Monthly contribution", payment)], rows, ["Balances are rounded down to paise. Target prices may change with inflation."]);
}

export function earlyWarning(ctx: Context): Insight {
  const p = plans(ctx);
  const rows = p.planA.goals.filter(g => g.shortfall > 0).map(g => ({ label: g.name,
    detail: `${formatPaise(g.shortfall)} monthly gap with ${g.months} months remaining.` }));
  return insight(rows.length ? "These goals have a shortfall under priority-first allocation." : "No modeled priority-first shortfalls.",
    [money("Portfolio shortfall", p.planA.totals.shortfall)], rows, ["A future change in income or assumptions can change these warnings."]);
}

export function goalConflict(ctx: Context): Insight {
  const p = plans(ctx);
  return insight(p.comparisonSummary.explanation,
    [money("Total monthly requirement", p.planA.totals.requiredMonthly), money("Available", p.planA.totals.availableSurplus)],
    p.comparison.map((c, i) => ({ label: p.planA.goals[i].name,
      detail: `Priority ${formatPaise(c.planAAllocated)} · balanced ${formatPaise(c.planBAllocated)} · ${c.benefitsFrom === "equal" ? "same" : c.benefitsFrom === "plan_a" ? "more under priority" : "more under balanced"}.` })),
    ["Balanced allocation is proportional to requirements. Neither strategy is universally better."]);
}

export function goalNegotiator(ctx: Context, id: string): Insight {
  const g = selected(ctx, id), reverse = reversePlanGoal(g, ctx.surplus, ctx.assumptions);
  const extension = findExtension(g, ctx.surplus, ctx.assumptions);
  return insight("Compare adding the monthly gap with extending the deadline.",
    [money("Extra monthly needed", reverse.monthlyGap), money("Required monthly", reverse.requiredMonthly)],
    [{ label: "Deadline option", detail: extension ? `${extension.extraMonths} additional months; ${formatPaise(extension.requiredMonthly)} monthly.` : "No affordable extension found within 120 additional months or the engine horizon." }],
    ["Each extension is checked against the same supplied assumptions."]);
}

export function butterfly(monthlyHabit: number, months: number, annualReturn: number): Insight {
  requireAmount(monthlyHabit); horizon(months, 36);
  const p = projectBalance(0, monthlyHabit, months, annualReturn);
  const deposits = safeMoney(BigInt(monthlyHabit) * BigInt(months));
  return insight("Illustrative effect of redirecting a monthly habit amount into savings.",
    [money("Total contributions", deposits), { label: "Projected balance", value: `${p.capped ? "At least " : ""}${formatPaise(p.balance)}` }],
    [], ["The projection uses end-of-month contributions and the supplied return."]);
}

// A daily habit uses an explicit 30-day illustrative month.
export function dailyHabitToMonthly(dailyPaise: number): number {
  requireAmount(dailyPaise);
  return safeMoney(BigInt(dailyPaise) * 30n);
}

export function shockwave(ctx: Context, incomeDrop: number, expenseSpike: number): Insight {
  requireAmount(incomeDrop); requireAmount(expenseSpike);
  const delta = safeMoney(-BigInt(incomeDrop) - BigInt(expenseSpike));
  const after = { ...ctx, surplus: adjustedSurplus(ctx.surplus, delta) };
  const result = plans(after);
  return insight("The income drop and expense increase reduce the budget for every goal.",
    [money("Surplus after shock", after.surplus), money("Portfolio shortfall", result.planA.totals.shortfall)],
    result.planA.goals.map(g => ({ label: g.name, detail: `${formatPaise(g.allocatedMonthly)} allocated; ${formatPaise(g.shortfall)} short.` })));
}

export function opportunityCost(ctx: Context, id: string, purchase: number): Insight {
  const g = selected(ctx, id); requireAmount(purchase);
  if (purchase > g.saved) throw new RangeError("Purchase exceeds the selected goal’s savings.");
  const baseline = findExtension(g, ctx.surplus, ctx.assumptions);
  const changed = findExtension({ ...g, saved: g.saved - purchase }, ctx.surplus, ctx.assumptions);
  const delay = baseline && changed ? changed.extraMonths - baseline.extraMonths : null;
  return insight("Model a one-time purchase paid from the selected goal’s existing savings.",
    [money("Purchase", purchase), money("Savings after purchase", g.saved - purchase)],
    [{ label: "Additional delay", detail: delay === null ? "Not determined within the search window." : `${delay} months under the supplied assumptions.` }],
    ["Delay compares the earliest affordable extensions within 120 months of the original deadline."]);
}

// Useful for consumers that need the engine's individual status rows.
export function goalStatuses(ctx: Context) {
  return planGoals(ctx.goals, Math.max(0, requireAmount(ctx.surplus, true)), ctx.assumptions);
}
