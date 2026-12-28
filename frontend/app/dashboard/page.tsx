"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { monthlyNeeded, planGoals } from "../../../finance_engine/engine.ts";
import { api, ApiClientError, computeMonthlySurplus } from "../../lib/api.ts";
import type { AuthUserDTO, GoalDTO, ProfileDTO, RecommendationDTO } from "../../lib/api.ts";
import GoalTimeline from "../../components/GoalTimeline.tsx";
import { formatDate, formatINR, monthsFromToday, STATUS_LABELS } from "../../lib/format.ts";

const PRESETS = [
  { id: "debt", label: "Debt (7% return, 5% inflation)", annualReturn: 0.07, annualInflation: 0.05 },
  { id: "savings", label: "Savings (3% return, 5% inflation)", annualReturn: 0.03, annualInflation: 0.05 },
  { id: "zero", label: "Conservative (0% return, 0% inflation)", annualReturn: 0, annualInflation: 0 },
] as const;

export default function DashboardPage() {
  const [user, setUser] = useState<AuthUserDTO | null>(null);
  const [profile, setProfile] = useState<ProfileDTO | null>(null);
  const [goals, setGoals] = useState<GoalDTO[]>([]);
  const [pendingRecs, setPendingRecs] = useState<RecommendationDTO[]>([]);
  const [presetId, setPresetId] = useState<string>("debt");
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [planNotice, setPlanNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      try {
        const [meRes, profRes, goalsRes, recsRes] = await Promise.all([
          api.me(),
          api.getProfile(),
          api.listGoals(),
          api.listRecommendations({ status: "pending" }),
        ]);
        if (!active) return;
        setUser(meRes.user);
        setProfile(profRes.profile);
        setGoals(goalsRes.goals);
        setPendingRecs(recsRes.recommendations);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 401) {
          setUnauth(true);
        } else {
          setError("Could not load dashboard data. Please check your connection.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  async function handleGeneratePlan() {
    setError(null);
    setPlanNotice(null);
    setGenerating(true);
    try {
      const res = await api.generatePlan({
        assumptions: {
          annualReturn: preset.annualReturn,
          annualInflation: preset.annualInflation,
        },
        persistRecommendations: true,
      });
      const updated = await api.listRecommendations({ status: "pending" });
      setPendingRecs(updated.recommendations);
      setPlanNotice(
        `Generated ${res.createdRecommendations.length} pending recommendation(s) via ${
          res.plan.source === "ai" ? "grounded AI" : "deterministic fallback"
        }. Review and approve them in your Decision Inbox.`,
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not generate plan.");
    } finally {
      setGenerating(false);
    }
  }

  const surplusPaise = useMemo(() => (profile ? computeMonthlySurplus(profile) : 0), [profile]);
  const activeGoals = useMemo(() => goals.filter((g) => g.status === "active"), [goals]);

  const planned = useMemo(() => {
    const engineInputs = activeGoals.map((g) => ({
      id: g.id,
      name: g.name,
      target: g.target,
      saved: g.saved,
      months: monthsFromToday(g.targetDate),
      priority: g.priority,
    }));
    if (engineInputs.length === 0) return [];
    return planGoals(engineInputs, Math.max(0, surplusPaise), {
      annualReturn: preset.annualReturn,
      annualInflation: preset.annualInflation,
    });
  }, [activeGoals, surplusPaise, preset]);

  const totalRequiredPaise = planned.reduce((sum, g) => sum + g.monthly, 0);
  const gapPaise = surplusPaise - totalRequiredPaise;

  // Preview of proportional allocation (Plan B preview) using pure engine monthlyNeeded.
  const proportionalPreview = useMemo(() => {
    if (planned.length === 0 || totalRequiredPaise <= 0) return [];
    const budget = Math.max(0, Math.min(Math.max(0, surplusPaise), totalRequiredPaise));
    return planned.map((g) => {
      const share = g.monthly / totalRequiredPaise;
      return {
        id: g.id,
        name: g.name,
        required: g.monthly,
        allocated: Math.floor(budget * share),
      };
    });
  }, [planned, totalRequiredPaise, surplusPaise]);

  if (loading) {
    return (
      <main className="container">
        <p className="muted">Loading your dashboard…</p>
      </main>
    );
  }

  if (unauth) {
    return (
      <main className="container-narrow">
        <div className="card">
          <span className="eyebrow">Sign in required</span>
          <h1 className="page-title">Your personal goal dashboard</h1>
          <p className="muted" style={{ marginBottom: "1.25rem" }}>
            Log in to see your real surplus, active goals, plan comparisons, and pending
            recommendations — or explore the interactive demo without signing in.
          </p>
          <div className="row">
            <Link href="/auth" className="btn btn-primary">
              Log in or sign up
            </Link>
            <Link href="/demo" className="btn btn-secondary">
              Explore live demo (no login)
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const displayName = profile?.fullName || user?.fullName || user?.email?.split("@")[0] || "there";

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Goal Dashboard</span>
          <h1 className="page-title">Welcome back, {displayName}</h1>
          <p className="muted">
            Track your cash flow, active goal timelines, and pending decisions in one place.
          </p>
        </div>
        <div className="row">
          <Link href="/onboarding" className="btn btn-secondary">
            Edit profile
          </Link>
          <Link href="/goals" className="btn btn-primary">
            + Add / manage goals
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {planNotice && <div className="alert alert-success">{planNotice}</div>}

      {!profile && (
        <div className="alert alert-info row-between">
          <span>Complete your quick 3-step onboarding to unlock accurate surplus planning.</span>
          <Link href="/onboarding" className="btn btn-primary btn-sm">
            Complete onboarding →
          </Link>
        </div>
      )}

      {/* Top KPI cards */}
      <section className="grid-4" style={{ marginBottom: "1.25rem" }}>
        <div className="card">
          <div className="stat-label">Monthly Surplus</div>
          <div className="stat-value" style={{ color: surplusPaise >= 0 ? "var(--success)" : "var(--danger)" }}>
            {formatINR(surplusPaise)}
          </div>
          <div className="stat-sub">Available for goals / month</div>
        </div>

        <div className="card">
          <div className="stat-label">Required for Active Goals</div>
          <div className="stat-value">{formatINR(totalRequiredPaise)}</div>
          <div className="stat-sub">{activeGoals.length} active goal{activeGoals.length === 1 ? "" : "s"}</div>
        </div>

        <div className="card">
          <div className="stat-label">Monthly Headroom</div>
          <div className="stat-value" style={{ color: gapPaise >= 0 ? "var(--primary)" : "var(--danger)" }}>
            {formatINR(gapPaise)}
          </div>
          <div className="stat-sub">{gapPaise >= 0 ? "Unallocated surplus" : "Shortfall to close"}</div>
        </div>

        <div className="card">
          <div className="stat-label">Pending Decisions</div>
          <div className="stat-value" style={{ color: pendingRecs.length > 0 ? "var(--warning)" : "var(--ink)" }}>
            {pendingRecs.length}
          </div>
          <div className="stat-sub">Awaiting your approval</div>
        </div>
      </section>

      {/* Assumptions selector */}
      <section className="card" style={{ marginBottom: "1.25rem" }}>
        <div className="row-between">
          <div>
            <h2 style={{ fontSize: "1.05rem" }}>Planning assumptions (preview)</h2>
            <p className="muted" style={{ margin: 0 }}>
              Calculations run directly via <code>finance_engine</code> using your chosen preset.
              Assumptions are illustrative, never guaranteed.
            </p>
          </div>
          <div className="row">
            <select
              className="select"
              style={{ maxWidth: "290px" }}
              aria-label="Planning assumption preset"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={generating || !profile || activeGoals.length === 0}
              onClick={handleGeneratePlan}
            >
              {generating ? "Generating…" : "Generate AI Plan → Inbox"}
            </button>
          </div>
        </div>
      </section>

      {/* Active Goals */}
      <section style={{ marginBottom: "1.5rem" }}>
        <div className="row-between" style={{ marginBottom: "0.85rem" }}>
          <h2 style={{ margin: 0 }}>Active goal routes</h2>
          <Link href="/goals" className="muted" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Manage all goals →
          </Link>
        </div>

        {planned.length === 0 ? (
          <div className="card">
            <h3>No active goals yet</h3>
            <p className="muted" style={{ marginBottom: "1rem" }}>
              Add your first concrete goal (like a laptop, bike, or trip) to see your monthly
              waypoint route.
            </p>
            <Link href="/goals" className="btn btn-primary btn-sm">
              Create your first goal
            </Link>
          </div>
        ) : (
          <div className="stack">
            {planned.map((g, idx) => {
              const goalRow = activeGoals.find((x) => x.id === g.id);
              const inflatedPreview = monthlyNeeded(g, {
                annualReturn: preset.annualReturn,
                annualInflation: preset.annualInflation,
              });
              return (
                <div key={g.id} className="card">
                  <div className="row-between">
                    <div>
                      <span className="badge badge-primary" style={{ marginRight: "0.45rem" }}>
                        P{g.priority}
                      </span>
                      <strong style={{ fontSize: "1.12rem" }}>{g.name}</strong>
                    </div>
                    <span className={`badge badge-${g.status}`}>{STATUS_LABELS[g.status]}</span>
                  </div>

                  <div className="row-between" style={{ marginTop: "0.45rem" }}>
                    <span className="muted">
                      Set aside <strong>{formatINR(inflatedPreview)}/mo</strong> for{" "}
                      <strong>{g.months} months</strong>
                      {goalRow ? ` · Due ${formatDate(goalRow.targetDate)}` : ""}
                    </span>
                    <span className="muted">
                      {formatINR(g.saved)} / {formatINR(g.target)} (today&apos;s cost)
                    </span>
                  </div>

                  <GoalTimeline
                    name={g.name}
                    months={g.months}
                    saved={g.saved}
                    target={g.target}
                    color={idx % 2 === 0 ? "var(--laptop)" : "var(--trip)"}
                  />

                  <div className="row" style={{ marginTop: "0.95rem" }}>
                    <Link href={`/goals/${g.id}`} className="btn btn-secondary btn-sm">
                      View plan history
                    </Link>
                    <Link href="/goals" className="btn btn-secondary btn-sm">
                      Edit goal
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Two-Plan comparison preview */}
      {planned.length > 0 && (
        <section className="card" style={{ marginBottom: "1.5rem" }}>
          <div className="row-between" style={{ marginBottom: "0.75rem" }}>
            <div>
              <h2>Two-plan comparison preview</h2>
              <p className="muted" style={{ margin: 0 }}>
                Compare funding goals in priority order vs splitting your surplus proportionally.
              </p>
            </div>
            <span className="badge badge-neutral">Preview · Pending B&apos;s AI bridge</span>
          </div>

          <div className="grid-2">
            <div className="card-subtle">
              <h3>Plan A — Priority-First</h3>
              <p className="muted" style={{ marginTop: 0 }}>
                Funds Priority 1 fully before allocating leftover surplus to later goals.
              </p>
              <div className="stack" style={{ gap: "0.45rem" }}>
                {(() => {
                  let rem = Math.max(0, surplusPaise);
                  return planned.map((g) => {
                    const alloc = Math.min(g.monthly, rem);
                    rem -= alloc;
                    return (
                      <div key={g.id} className="row-between" style={{ fontSize: "0.92rem" }}>
                        <span>
                          P{g.priority} · {g.name}
                        </span>
                        <strong>
                          {formatINR(alloc)} / {formatINR(g.monthly)}
                        </strong>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            <div className="card-subtle">
              <h3>Plan B — Balanced Proportional</h3>
              <p className="muted" style={{ marginTop: 0 }}>
                Shares available surplus across all active goals based on their required share.
              </p>
              <div className="stack" style={{ gap: "0.45rem" }}>
                {proportionalPreview.map((row) => (
                  <div key={row.id} className="row-between" style={{ fontSize: "0.92rem" }}>
                    <span>{row.name}</span>
                    <strong>
                      {formatINR(row.allocated)} / {formatINR(row.required)}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Pending recommendations summary */}
      <section className="card">
        <div className="row-between" style={{ marginBottom: "0.75rem" }}>
          <div>
            <h2>Pending recommendations</h2>
            <p className="muted" style={{ margin: 0 }}>
              Plans never change without your explicit approval in the Decision Inbox.
            </p>
          </div>
          <span className={`badge ${pendingRecs.length > 0 ? "badge-pending" : "badge-neutral"}`}>
            {pendingRecs.length} pending
          </span>
        </div>

        {pendingRecs.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            You&apos;re all caught up — no pending plan changes right now.
          </p>
        ) : (
          <div className="stack">
            {pendingRecs.map((rec) => {
              const goalName = goals.find((g) => g.id === rec.goalId)?.name ?? "Goal";
              return (
                <div key={rec.id} className="card-subtle">
                  <div className="row-between">
                    <strong>{goalName}: {rec.details.whatHappened}</strong>
                    <span className="badge badge-pending">Pending approval</span>
                  </div>
                  <p className="muted" style={{ margin: "0.35rem 0 0" }}>
                    {rec.details.whyItMatters}
                  </p>
                  <div className="row" style={{ marginTop: "0.6rem" }}>
                    {rec.details.options.map((opt, i) => (
                      <span key={i} className="badge badge-primary">
                        Option {i + 1}: {opt.label} ({formatINR(opt.monthly)}/mo)
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <p className="disclaimer">
        WAYPOINT calculates required monthly amounts deterministically in whole paise. All projected
        returns and inflation rates are illustrative assumptions — not forecasts or SEBI-regulated
        investment advice.
      </p>
    </main>
  );
}
