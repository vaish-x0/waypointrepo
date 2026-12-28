// Hypothetical macro & life-event scenario presets for the What-If Simulator.
// Strictly educational and illustrative — NOT forecasts or investment advice.

export type ScenarioPreset = {
  id: string;
  label: string;
  category: "baseline" | "market" | "macro" | "income";
  summary: string;
  annualReturn: number; // Decimal nominal annual return
  annualInflation: number; // Decimal effective annual inflation
  targetPriceShockPct: number; // Direct shock to today's target cost (e.g. +0.05 for extra inflation)
  monthlyTopUpDeltaPaise: number; // Extra/reduced monthly contribution (paise)
  delayMonths: number; // Optional deadline shift in months
  whyItMatters: string;
};

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: "baseline_debt",
    label: "Baseline — Debt (7% / 5% inf.)",
    category: "baseline",
    summary: "No equity risk. Steady 7% illustrative debt return with 5% annual goal inflation.",
    annualReturn: 0.07,
    annualInflation: 0.05,
    targetPriceShockPct: 0,
    monthlyTopUpDeltaPaise: 0,
    delayMonths: 0,
    whyItMatters: "Shows whether your goal is reachable safely without taking equity drawdown risk.",
  },
  {
    id: "savings_only",
    label: "Savings Account Only (3% / 5% inf.)",
    category: "baseline",
    summary: "Money sits in a 3% savings account while the goal's price rises at 5% per year.",
    annualReturn: 0.03,
    annualInflation: 0.05,
    targetPriceShockPct: 0,
    monthlyTopUpDeltaPaise: 0,
    delayMonths: 0,
    whyItMatters: "Illustrates how low-yield savings lose purchasing power against inflation.",
  },
  {
    id: "market_dip_15",
    label: "Market Dip (−15% equity shock)",
    category: "market",
    summary: "Models a late-stage 15% market drop pushing up your remaining funding gap.",
    annualReturn: 0.04,
    annualInflation: 0.05,
    targetPriceShockPct: 0.05,
    monthlyTopUpDeltaPaise: 0,
    delayMonths: 0,
    whyItMatters: "Near a deadline, protecting capital matters more than chasing extra upside.",
  },
  {
    id: "market_rally_25",
    label: "Market Rally (+25% upside boost)",
    category: "market",
    summary: "Models a strong rally bringing your target closer — tempting you to stay risky.",
    annualReturn: 0.12,
    annualInflation: 0.05,
    targetPriceShockPct: 0,
    monthlyTopUpDeltaPaise: 0,
    delayMonths: 0,
    whyItMatters: "Once close to your goal, shifting gains to safer debt locks in the purchase date.",
  },
  {
    id: "inflation_shock",
    label: "Inflation Shock (+10% Y1 price spike)",
    category: "macro",
    summary: "Goal price jumps faster than expected (e.g., Year 1 +10% instead of +5%).",
    annualReturn: 0.07,
    annualInflation: 0.075,
    targetPriceShockPct: 0,
    monthlyTopUpDeltaPaise: 0,
    delayMonths: 0,
    whyItMatters: "Static calculators miss rising sticker prices, leaving a surprise gap on purchase day.",
  },
  {
    id: "repo_cut_50bps",
    label: "RBI Repo Cut (−0.5% debt yield)",
    category: "macro",
    summary: "Repo rate drops 50 bps, reducing expected FD/debt return from 7.0% to 6.5%.",
    annualReturn: 0.065,
    annualInflation: 0.05,
    targetPriceShockPct: 0,
    monthlyTopUpDeltaPaise: 0,
    delayMonths: 0,
    whyItMatters: "Helps spot when doing nothing or a tiny top-up is calmer than reacting emotionally.",
  },
  {
    id: "salary_raise",
    label: "Salary Raise (+₹2,000/mo to goal)",
    category: "income",
    summary: "You direct ₹2,000/month from a raise toward your goal (keeping buffer separate).",
    annualReturn: 0.07,
    annualInflation: 0.05,
    targetPriceShockPct: 0,
    monthlyTopUpDeltaPaise: 2_000_00,
    delayMonths: 0,
    whyItMatters: "Small surplus upgrades often outperform taking extra market risk.",
  },
  {
    id: "timeline_extension",
    label: "Extend Deadline (+4 months)",
    category: "income",
    summary: "Gives your goal 4 extra months to ease monthly pressure without extra risk.",
    annualReturn: 0.07,
    annualInflation: 0.05,
    targetPriceShockPct: 0,
    monthlyTopUpDeltaPaise: 0,
    delayMonths: 4,
    whyItMatters: "Delaying slightly can turn a 'not feasible' goal into a calm, comfortable plan.",
  },
  {
    id: "job_loss_2m",
    label: "Job Loss (2-month pause)",
    category: "income",
    summary: "Models pausing contributions for 2 months during a 24-month plan without raiding your emergency fund.",
    annualReturn: 0.07,
    annualInflation: 0.05,
    targetPriceShockPct: 0,
    monthlyTopUpDeltaPaise: -25000,
    delayMonths: 2,
    whyItMatters: "Extending the deadline by 2 months keeps the plan calm without taking risky bets to catch up.",
  },
];
