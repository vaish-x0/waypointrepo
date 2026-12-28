// Pure TypeScript calculators for Member D Features 40–45.
// All money is whole safe-integer paise. Reuses finance_engine/engine.ts.

import { monthlyNeeded, planGoals } from "../../finance_engine/engine.ts";
import type { Assumptions, GoalInput } from "../../finance_engine/engine.ts";
import type {
  AssetComparisonRow,
  CurrencyShockPoint,
  GoalDigitalTwinResult,
  GoalTwinMilestone,
  LifeEventInput,
  MonthlyLifePlanResult,
  OpportunityItem,
  OpportunityScoutResult,
  PurchaseComparisonResult,
} from "./types.ts";

function requireNonNegInt(value: number, name: string) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer in paise`);
  }
}

function projectBalance(savedPaise: number, monthlyPaise: number, annualReturn: number, months: number): number {
  const n = Math.max(1, Math.floor(months));
  const r = annualReturn / 12;
  if (r === 0) return savedPaise + monthlyPaise * n;
  const growth = Math.pow(1 + r, n);
  return Math.round(savedPaise * growth + monthlyPaise * ((growth - 1) / r));
}

// 40. Opportunity Scout
export function scoutOpportunities(input: {
  goal: GoalInput;
  currentMonthlyContributionPaise: number;
  idleSavingsCashPaise: number;
  monthlyLeakPaise: number;
  availableSurplusPaise: number;
}): OpportunityScoutResult {
  requireNonNegInt(input.currentMonthlyContributionPaise, "currentMonthlyContributionPaise");
  requireNonNegInt(input.idleSavingsCashPaise, "idleSavingsCashPaise");
  requireNonNegInt(input.monthlyLeakPaise, "monthlyLeakPaise");
  requireNonNegInt(input.availableSurplusPaise, "availableSurplusPaise");

  const n = Math.max(1, Math.floor(input.goal.months));
  const opportunities: OpportunityItem[] = [];

  if (input.idleSavingsCashPaise > 0) {
    const atSavings = projectBalance(input.idleSavingsCashPaise, 0, 0.03, n);
    const atDebt = projectBalance(input.idleSavingsCashPaise, 0, 0.07, n);
    const gain = Math.max(0, atDebt - atSavings);
    opportunities.push({
      id: "yield-upgrade",
      title: "Shift idle goal cash from 3% Savings to 7% Debt Fund",
      category: "yield_upgrade",
      monthlyGainPaise: Math.round(gain / n),
      horizonGainPaise: gain,
      summary: `Earns ~${Math.round(gain / 100).toLocaleString("en-IN")} INR more over ${n} months without equity risk.`,
    });
  }

  if (input.monthlyLeakPaise > 0) {
    const horizonGain = projectBalance(0, input.monthlyLeakPaise, 0.07, n);
    opportunities.push({
      id: "fee-leak",
      title: "Redirect recurring subscription / impulse leaks",
      category: "fee_leak",
      monthlyGainPaise: input.monthlyLeakPaise,
      horizonGainPaise: horizonGain,
      summary: `Trimming ${Math.round(input.monthlyLeakPaise / 100).toLocaleString("en-IN")} INR/mo compounds over ${n} months.`,
    });
  }

  const idleSurplus = Math.max(0, input.availableSurplusPaise - input.currentMonthlyContributionPaise);
  if (idleSurplus > 0) {
    const horizonGain = projectBalance(0, idleSurplus, 0.07, n);
    opportunities.push({
      id: "idle-surplus",
      title: "Put unallocated monthly surplus to work",
      category: "idle_surplus",
      monthlyGainPaise: idleSurplus,
      horizonGainPaise: horizonGain,
      summary: `Assigning ${Math.round(idleSurplus / 100).toLocaleString("en-IN")} INR/mo accelerates your goal finish date.`,
    });
  }

  const totalHorizonGainPaise = opportunities.reduce((sum, item) => sum + item.horizonGainPaise, 0);
  const effectiveMonthly = Math.max(100, input.currentMonthlyContributionPaise + input.monthlyLeakPaise + idleSurplus);
  const monthsSavedEstimate =
    input.currentMonthlyContributionPaise > 0
      ? Math.max(0, Math.round(totalHorizonGainPaise / effectiveMonthly))
      : 0;

  return { totalHorizonGainPaise, monthsSavedEstimate, opportunities };
}

// 41. Monthly Life Planner
export function planMonthlyLife(input: {
  monthlyIncomePaise: number;
  fixedBillsPaise: number;
  livingExpensesPaise: number;
  emergencyBufferPaise: number;
  lifeEvents: LifeEventInput[];
  goals: GoalInput[];
  assumptions: Assumptions;
}): MonthlyLifePlanResult {
  requireNonNegInt(input.monthlyIncomePaise, "monthlyIncomePaise");
  requireNonNegInt(input.fixedBillsPaise, "fixedBillsPaise");
  requireNonNegInt(input.livingExpensesPaise, "livingExpensesPaise");
  requireNonNegInt(input.emergencyBufferPaise, "emergencyBufferPaise");

  const totalAnnualEvents = input.lifeEvents.reduce((sum, ev) => {
    requireNonNegInt(ev.annualCostPaise, `event(${ev.id}).annualCostPaise`);
    return sum + ev.annualCostPaise;
  }, 0);
  const monthlyEventsReservePaise = Math.ceil(totalAnnualEvents / 12);
  const goalSurplusPaise =
    input.monthlyIncomePaise -
    input.fixedBillsPaise -
    input.livingExpensesPaise -
    input.emergencyBufferPaise -
    monthlyEventsReservePaise;

  const allocations = planGoals(input.goals, Math.max(0, goalSurplusPaise), input.assumptions);

  return {
    monthlyIncomePaise: input.monthlyIncomePaise,
    fixedBillsPaise: input.fixedBillsPaise,
    livingExpensesPaise: input.livingExpensesPaise,
    emergencyBufferPaise: input.emergencyBufferPaise,
    monthlyEventsReservePaise,
    goalSurplusPaise,
    allocations,
  };
}

// 42. Multi-Asset Comparison
export function compareMultiAsset(
  goal: GoalInput,
  currentMonthlyPaise: number,
  annualInflation: number = 0.05,
): AssetComparisonRow[] {
  requireNonNegInt(currentMonthlyPaise, "currentMonthlyPaise");

  const assets: Array<{
    id: AssetComparisonRow["id"];
    label: string;
    annualReturn: number;
    illustrativeOnly: boolean;
    shockFactor: number;
    note: string;
  }> = [
    {
      id: "savings",
      label: "Savings Account (3%)",
      annualReturn: 0.03,
      illustrativeOnly: false,
      shockFactor: 1,
      note: "Liquid & safe, but loses purchasing power against 5% inflation.",
    },
    {
      id: "debt",
      label: "Debt Mutual Fund (7%)",
      annualReturn: 0.07,
      illustrativeOnly: false,
      shockFactor: 1,
      note: "Balanced stability for 6–36 month goals with low drawdown risk.",
    },
    {
      id: "gold",
      label: "Gold (8% illustrative)",
      annualReturn: 0.08,
      illustrativeOnly: true,
      shockFactor: 0.9,
      note: "Useful inflation/jewellery hedge; prices fluctuate in the short term.",
    },
    {
      id: "equity",
      label: "Equity Mutual Fund (12% illustrative)",
      annualReturn: 0.12,
      illustrativeOnly: true,
      shockFactor: 0.85,
      note: "Market-dependent & non-guaranteed; −15% late dips can hurt near deadlines.",
    },
  ];

  return assets.map((asset) => {
    const requiredMonthlyPaise = monthlyNeeded(goal, {
      annualReturn: asset.annualReturn,
      annualInflation,
    });
    const projectedAtCurrentPaise = projectBalance(goal.saved, currentMonthlyPaise, asset.annualReturn, goal.months);
    const downsideShockValuePaise = Math.round(projectedAtCurrentPaise * asset.shockFactor);
    return {
      id: asset.id,
      label: asset.label,
      annualReturn: asset.annualReturn,
      illustrativeOnly: asset.illustrativeOnly,
      requiredMonthlyPaise,
      projectedAtCurrentPaise,
      downsideShockValuePaise,
      note: asset.note,
    };
  });
}

// 43. Currency Visualiser
export function visualiseCurrencyImpact(input: {
  foreignAmount: number;
  baseInrPerUnit: number;
  savedPaise: number;
  months: number;
  assumptions: Assumptions;
  shocksPct?: number[];
}): CurrencyShockPoint[] {
  if (!Number.isFinite(input.foreignAmount) || input.foreignAmount <= 0) {
    throw new RangeError("foreignAmount must be positive");
  }
  if (!Number.isFinite(input.baseInrPerUnit) || input.baseInrPerUnit <= 0) {
    throw new RangeError("baseInrPerUnit must be positive");
  }
  requireNonNegInt(input.savedPaise, "savedPaise");

  const shocks = input.shocksPct ?? [-5, 0, 5, 10, 15];
  const baseTarget = Math.max(100, Math.round(input.foreignAmount * input.baseInrPerUnit * 100));
  const baseMonthly = monthlyNeeded(
    { id: "fx-base", name: "FX Goal", target: baseTarget, saved: input.savedPaise, months: input.months, priority: 1 },
    input.assumptions,
  );

  return shocks.map((shockPct) => {
    const effectiveRate = Number((input.baseInrPerUnit * (1 + shockPct / 100)).toFixed(2));
    const inrTargetPaise = Math.max(100, Math.round(input.foreignAmount * effectiveRate * 100));
    const requiredMonthlyPaise = monthlyNeeded(
      { id: "fx-shock", name: "FX Goal", target: inrTargetPaise, saved: input.savedPaise, months: input.months, priority: 1 },
      input.assumptions,
    );
    const label =
      shockPct === 0
        ? "Base rate"
        : shockPct > 0
          ? `INR weakens +${shockPct}%`
          : `INR strengthens ${shockPct}%`;
    return {
      shockPct,
      label,
      effectiveRate,
      inrTargetPaise,
      requiredMonthlyPaise,
      deltaMonthlyPaise: requiredMonthlyPaise - baseMonthly,
    };
  });
}

// 44. Goal Digital Twin
export function buildGoalDigitalTwin(input: {
  goal: GoalInput;
  monthlyContributionPaise: number;
  assumptions: Assumptions;
}): GoalDigitalTwinResult {
  requireNonNegInt(input.monthlyContributionPaise, "monthlyContributionPaise");
  const n = Math.max(1, Math.floor(input.goal.months));
  const inflatedTargetPaise = Math.round(input.goal.target * Math.pow(1 + input.assumptions.annualInflation, n / 12));
  const requiredMonthly = monthlyNeeded(input.goal, input.assumptions);
  const progressPct = inflatedTargetPaise > 0 ? Math.min(100, Math.round((input.goal.saved / inflatedTargetPaise) * 100)) : 0;

  const healthStatus: GoalDigitalTwinResult["healthStatus"] =
    input.monthlyContributionPaise >= requiredMonthly
      ? "on_track"
      : input.monthlyContributionPaise >= Math.round(requiredMonthly * 0.8)
        ? "watch"
        : "at_risk";

  const equityPctStart = n < 12 ? 0 : n <= 24 ? 30 : 50;
  const recommendedMix = {
    savingsOrDebtPct: 100 - equityPctStart,
    equityPct: equityPctStart,
  };

  const step = Math.max(1, Math.floor(n / 6));
  const monthsToSample: number[] = [0];
  for (let m = step; m < n; m += step) monthsToSample.push(m);
  if (monthsToSample[monthsToSample.length - 1] !== n) monthsToSample.push(n);

  const milestones: GoalTwinMilestone[] = monthsToSample.map((m) => {
    const remaining = n - m;
    const eq = remaining < 6 ? 0 : remaining < 12 ? Math.min(20, equityPctStart) : equityPctStart;
    const projectedBalancePaise =
      m === 0
        ? input.goal.saved
        : projectBalance(input.goal.saved, input.monthlyContributionPaise, input.assumptions.annualReturn, m);
    return {
      month: m,
      projectedBalancePaise,
      targetLinePaise: Math.round(inflatedTargetPaise * (m / n)),
      equityPct: eq,
      debtPct: 100 - eq,
    };
  });

  return {
    goalName: input.goal.name,
    inflatedTargetPaise,
    progressPct,
    healthStatus,
    recommendedMix,
    milestones,
  };
}

// 45. Purchase Intelligence (EMI vs Save-First)
export function compareEmiVsSave(input: {
  itemPricePaise: number;
  downPaymentPaise: number;
  emiAnnualInterest: number;
  tenureMonths: number;
  processingFeePaise: number;
  saveAnnualReturn: number;
}): PurchaseComparisonResult {
  requireNonNegInt(input.itemPricePaise, "itemPricePaise");
  requireNonNegInt(input.downPaymentPaise, "downPaymentPaise");
  requireNonNegInt(input.processingFeePaise, "processingFeePaise");

  const n = Math.max(1, Math.min(120, Math.floor(input.tenureMonths)));
  const principal = Math.max(0, input.itemPricePaise - input.downPaymentPaise);
  const rm = Math.max(0, input.emiAnnualInterest) / 12;

  const emiMonthlyPaise =
    principal === 0
      ? 0
      : rm === 0
        ? Math.ceil(principal / n)
        : Math.ceil((principal * rm * Math.pow(1 + rm, n)) / (Math.pow(1 + rm, n) - 1));

  const totalEmiOutflowPaise = input.downPaymentPaise + emiMonthlyPaise * n + input.processingFeePaise;
  const totalInterestAndFeesPaise = Math.max(0, totalEmiOutflowPaise - input.itemPricePaise);

  const saveFirstMonthlyPaise = monthlyNeeded(
    {
      id: "purchase-save",
      name: "Save First",
      target: input.itemPricePaise,
      saved: input.downPaymentPaise,
      months: n,
      priority: 1,
    },
    { annualReturn: input.saveAnnualReturn, annualInflation: 0 },
  );

  const saveFirstOutflow = input.downPaymentPaise + saveFirstMonthlyPaise * n;
  const netSavingsBySavingFirstPaise = totalEmiOutflowPaise - saveFirstOutflow;

  const verdict =
    netSavingsBySavingFirstPaise > 0
      ? `Saving first avoids ${Math.round(totalInterestAndFeesPaise / 100).toLocaleString("en-IN")} INR in EMI interest/fees and saves ${Math.round(netSavingsBySavingFirstPaise / 100).toLocaleString("en-IN")} INR overall.`
      : "Zero-cost EMI matches saving upfront if there are no hidden processing fees.";

  return {
    itemPricePaise: input.itemPricePaise,
    downPaymentPaise: input.downPaymentPaise,
    loanPrincipalPaise: principal,
    emiMonthlyPaise,
    totalEmiOutflowPaise,
    totalInterestAndFeesPaise,
    saveFirstMonthlyPaise,
    netSavingsBySavingFirstPaise,
    verdict,
  };
}
