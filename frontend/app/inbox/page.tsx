"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, ApiClientError } from "../../lib/api.ts";
import type { GoalDTO, RecommendationDTO } from "../../lib/api.ts";
import { formatDate, formatINR } from "../../lib/format.ts";

type FilterStatus = "all" | "pending" | "approved" | "rejected";

export default function DecisionInboxPage() {
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [recommendations, setRecommendations] = useState<RecommendationDTO[]>([]);
  const [goals, setGoals] = useState<GoalDTO[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, 0 | 1>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [recRes, goalsRes] = await Promise.all([
        api.listRecommendations(filter === "all" ? undefined : { status: filter }),
        api.listGoals(),
      ]);
      setRecommendations(recRes.recommendations);
      setGoals(goalsRes.goals);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setUnauth(true);
      } else {
        setError("Could not load your Decision Inbox right now.");
      }
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleApprove(rec: RecommendationDTO) {
    setError(null);
    setNotice(null);
    setBusyId(rec.id);
    try {
      const optionIndex = selectedOptions[rec.id] ?? 0;
      const reason = reasons[rec.id]?.trim() || "Approved in Decision Inbox";
      const res = await api.approveRecommendation(rec.id, { optionIndex, reason });
      setNotice(
        `Approved Option ${optionIndex + 1}. Created immutable Plan Version v${res.planVersion.version}.`,
      );
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not approve recommendation.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(rec: RecommendationDTO) {
    setError(null);
    setNotice(null);
    setBusyId(rec.id);
    try {
      const reason = reasons[rec.id]?.trim() || "Rejected in Decision Inbox";
      await api.rejectRecommendation(rec.id, { reason });
      setNotice("Recommendation rejected. Your active plan was NOT changed.");
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not reject recommendation.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <main className="container">
        <p className="muted">Loading your Decision Inbox…</p>
      </main>
    );
  }

  if (unauth) {
    return (
      <main className="container-narrow">
        <div className="card">
          <span className="eyebrow">Decision Inbox</span>
          <h1 className="page-title">Explicit approval, every time</h1>
          <p className="muted" style={{ marginBottom: "1.25rem" }}>
            Log in to review, compare, approve, or reject AI recommendations for your goals. Plans
            never change without your consent.
          </p>
          <div className="row">
            <Link href="/auth" className="btn btn-primary">
              Log in or sign up
            </Link>
            <Link href="/simulator" className="btn btn-secondary">
              Try What-If Simulator (no login)
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const pendingCount = recommendations.filter((r) => r.status === "pending").length;

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Decision Inbox</span>
          <h1 className="page-title">Review & approve plan changes</h1>
          <p className="muted">
            WAYPOINT assists — never decides silently. Approving appends an immutable version to
            Plan History; rejecting keeps your current plan intact.
          </p>
        </div>
        <div className="row">
          <Link href="/simulator" className="btn btn-secondary">
            Open What-If Simulator
          </Link>
          <Link href="/dashboard" className="btn btn-secondary">
            Dashboard
          </Link>
        </div>
      </div>

      {/* Filter pills */}
      <div className="row" style={{ marginBottom: "1.25rem" }}>
        {(["all", "pending", "approved", "rejected"] as FilterStatus[]).map((status) => (
          <button
            key={status}
            type="button"
            className={`btn btn-sm ${filter === status ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setFilter(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
            {status === "pending" && filter === "all" && pendingCount > 0 ? ` (${pendingCount})` : ""}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {recommendations.length === 0 ? (
        <div className="card">
          <h3>No {filter === "all" ? "" : `${filter} `}recommendations</h3>
          <p className="muted" style={{ margin: 0 }}>
            You&apos;re all caught up. Whenever a goal faces a macro shift or re-plan suggestion,
            it will appear here for your explicit approval.
          </p>
        </div>
      ) : (
        <div className="stack">
          {recommendations.map((rec) => {
            const goalName = goals.find((g) => g.id === rec.goalId)?.name ?? "Goal";
            const chosenIdx = selectedOptions[rec.id] ?? 0;
            const isPending = rec.status === "pending";
            const isBusy = busyId === rec.id;

            return (
              <article key={rec.id} className="card">
                <div className="row-between">
                  <div>
                    <span className="badge badge-primary" style={{ marginRight: "0.45rem" }}>
                      {goalName}
                    </span>
                    <strong style={{ fontSize: "1.1rem" }}>{rec.details.whatHappened}</strong>
                  </div>
                  <span className={`badge badge-${rec.status}`}>
                    {rec.status}
                  </span>
                </div>

                <p className="muted" style={{ margin: "0.5rem 0 0.9rem" }}>
                  <strong>Why it matters:</strong> {rec.details.whyItMatters}
                </p>

                {/* Options */}
                <div className="grid-2" style={{ marginBottom: "1rem" }}>
                  {rec.details.options.map((opt, idx) => {
                    const optIndex = idx as 0 | 1;
                    const isSelected = isPending
                      ? chosenIdx === optIndex
                      : rec.approvedOptionIndex === optIndex;

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!isPending}
                        onClick={() => setSelectedOptions((prev) => ({ ...prev, [rec.id]: optIndex }))}
                        className={`choice-card${isSelected ? " selected" : ""}`}
                        style={{ cursor: isPending ? "pointer" : "default" }}
                      >
                        <div className="row-between" style={{ width: "100%" }}>
                          <strong>
                            Option {idx + 1}: {opt.label}
                          </strong>
                          <span className="badge badge-neutral">
                            {formatINR(opt.monthly)}/mo × {opt.months}m
                          </span>
                        </div>
                        <span className="field-hint">{opt.why}</span>
                        {opt.risks.length > 0 && (
                          <span className="field-hint" style={{ color: "var(--warning)" }}>
                            Risk: {opt.risks.join(" · ")}
                          </span>
                        )}
                        {opt.assumptions.length > 0 && (
                          <span className="field-hint">
                            Assumptions: {opt.assumptions.join(" · ")}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {isPending ? (
                  <>
                    <div className="field" style={{ marginBottom: "0.75rem" }}>
                      <label htmlFor={`reason-${rec.id}`}>Optional note (logged to audit history)</label>
                      <input
                        id={`reason-${rec.id}`}
                        className="input"
                        maxLength={500}
                        placeholder="e.g. Keeps my purchase date safe without extra equity risk"
                        value={reasons[rec.id] ?? ""}
                        onChange={(e) => setReasons((prev) => ({ ...prev, [rec.id]: e.target.value }))}
                      />
                    </div>
                    <div className="row-between">
                      <div className="row">
                        <button
                          type="button"
                          className="btn btn-accent btn-sm"
                          disabled={isBusy}
                          onClick={() => handleApprove(rec)}
                        >
                          {isBusy ? "Saving…" : `Approve Option ${chosenIdx + 1}`}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={isBusy}
                          onClick={() => handleReject(rec)}
                        >
                          Reject
                        </button>
                      </div>
                      <Link href={`/goals/${rec.goalId}`} className="muted" style={{ fontSize: "0.84rem" }}>
                        View plan history →
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="row-between">
                    <span className="muted" style={{ fontSize: "0.86rem" }}>
                      {rec.decisionReason ? `Note: "${rec.decisionReason}"` : "Decision recorded"}
                      {rec.decidedAt ? ` · ${formatDate(rec.decidedAt)}` : ""}
                    </span>
                    <Link href={`/goals/${rec.goalId}`} className="btn btn-secondary btn-sm">
                      View plan history
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <p className="disclaimer">
        Every approval creates an immutable entry in <code>plan_versions</code> and records your
        consent in <code>audit_logs</code>. Educational guidance only — not SEBI-regulated
        investment advice.
      </p>
    </main>
  );
}
