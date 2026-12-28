"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { monthlyNeeded, planGoals } from "../../../finance_engine/engine.ts";
import { aarav } from "../../../datasets/aarav.ts";
import { asha } from "../../../datasets/asha.ts";
import GoalTimeline from "../../components/GoalTimeline.tsx";
import { formatINR, STATUS_LABELS } from "../../lib/format.ts";

// PMx 2027 benchmark persona (Aarav, 23, Indore) sourced from datasets/aarav.ts.
const AARAV_DEMO = {
  id: aarav.id,
  name: "Aarav (PMx 2027 Sample)",
  city: aarav.city,
  age: aarav.age,
  income: aarav.monthlyIncome,
  surplus: aarav.surplus,
  note: "Separate emergency fund kept intact. Target ₹1,20,000 today → ₹1,32,300 in 24 months at 5%/yr inflation.",
  goals: aarav.goals,
};

const ASHA_DEMO = {
  id: "asha",
  name: "Asha (Repo Sample)",
  city: "India",
  age: 24,
  income: 45_000_00,
  surplus: asha.surplus,
  note: "₹45,000 income − ₹25,000 expenses − ₹5,000 commitments − ₹3,000 buffer = ₹12,000/mo surplus.",
  goals: asha.goals,
};

const ASSUMPTION_OPTIONS = [
  { id: "debt", label: "Debt (7% annual return, 5% inflation)", annualReturn: 0.07, annualInflation: 0.05 },
  { id: "savings", label: "Savings (3% annual return, 5% inflation)", annualReturn: 0.03, annualInflation: 0.05 },
  { id: "zero", label: "Zero-growth (0% return, 0% inflation)", annualReturn: 0, annualInflation: 0 },
  { id: "shock", label: "Inflation Shock (7% debt, 7.5% avg inflation)", annualReturn: 0.07, annualInflation: 0.075 },
  { id: "cut", label: "Repo Cut −0.5% (6.5% debt, 5% inflation)", annualReturn: 0.065, annualInflation: 0.05 },
] as const;

