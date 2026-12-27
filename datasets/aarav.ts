// Fictional PMx 2027 Round 1 required sample user (Aarav, 23, Indore).
// All monetary amounts are whole safe-integer paise (1 rupee = 100 paise).
// Separate emergency fund is kept intact and not allocated to this goal.

export const aarav = {
  id: "aarav",
  name: "Aarav",
  age: 23,
  city: "Indore",
  occupation: "Sales Executive",
  monthlyIncome: 35_000_00,
  surplus: 3_000_00, // Explicitly available monthly addition for the bike goal
  emergencyFundNote: "Separate emergency fund kept intact outside this goal.",
  goals: [
    {
      id: "bike",
      name: "Bike",
      target: 1_20_000_00, // Today's cost: ₹1,20,000
      saved: 40_000_00, // Already saved: ₹40,000
      months: 24,
      priority: 1,
      expectedInflationAnnual: 0.05, // ₹1,32,300 at month 24
    },
  ],
  benchmarkOptions: [
    { id: "savings", label: "Savings account", annualReturn: 0.03, risk: "low" as const },
    { id: "debt", label: "Debt mutual fund", annualReturn: 0.07, risk: "low" as const },
    { id: "equity", label: "Equity mutual fund", annualReturn: null, risk: "high" as const, note: "Market-dependent; not fixed" },
  ],
};
