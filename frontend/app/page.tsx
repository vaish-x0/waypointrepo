import Link from "next/link";
import { planGoals } from "../../finance_engine/engine.ts";
import { asha } from "../../datasets/asha.ts";
import GoalTimeline from "../components/GoalTimeline.tsx";
import { formatINR, STATUS_LABELS } from "../lib/format.ts";

const EXPLORE_TRACKS = [
  {
    href: "/demo",
    title: "Live Demo",
    detail: "Aarav & Asha sample plans",
  },
  {
    href: "/simulator",
    title: "What-If Simulator",
    detail: "Market dips, inflation & pauses",
  },
  {
    href: "/intelligence",
    title: "Intelligence Hub",
    detail: "AI Q&A, regret & butterfly tools",
  },
  {
    href: "/markets",
    title: "Markets",
    detail: "Gold, crypto safety & FX",
  },
  {
    href: "/play",
    title: "Waypoint Play",
    detail: "Stories, escape rooms & circles",
  },
  {
    href: "/planner",
    title: "Life Planner",
    detail: "Crisis room, DNA & autopilot",
  },
] as const;

function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="7" stroke="var(--success)" strokeWidth="1.5" />
      <path
        d="M5.2 8.1L7.1 10L11 6.1"
        stroke="var(--success)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HomePage() {
  const plan = planGoals(asha.goals, asha.surplus, { annualReturn: 0, annualInflation: 0 });
  const totalMonthly = plan.reduce((sum, g) => sum + g.monthly, 0);

  return (
    <main className="container">
      <div className="hero-split">
        <div>
          <span className="eyebrow">Goal-First Financial Life Planner</span>
          <h1 className="hero-title">Plan your money around the life you want.</h1>
          <p className="lead" style={{ marginBottom: "1.65rem" }}>
            Waypoint turns concrete goals — a laptop, a bike, a trip, or a flat deposit — into
            exact, inflation-aware monthly plans with plain-language AI explanations and explicit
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
          <div className="row" style={{ marginTop: "1.35rem", gap: "1.2rem" }}>
            <span className="row muted" style={{ gap: "0.4rem" }}>
              <CheckIcon />
              Exact whole-paise math
            </span>
            <span className="row muted" style={{ gap: "0.4rem" }}>
              <CheckIcon />
              Zero LLM arithmetic
            </span>
            <span className="row muted" style={{ gap: "0.4rem" }}>
              <CheckIcon />
              User-approved changes only
            </span>
          </div>
        </div>

        <div className="card">
          <div className="row-between" style={{ marginBottom: "0.85rem" }}>
            <div>
              <div className="stat-label">Sample plan · {asha.name}</div>
              <div className="stat-value tabular">Set aside {formatINR(totalMonthly)}/mo</div>
            </div>
            <span className="badge badge-neutral glass-surface">0% return preview</span>
          </div>

          <div className="stack" style={{ marginTop: "1.25rem", gap: "1.35rem" }}>
            {plan.map((g, idx) => (
              <div key={g.id}>
                <div className="row-between">
                  <strong>{g.name}</strong>
                  <span className={`badge badge-${g.status}`}>{STATUS_LABELS[g.status]}</span>
                </div>
                <div className="muted tabular" style={{ marginTop: "0.2rem" }}>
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

      {/* Editorial 3-step value proposition */}
      <section className="grid-3" style={{ marginTop: "0.5rem" }}>
        <div className="card">
          <div className="stat-label">01 · Surplus Clarity</div>
          <h3>Know your real surplus</h3>
          <p className="muted" style={{ margin: 0 }}>
            Guided onboarding separates income, expenses, EMIs, and your emergency buffer so you
            never over-commit your salary.
          </p>
        </div>
        <div className="card">
          <div className="stat-label">02 · Honest Trade-Offs</div>
          <h3>Compare two honest plans</h3>
          <p className="muted" style={{ margin: 0 }}>
            See <strong>Priority-First</strong> vs <strong>Balanced Proportional</strong> funding
            side-by-side — including shortfalls when money is tight.
          </p>
        </div>
        <div className="card">
          <div className="stat-label">03 · Explicit Approval</div>
          <h3>Stay in control</h3>
          <p className="muted" style={{ margin: 0 }}>
            Nothing changes silently. Review every recommendation with its risks and assumptions
            before approving it into your immutable plan history.
          </p>
        </div>
      </section>

      {/* Compact Explore Waypoint quick-launch strip */}
      <section className="card" style={{ marginTop: "1.25rem" }}>
        <div className="row-between" style={{ marginBottom: "0.85rem" }}>
          <div>
            <div className="stat-label" style={{ marginBottom: "0.15rem" }}>
              Explore Waypoint
            </div>
            <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Jump into any login-free workspace</h2>
          </div>
          <span className="badge badge-primary">Zero login required</span>
        </div>
        <div className="grid-3">
          {EXPLORE_TRACKS.map((track) => (
            <Link key={track.href} href={track.href} className="card-subtle">
              <div className="row-between">
                <strong>{track.title}</strong>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                    stroke="var(--primary)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="muted" style={{ fontSize: "0.84rem", marginTop: "0.2rem" }}>
                {track.detail}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <p className="disclaimer">
        Sample preview uses fictional data ({asha.name}) and assumes 0% investment return and 0%
        inflation. All projections on Waypoint are educational and illustrative — not forecasts,
        guaranteed returns, or SEBI-regulated investment advice.
      </p>
    </main>
  );
}
