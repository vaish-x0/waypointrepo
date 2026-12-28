// Pure TypeScript calculators for Member D Features 46–51.
// All money is whole safe-integer paise. Autopilot & Crisis Room always require explicit approval.

import { monthlyNeeded, reversePlanGoal } from "../../finance_engine/engine.ts";
import type { Assumptions, GoalInput, ReverseGoalStatus } from "../../finance_engine/engine.ts";
import type { ApprovalGuard } from "./types.ts";

function requireNonNegInt(value: number, name: string) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer in paise`);
  }
}

// 46. Financial Crisis Room
export type CrisisTriageResult = ApprovalGuard & {
  emergencyFundAfterShockPaise: number;
  emergencyBufferProtected: boolean;
  runwayMonths: number;
  keepActiveGoals: Array<GoalInput & { requiredMonthlyPaise: number }>;
  suggestedPauseGoals: Array<GoalInput & { requiredMonthlyPaise: number }>;
  summary: string;
};

export function runCrisisTriage(input: {
  emergencyFundPaise: number;
  monthlyEssentialBurnPaise: number;
  crisisShockCostPaise: number;
  incomeDropMonths: number;
  monthlySurplusPaise: number;
  goals: GoalInput[];
  assumptions: Assumptions;
}): CrisisTriageResult {
  requireNonNegInt(input.emergencyFundPaise, "emergencyFundPaise");
  requireNonNegInt(input.monthlyEssentialBurnPaise, "monthlyEssentialBurnPaise");
  requireNonNegInt(input.crisisShockCostPaise, "crisisShockCostPaise");
  requireNonNegInt(input.monthlySurplusPaise, "monthlySurplusPaise");

  const dropCost = Math.max(0, Math.floor(input.incomeDropMonths)) * input.monthlyEssentialBurnPaise;
  const emergencyFundAfterShockPaise = Math.max(0, input.emergencyFundPaise - input.crisisShockCostPaise - dropCost);
  const emergencyBufferProtected = emergencyFundAfterShockPaise >= input.monthlyEssentialBurnPaise * 2;
  const runwayMonths =
    input.monthlyEssentialBurnPaise > 0
      ? Number((emergencyFundAfterShockPaise / input.monthlyEssentialBurnPaise).toFixed(1))
      : 0;

  const sorted = [...input.goals].sort((a, b) => a.priority - b.priority);
  const keepActiveGoals: Array<GoalInput & { requiredMonthlyPaise: number }> = [];
  const suggestedPauseGoals: Array<GoalInput & { requiredMonthlyPaise: number }> = [];

  // During a crisis, reserve surplus for rebuilding buffer if it fell below 2 months of essentials.
  let remainingSurplus = emergencyBufferProtected ? input.monthlySurplusPaise : Math.floor(input.monthlySurplusPaise * 0.4);

  for (const g of sorted) {
    const req = monthlyNeeded(g, input.assumptions);
    if (remainingSurplus >= req && req > 0) {
      keepActiveGoals.push({ ...g, requiredMonthlyPaise: req });
      remainingSurplus -= req;
    } else if (req === 0) {
      keepActiveGoals.push({ ...g, requiredMonthlyPaise: 0 });
    } else {
      suggestedPauseGoals.push({ ...g, requiredMonthlyPaise: req });
    }
  }

  return {
    emergencyFundAfterShockPaise,
    emergencyBufferProtected,
    runwayMonths,
    keepActiveGoals,
    suggestedPauseGoals,
    summary: emergencyBufferProtected
      ? `Emergency fund survives with ${runwayMonths} months runway. ${suggestedPauseGoals.length} lower-priority goal(s) proposed for temporary pause.`
      : `Emergency fund drops below 2 months runway (${runwayMonths} mo). Propose pausing ${suggestedPauseGoals.length} goal(s) to rebuild buffer first.`,
    requiresApproval: true,
    approvalPrompt: "Pausing goals or redirecting surplus is a proposal only — approve in Decision Inbox before changing any plan.",
  };
}

// 47. Goal DNA
export type GoalDnaResult = {
  archetype: string;
  traits: {
    horizonRigidity: number;
    inflationSensitivity: number;
    liquidityNeed: number;
    riskCapacity: number;
  };
  guidanceNote: string;
};

export function analyzeGoalDna(input: {
  months: number;
  savedPaise: number;
  targetPaise: number;
  annualInflation: number;
  riskComfort: "low" | "medium" | "high";
}): GoalDnaResult {
  const n = Math.max(1, Math.floor(input.months));
  const fundedRatio = input.targetPaise > 0 ? Math.min(1, input.savedPaise / input.targetPaise) : 0;

  const horizonRigidity = Math.min(100, Math.max(15, Math.round(105 - n * 2.2)));
  const inflationSensitivity = Math.min(100, Math.max(10, Math.round(input.annualInflation * 1000)));
  const liquidityNeed = n <= 12 ? 95 : n <= 24 ? 75 : 45;

  const comfortBonus = input.riskComfort === "high" ? 25 : input.riskComfort === "medium" ? 12 : 0;
  const horizonBonus = Math.min(55, Math.round(n * 1.4));
  const riskCapacity = Math.min(100, Math.max(5, horizonBonus + comfortBonus + Math.round(fundedRatio * 15)));

  const archetype =
    n <= 12
      ? "Deadline-Protected Sprinter"
      : riskCapacity >= 65
        ? "Balanced Growth Builder"
        : "Steady Debt-First Planner";

  const guidanceNote =
    n <= 18
      ? "Short horizon makes capital safety more valuable than chasing volatile equity upside."
      : "Longer timeline allows measured growth early, tapering into safer debt near the finish line.";

  return {
    archetype,
    traits: { horizonRigidity, inflationSensitivity, liquidityNeed, riskCapacity },
    guidanceNote,
  };
}

// 48. Goal Collaboration Network
export type CollaboratorShareInput = {
  id: string;
  name: string;
  weightPct: number;
};

export type CollaborationSplitResult = {
  goalName: string;
  totalTargetPaise: number;
  contributors: Array<{
    id: string;
    name: string;
    sharePct: number;
    shareTargetPaise: number;
    monthlyNeededPaise: number;
  }>;
  privacyNote: string;
};

export function splitSharedGoal(input: {
  goalName: string;
  totalTargetPaise: number;
  savedPaise: number;
  months: number;
  assumptions: Assumptions;
  contributors: CollaboratorShareInput[];
}): CollaborationSplitResult {
  requireNonNegInt(input.totalTargetPaise, "totalTargetPaise");
  requireNonNegInt(input.savedPaise, "savedPaise");
  if (input.contributors.length === 0) {
    throw new RangeError("At least one contributor is required");
  }
  const totalWeight = input.contributors.reduce((s, c) => s + Math.max(0, c.weightPct), 0);
  if (totalWeight <= 0) {
    throw new RangeError("Total contributor weights must be positive");
  }

  const remainingTarget = Math.max(0, input.totalTargetPaise - input.savedPaise);
  const rawShares = input.contributors.map((c) => {
    const exact = (remainingTarget * Math.max(0, c.weightPct)) / totalWeight;
    return { c, floor: Math.floor(exact), rem: exact - Math.floor(exact) };
  });

  let leftover = remainingTarget - rawShares.reduce((s, r) => s + r.floor, 0);
  const byRem = [...rawShares].sort((a, b) => b.rem - a.rem);
  for (const row of byRem) {
    if (leftover <= 0) break;
    row.floor += 1;
    leftover -= 1;
  }

  const contributors = rawShares.map((row) => {
    const sharePct = Math.round((Math.max(0, row.c.weightPct) / totalWeight) * 100);
    const monthlyNeededPaise =
      row.floor === 0
        ? 0
        : monthlyNeeded(
            { id: row.c.id, name: row.c.name, target: row.floor, saved: 0, months: input.months, priority: 1 },
            input.assumptions,
          );
    return {
      id: row.c.id,
      name: row.c.name,
      sharePct,
      shareTargetPaise: row.floor,
      monthlyNeededPaise,
    };
  });

  return {
    goalName: input.goalName,
    totalTargetPaise: input.totalTargetPaise,
    contributors,
    privacyNote: "Shares only goal targets and milestones — individual salaries and private balances stay hidden.",
  };
}

// 49. Autopilot Sandbox
export type AutopilotSandboxResult = ApprovalGuard & {
  finalBalancePaise: number;
  inflatedTargetPaise: number;
  shortfallPaise: number;
  rulesTriggered: string[];
  timeline: Array<{ month: number; contributionPaise: number; balancePaise: number; equityPct: number }>;
};

export function simulateAutopilotRules(input: {
  goal: GoalInput;
  initialMonthlyPaise: number;
  annualStepUpPct: number;
  deriskLastMonths: number;
  assumptions: Assumptions;
}): AutopilotSandboxResult {
  requireNonNegInt(input.initialMonthlyPaise, "initialMonthlyPaise");
  const n = Math.max(1, Math.floor(input.goal.months));
  const deriskWindow = Math.max(0, Math.floor(input.deriskLastMonths));
  const inflatedTargetPaise = Math.round(input.goal.target * Math.pow(1 + input.assumptions.annualInflation, n / 12));

  let balance = input.goal.saved;
  let currentContribution = input.initialMonthlyPaise;
  const timeline: AutopilotSandboxResult["timeline"] = [];
  const rulesTriggered: string[] = [];

  for (let m = 1; m <= n; m++) {
    if (m > 1 && (m - 1) % 12 === 0 && input.annualStepUpPct > 0) {
      currentContribution = Math.round(currentContribution * (1 + input.annualStepUpPct / 100));
      rulesTriggered.push(`Month ${m}: +${input.annualStepUpPct}% SIP step-up applied (${Math.round(currentContribution / 100)} INR/mo)`);
    }
    const inDeriskZone = n - m < deriskWindow;
    const equityPct = inDeriskZone ? 0 : n > 18 ? 30 : 15;
    if (inDeriskZone && m === Math.max(1, n - deriskWindow + 1) && deriskWindow > 0) {
      rulesTriggered.push(`Month ${m}: Auto-shifted glide path to 100% Debt/Savings for final ${deriskWindow} months`);
    }
    const monthlyRate = (inDeriskZone ? Math.min(input.assumptions.annualReturn, 0.07) : input.assumptions.annualReturn) / 12;
    balance = Math.round(balance * (1 + monthlyRate) + currentContribution);
    if (m === 1 || m === n || m % Math.max(1, Math.floor(n / 6)) === 0) {
      timeline.push({ month: m, contributionPaise: currentContribution, balancePaise: balance, equityPct });
    }
  }

  return {
    finalBalancePaise: balance,
    inflatedTargetPaise,
    shortfallPaise: Math.max(0, inflatedTargetPaise - balance),
    rulesTriggered,
    timeline,
    requiresApproval: true,
    approvalPrompt: "Sandbox dry-run only — zero real money moved. Approve these rules in Decision Inbox before activating.",
  };
}

// 50. Goal Resurrection
export type ResurrectionOption = {
  id: "catch_up" | "extend_deadline" | "right_size";
  label: string;
  monthlyPaise: number;
  months: number;
  targetPaise: number;
  status: ReverseGoalStatus;
  explanation: string;
};

export function resurrectGoal(input: {
  goal: GoalInput;
  availableSurplusPaise: number;
  assumptions: Assumptions;
}): { currentStatus: ReverseGoalStatus; options: ResurrectionOption[] } {
  requireNonNegInt(input.availableSurplusPaise, "availableSurplusPaise");
  const current = reversePlanGoal(input.goal, input.availableSurplusPaise, input.assumptions);

  // Option 1: Catch up by increasing monthly contribution (keep horizon & target)
  const catchUpMonthly = current.requiredMonthly;

  // Option 2: Extend deadline keeping affordable monthly contribution
  let extendedMonths = input.goal.months;
  if (input.availableSurplusPaise > 0) {
    for (let m = input.goal.months; m <= Math.min(1200, input.goal.months + 48); m++) {
      const req = monthlyNeeded({ ...input.goal, months: m }, input.assumptions);
      if (req <= input.availableSurplusPaise) {
        extendedMonths = m;
        break;
      }
      extendedMonths = m;
    }
  }
  const extendedReq = monthlyNeeded({ ...input.goal, months: extendedMonths }, input.assumptions);

  // Option 3: Right-size today's target keeping original horizon & affordable surplus
  const monthlyBudget = Math.min(input.availableSurplusPaise, current.requiredMonthly || input.availableSurplusPaise);
  const r = input.assumptions.annualReturn / 12;
  const n = Math.max(1, Math.floor(input.goal.months));
  const projectedBalance =
    r === 0
      ? input.goal.saved + monthlyBudget * n
      : Math.round(input.goal.saved * Math.pow(1 + r, n) + monthlyBudget * ((Math.pow(1 + r, n) - 1) / r));
  const achievableTodayTarget = Math.max(
    100,
    Math.floor(projectedBalance / Math.pow(1 + input.assumptions.annualInflation, n / 12)),
  );

  return {
    currentStatus: current.status,
    options: [
      {
        id: "catch_up",
        label: "Catch-Up Top-Up (Keep Deadline)",
        monthlyPaise: catchUpMonthly,
        months: input.goal.months,
        targetPaise: input.goal.target,
        status: catchUpMonthly <= input.availableSurplusPaise ? "achievable_within_horizon" : "partially_affordable",
        explanation: `Requires ${Math.round(catchUpMonthly / 100).toLocaleString("en-IN")} INR/mo to stay on your original ${input.goal.months}-month schedule.`,
      },
      {
        id: "extend_deadline",
        label: "Extend Deadline (Keep Budget Calm)",
        monthlyPaise: extendedReq,
        months: extendedMonths,
        targetPaise: input.goal.target,
        status: extendedReq <= input.availableSurplusPaise ? "achievable_within_horizon" : "partially_affordable",
        explanation: `Extending to ${extendedMonths} months (+${extendedMonths - input.goal.months}m) brings monthly need down to ${Math.round(extendedReq / 100).toLocaleString("en-IN")} INR/mo.`,
      },
      {
        id: "right_size",
        label: "Right-Size Target (Keep Budget & Date)",
        monthlyPaise: monthlyBudget,
        months: input.goal.months,
        targetPaise: achievableTodayTarget,
        status: "achievable_within_horizon",
        explanation: `At ${Math.round(monthlyBudget / 100).toLocaleString("en-IN")} INR/mo, you can comfortably afford a ${Math.round(achievableTodayTarget / 100).toLocaleString("en-IN")} INR (today's cost) milestone on time.`,
      },
    ],
  };
}

