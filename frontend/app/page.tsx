import Link from "next/link";
import { planGoals } from "../../finance_engine/engine.ts";
import { asha } from "../../datasets/asha.ts";
import GoalTimeline from "../components/GoalTimeline.tsx";
import { formatINR, STATUS_LABELS } from "../lib/format.ts";

export default function HomePage() {
  const plan = planGoals(asha.goals, asha.surplus, { annualReturn: 0, annualInflation: 0 });
  const totalMonthly = plan.reduce((sum, g) => sum + g.monthly, 0);

  return (
    <main className="container">
      <div className="hero-split">
        <div>
          <span className="eyebrow">Goal-First AI Financial Life Planner</span>
          <h1 className="hero-title">Plan your money around the life you want.</h1>
          <p className="lead" style={{ marginBottom: "1.6rem" }}>
            WAYPOINT turns concrete goals — a laptop, a bike, a camera, a trip, or a flat deposit —
            into exact, inflation-aware monthly plans with explainable AI guidance and explicit
            user approval before anything changes.
          </p>
          <div className="row">
            <Link href="/auth?mode=signup" className="btn btn-primary">
              Start planning free
            </Link>
            <Link href="/demo" className="btn btn-secondary">
              Explore live demo (no login)
            </Link>
          </div>
          <div className="row" style={{ marginTop: "1.25rem", gap: "1.1rem" }}>
            <span className="muted">✓ Exact whole-paise math</span>
            <span className="muted">✓ Zero LLM arithmetic</span>
            <span className="muted">✓ User-approved changes only</span>
          </div>
        </div>

        <div className="card">
          <div className="row-between" style={{ marginBottom: "0.75rem" }}>
            <div>
              <div className="stat-label">Sample plan · {asha.name}</div>
              <div className="stat-value">Set aside {formatINR(totalMonthly)}/mo</div>
            </div>
            <span className="badge badge-neutral">0% return preview</span>
          </div>

          <div className="stack" style={{ marginTop: "1.25rem", gap: "1.35rem" }}>
            {plan.map((g, idx) => (
              <div key={g.id}>
                <div className="row-between">
                  <strong>{g.name}</strong>
                  <span className={`badge badge-${g.status}`}>{STATUS_LABELS[g.status]}</span>
                </div>
                <div className="muted" style={{ marginTop: "0.2rem" }}>
                  {formatINR(g.monthly)}/month for {g.months} months · {formatINR(g.saved)} of{" "}
                  {formatINR(g.target)} saved
                </div>
                <GoalTimeline
                  name={g.name}
                  months={g.months}
                  saved={g.saved}
                  target={g.target}
                  color={idx === 0 ? "var(--laptop)" : "var(--trip)"}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="grid-3" style={{ marginTop: "1rem" }}>
        <div className="card">
          <h3>1. Know your real surplus</h3>
          <p className="muted">
            Guided onboarding separates income, expenses, EMIs, and your emergency buffer so you
            never over-commit your salary.
          </p>
        </div>
        <div className="card">
          <h3>2. Compare two honest plans</h3>
          <p className="muted">
            See <strong>Priority-First</strong> vs <strong>Balanced Proportional</strong> funding
            side-by-side — including shortfalls when money is tight.
          </p>
        </div>
        <div className="card">
          <h3>3. Stay in control</h3>
          <p className="muted">
            Nothing changes silently. Review every recommendation with its risks and assumptions
            before approving it into your immutable plan history.
          </p>
        </div>
      </section>

      <p className="disclaimer">
        Sample preview uses fictional data ({asha.name}) and assumes 0% investment return and 0%
        inflation. All projections on WAYPOINT are educational and illustrative — not forecasts,
        guaranteed returns, or SEBI-regulated investment advice.
      </p>
    </main>
  );
}