export default function DemoPage() {
  const [personaId, setPersonaId] = useState<"aarav" | "asha">("aarav");
  const [assumptionId, setAssumptionId] = useState<string>("debt");

  const persona = personaId === "aarav" ? AARAV_DEMO : ASHA_DEMO;
  const assumption = ASSUMPTION_OPTIONS.find((a) => a.id === assumptionId) ?? ASSUMPTION_OPTIONS[0];

  const plan = useMemo(
    () =>
      planGoals(persona.goals, persona.surplus, {
        annualReturn: assumption.annualReturn,
        annualInflation: assumption.annualInflation,
      }),
    [persona, assumption],
  );

  const totalNeeded = plan.reduce((s, g) => s + g.monthly, 0);
  const gap = persona.surplus - totalNeeded;

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Login-Free Interactive Demo</span>
          <h1 className="page-title">Try Waypoint with sample data</h1>
          <p className="muted">
            Switch between <strong>Aarav</strong> (PMx 2027 benchmark) and <strong>Asha</strong>{" "}
            (repo sample), and toggle hypothetical scenarios powered by the live{" "}
            <code>finance_engine</code>.
          </p>
        </div>
        <div className="row">
          <Link href="/simulator" className="btn btn-secondary">
            Open What-If Simulator →
          </Link>
          <Link href="/auth?mode=signup" className="btn btn-primary">
            Create your own plan →
          </Link>
        </div>
      </div>

      {/* Controls */}
      <section className="card" style={{ marginBottom: "1.25rem" }}>
        <div className="grid-2">
          <div>
            <div className="stat-label" style={{ marginBottom: "0.45rem" }}>
              Sample persona
            </div>
            <div className="row">
              <button
                type="button"
                className={`btn btn-sm ${personaId === "aarav" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setPersonaId("aarav")}
              >
                Aarav (23 · Indore · Bike)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${personaId === "asha" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setPersonaId("asha")}
              >
                Asha (Laptop + Goa Trip)
              </button>
            </div>
            <p className="field-hint" style={{ marginTop: "0.55rem", marginBottom: 0 }}>
              {persona.note}
            </p>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="demo-assumption">Hypothetical scenario (assumptions)</label>
            <select
              id="demo-assumption"
              className="select"
              value={assumptionId}
              onChange={(e) => setAssumptionId(e.target.value)}
            >
              {ASSUMPTION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section className="grid-3" style={{ marginBottom: "1.25rem" }}>
        <div className="card">
          <div className="stat-label">Monthly Surplus Available</div>
          <div className="stat-value tabular" style={{ color: "var(--success)" }}>
            {formatINR(persona.surplus)}
          </div>
          <div className="stat-sub">{persona.name}</div>
        </div>
        <div className="card">
          <div className="stat-label">Total Required / Month</div>
          <div className="stat-value tabular">{formatINR(totalNeeded)}</div>
          <div className="stat-sub">Computed via exact paise engine</div>
        </div>
        <div className="card">
          <div className="stat-label">Monthly Gap / Headroom</div>
          <div className="stat-value tabular" style={{ color: gap >= 0 ? "var(--primary)" : "var(--danger)" }}>
            {formatINR(gap)}
          </div>
          <div className="stat-sub">
            {gap >= 0 ? "Can be funded without extra income" : "Top-up or timeline shift needed"}
          </div>
        </div>
      </section>

      {/* Goal cards */}
      <section className="stack" style={{ marginBottom: "1.5rem" }}>
        {plan.map((g, idx) => (
          <div key={g.id} className="card">
            <div className="row-between">
              <div>
                <span className="badge badge-primary" style={{ marginRight: "0.45rem" }}>
                  P{g.priority}
                </span>
                <strong style={{ fontSize: "1.15rem" }}>{g.name}</strong>
              </div>
              <span className={`badge badge-${g.status}`}>{STATUS_LABELS[g.status]}</span>
            </div>
            <div className="row-between" style={{ marginTop: "0.45rem" }}>
              <span className="muted">
                Required: <strong>{formatINR(g.monthly)}/mo</strong> for{" "}
                <strong>{g.months} months</strong>
              </span>
              <span className="muted">
                {formatINR(g.saved)} saved of {formatINR(g.target)} (today&apos;s cost)
              </span>
            </div>
            <GoalTimeline
              name={g.name}
              months={g.months}
              saved={g.saved}
              target={g.target}
              color={idx % 2 === 0 ? "var(--laptop)" : "var(--trip)"}
            />
          </div>
        ))}
      </section>

      {/* Side-by-side Asset Comparison (Aarav / Asha) */}
      <section className="card">
        <h2>Compare asset assumptions side-by-side (hypothetical)</h2>
        <p className="muted" style={{ marginBottom: "0.75rem" }}>
          See how the required monthly contribution shifts across Savings (3%) vs Debt (7%) at 5%
          inflation for {persona.name}.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Goal</th>
                <th>Horizon</th>
                <th>0% / 0% (Baseline)</th>
                <th>Savings 3% / 5% inf</th>
                <th>Debt 7% / 5% inf</th>
              </tr>
            </thead>
            <tbody>
              {persona.goals.map((g) => (
                <tr key={g.id}>
                  <td>
                    <strong>{g.name}</strong>
                  </td>
                  <td>{g.months} mo</td>
                  <td>{formatINR(monthlyNeeded(g, { annualReturn: 0, annualInflation: 0 }))}/mo</td>
                  <td>
                    {formatINR(monthlyNeeded(g, { annualReturn: 0.03, annualInflation: 0.05 }))}/mo
                  </td>
                  <td>
                    {formatINR(monthlyNeeded(g, { annualReturn: 0.07, annualInflation: 0.05 }))}/mo
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="disclaimer">
        <strong>Hypothetical Demo Mode:</strong> No login required and no data is saved. Figures
        are computed deterministically with nominal annual return ÷ 12 (monthly compounding) and
        effective annual inflation. Educational only — not investment advice or guaranteed returns.
      </p>
    </main>
  );
}