// 51. Goal Substitution
export type SubstitutionCandidate = {
  id: string;
  label: string;
  targetPaise: number;
  requiredMonthlyPaise: number;
  monthlyFreedPaise: number;
  status: ReverseGoalStatus;
  note: string;
};

export function substituteGoal(input: {
  goal: GoalInput;
  availableSurplusPaise: number;
  assumptions: Assumptions;
}): SubstitutionCandidate[] {
  requireNonNegInt(input.availableSurplusPaise, "availableSurplusPaise");
  const originalReq = monthlyNeeded(input.goal, input.assumptions);

  const variants = [
    { id: "original", label: `Original (${input.goal.name})`, factor: 1, note: "Full sticker-price target." },
    { id: "smart_value", label: `Smart-Value Alternative (−20%)`, factor: 0.8, note: "Mid-tier model or seasonal discount." },
    { id: "refurb_starter", label: `Refurbished / Starter (−35%)`, factor: 0.65, note: "Certified pre-owned / starter milestone." },
    { id: "phased_half", label: `Phase-1 Down-Payment (−50%)`, factor: 0.5, note: "Split into two debt-free phases." },
  ];

  return variants.map((v) => {
    const targetPaise = Math.max(100, Math.round(input.goal.target * v.factor));
    const rev = reversePlanGoal({ ...input.goal, target: targetPaise }, input.availableSurplusPaise, input.assumptions);
    return {
      id: v.id,
      label: v.label,
      targetPaise,
      requiredMonthlyPaise: rev.requiredMonthly,
      monthlyFreedPaise: Math.max(0, originalReq - rev.requiredMonthly),
      status: rev.status,
      note: v.note,
    };
  });
}
