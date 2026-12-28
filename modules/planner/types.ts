import type { GoalInput } from "../../finance_engine/engine.ts";

export type ApprovalGuard = {
  requiresApproval: true;
  approvalPrompt: string;
};

export type OpportunityItem = {
  id: string;
  title: string;
  category: "yield_upgrade" | "fee_leak" | "idle_surplus";
  monthlyGainPaise: number;
  horizonGainPaise: number;
  summary: string;
};

export type OpportunityScoutResult = {
  totalHorizonGainPaise: number;
  monthsSavedEstimate: number;
  opportunities: OpportunityItem[];
};

export type LifeEventInput = {
  id: string;
  name: string;
  annualCostPaise: number;
};

export type MonthlyLifePlanResult = {
  monthlyIncomePaise: number;
  fixedBillsPaise: number;
  livingExpensesPaise: number;
  emergencyBufferPaise: number;
  monthlyEventsReservePaise: number;
  goalSurplusPaise: number;
  allocations: Array<GoalInput & { monthly: number; status: "comfortable" | "tight" | "not_feasible" }>;
};

export type AssetComparisonRow = {
  id: "savings" | "debt" | "gold" | "equity";
  label: string;
  annualReturn: number;
  illustrativeOnly: boolean;
  requiredMonthlyPaise: number;
  projectedAtCurrentPaise: number;
  downsideShockValuePaise: number;
  note: string;
};

export type CurrencyShockPoint = {
  shockPct: number;
  label: string;
  effectiveRate: number;
  inrTargetPaise: number;
  requiredMonthlyPaise: number;
  deltaMonthlyPaise: number;
};

export type GoalTwinMilestone = {
  month: number;
  projectedBalancePaise: number;
  targetLinePaise: number;
  equityPct: number;
  debtPct: number;
};

export type GoalDigitalTwinResult = {
  goalName: string;
  inflatedTargetPaise: number;
  progressPct: number;
  healthStatus: "on_track" | "watch" | "at_risk";
  recommendedMix: { savingsOrDebtPct: number; equityPct: number };
  milestones: GoalTwinMilestone[];
};

export type PurchaseComparisonResult = {
  itemPricePaise: number;
  downPaymentPaise: number;
  loanPrincipalPaise: number;
  emiMonthlyPaise: number;
  totalEmiOutflowPaise: number;
  totalInterestAndFeesPaise: number;
  saveFirstMonthlyPaise: number;
  netSavingsBySavingFirstPaise: number;
  verdict: string;
};
