"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiClientError } from "../../../lib/api.ts";
import type { GoalDTO, PlanVersionDTO } from "../../../lib/api.ts";
import GoalTimeline from "../../../components/GoalTimeline.tsx";
import { formatDate, formatINR, monthsFromToday } from "../../../lib/format.ts";

export default function GoalPlanHistoryPage() {
  const params = useParams<{ id: string }>();
  const goalId = params?.id ?? "";

  const [goal, setGoal] = useState<GoalDTO | null>(null);
  const [versions, setVersions] = useState<PlanVersionDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!goalId) return;
    let active = true;
    async function load() {
      try {
        const [goalsRes, histRes] = await Promise.all([
          api.listGoals(),
          api.listPlanHistory(goalId),
        ]);
        if (!active) return;
        setGoal(goalsRes.goals.find((g) => g.id === goalId) ?? null);
        setVersions(histRes.versions);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 401) {
          setUnauth(true);
        } else if (err instanceof ApiClientError) {
          setError(err.message);
        } else {
          setError("Could not load plan history.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [goalId]);

  if (loading) {
    return (
      <main className="container">
        <p className="muted">Loading plan history…</p>
      </main>
    );
  }

  if (unauth) {
    return (
      <main className="container-narrow">
        <div className="card">
          <h2>Sign in to view plan history</h2>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            Your approved plan versions are private to your account.
          </p>
          <Link href="/auth" className="btn btn-primary">
            Log in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Immutable Plan History</span>
          <h1 className="page-title">{goal ? goal.name : "Goal Plan History"}</h1>
          <p className="muted">
            Every approved recommendation appends a permanent new version — previous versions are
            never overwritten.
          </p>
        </div>
        <div className="row">
          <Link href="/goals" className="btn btn-secondary">
            ← All goals
          </Link>
          <Link href="/dashboard" className="btn btn-secondary">
            Dashboard
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {goal && (
        <section className="card" style={{ marginBottom: "1.5rem" }}>
          <div className="row-between">
            <div>
              <span className="badge badge-primary" style={{ marginRight: "0.45rem" }}>
                P{goal.priority}
              </span>
              <strong>
                {formatINR(goal.saved)} saved of {formatINR(goal.target)}
              </strong>
            </div>
            <span className="muted">
              Target date: {formatDate(goal.targetDate)} ({monthsFromToday(goal.targetDate)} mo left)
            </span>
          </div>
          <GoalTimeline
            name={goal.name}
            months={monthsFromToday(goal.targetDate)}
            saved={goal.saved}
            target={goal.target}
          />
        </section>
      )}

      <section className="stack">
        {versions.length === 0 ? (
          <div className="card">
            <h3>No approved plan versions yet</h3>
            <p className="muted" style={{ margin: 0 }}>
              Once you approve a recommendation for this goal, each version and its reason will
              appear here chronologically.
            </p>
          </div>
        ) : (
          versions.map((v, idx) => {
            const selectedOption = v.details?.selectedOption as
              | { label?: string; monthly?: number; months?: number; why?: string }
              | undefined;
            return (
              <div key={v.id} className="card">
                <div className="row-between">
                  <div className="row">
                    <span className={`badge ${idx === 0 ? "badge-approved" : "badge-neutral"}`}>
                      Version {v.version}
                      {idx === 0 ? " · Current" : ""}
                    </span>
                    <strong>{v.reason}</strong>
                  </div>
                  <span className="muted" style={{ fontSize: "0.84rem" }}>
                    {formatDate(v.createdAt)}
                  </span>
                </div>

                {selectedOption && (
                  <div className="card-subtle" style={{ marginTop: "0.85rem" }}>
                    <div className="row-between">
                      <strong>{selectedOption.label || "Approved option"}</strong>
                      {typeof selectedOption.monthly === "number" && (
                        <span className="badge badge-primary">
                          {formatINR(selectedOption.monthly)}/mo
                          {typeof selectedOption.months === "number"
                            ? ` × ${selectedOption.months} mo`
                            : ""}
                        </span>
                      )}
                    </div>
                    {selectedOption.why && (
                      <p className="muted" style={{ margin: "0.4rem 0 0" }}>
                        {selectedOption.why}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </main>
  );
}
