"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ApiClientError } from "../../lib/api.ts";
import type { GoalDTO, GoalStatusDTO } from "../../lib/api.ts";
import GoalTimeline from "../../components/GoalTimeline.tsx";
import {
  formatDate,
  formatINR,
  futureDateISO,
  GOAL_CATEGORY_LABELS,
  monthsFromToday,
  paiseToRupeesInput,
  rupeesToPaise,
} from "../../lib/format.ts";

export default function GoalsPage() {
  const [goals, setGoals] = useState<GoalDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Create / Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [targetRs, setTargetRs] = useState("");
  const [savedRs, setSavedRs] = useState("0");
  const [targetDate, setTargetDate] = useState(() => futureDateISO(18));
  const [priority, setPriority] = useState("1");
  const [category, setCategory] = useState("general");
  const [status, setStatus] = useState<GoalStatusDTO>("active");
  const [submitting, setSubmitting] = useState(false);

  async function loadGoals() {
    setError(null);
    try {
      const res = await api.listGoals();
      setGoals(res.goals);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setUnauth(true);
      } else {
        setError("Could not load goals.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGoals();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setTargetRs("");
    setSavedRs("0");
    setTargetDate(futureDateISO(18));
    setPriority(String(goals.length + 1));
    setCategory("general");
    setStatus("active");
  }

  function startEdit(goal: GoalDTO) {
    setEditingId(goal.id);
    setName(goal.name);
    setTargetRs(paiseToRupeesInput(goal.target));
    setSavedRs(paiseToRupeesInput(goal.saved));
    setTargetDate(goal.targetDate);
    setPriority(String(goal.priority));
    setCategory(goal.category || "general");
    setStatus(goal.status || "active");
    setError(null);
    setSuccess(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const target = rupeesToPaise(targetRs);
    const saved = rupeesToPaise(savedRs);
    if (target <= 0) {
      setError("Target amount must be greater than ₹0.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        target,
        saved,
        targetDate,
        priority: Math.max(1, Math.floor(Number(priority) || 1)),
        category,
        status,
      };
      if (editingId) {
        await api.updateGoal(editingId, payload);
        setSuccess(`Updated "${payload.name}".`);
      } else {
        await api.createGoal(payload);
        setSuccess(`Added goal "${payload.name}".`);
      }
      resetForm();
      await loadGoals();
    } catch (err) {
      if (err instanceof ApiClientError) {
        const detail = err.details?.[0]?.message;
        setError(detail ? `${err.message}: ${detail}` : err.message);
      } else {
        setError("Could not save goal.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(goal: GoalDTO) {
    setError(null);
    setSuccess(null);
    try {
      await api.deleteGoal(goal.id);
      setSuccess(`Deleted "${goal.name}".`);
      if (editingId === goal.id) resetForm();
      await loadGoals();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not delete goal.");
    }
  }

  if (loading) {
    return (
      <main className="container">
        <p className="muted">Loading your goals…</p>
      </main>
    );
  }

  if (unauth) {
    return (
      <main className="container-narrow">
        <div className="card">
          <h2>Sign in to manage goals</h2>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            Create, prioritise, and track your real-life financial goals privately.
          </p>
          <div className="row">
            <Link href="/auth" className="btn btn-primary">
              Log in or sign up
            </Link>
            <Link href="/demo" className="btn btn-secondary">
              Try login-free demo
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Goal Management</span>
          <h1 className="page-title">Your life goals</h1>
          <p className="muted">
            Lower priority number = funded first (Priority 1 is most important).
          </p>
        </div>
        <Link href="/dashboard" className="btn btn-secondary">
          Back to dashboard
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="grid-2" style={{ alignItems: "start" }}>
        <form className="card" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit goal" : "Add a new goal"}</h2>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            Enter today&apos;s cost in ₹. Your saved balance is tracked explicitly per goal.
          </p>

          <div className="field">
            <label htmlFor="goal-name">Goal name</label>
            <input
              id="goal-name"
              className="input"
              required
              maxLength={80}
              placeholder="e.g. Bike, Camera, Laptop, Rent deposit"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="goal-target">Target cost today (₹)</label>
              <input
                id="goal-target"
                className="input"
                type="number"
                required
                min={1}
                step="any"
                placeholder="120000"
                value={targetRs}
                onChange={(e) => setTargetRs(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="goal-saved">Already saved for this goal (₹)</label>
              <input
                id="goal-saved"
                className="input"
                type="number"
                required
                min={0}
                step="any"
                value={savedRs}
                onChange={(e) => setSavedRs(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="goal-date">Target date</label>
              <input
                id="goal-date"
                className="input"
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="goal-priority">Priority (1 = highest)</label>
              <input
                id="goal-priority"
                className="input"
                type="number"
                required
                min={1}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="goal-category">Category</label>
              <select
                id="goal-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {Object.entries(GOAL_CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="goal-status">Status</label>
              <select
                id="goal-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as GoalStatusDTO)}
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="achieved">Achieved</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="row" style={{ marginTop: "0.5rem" }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving…" : editingId ? "Save changes" : "Add goal"}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel edit
              </button>
            )}
          </div>
        </form>

        <div className="stack">
          {goals.length === 0 ? (
            <div className="card">
              <h3>No goals yet</h3>
              <p className="muted">
                Add your first life goal on the left — a laptop, a bike, a trip, or an emergency
                deposit.
              </p>
            </div>
          ) : (
            goals.map((g, idx) => {
              const months = monthsFromToday(g.targetDate);
              const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
              return (
                <div key={g.id} className="card">
                  <div className="row-between">
                    <div>
                      <span className="badge badge-primary" style={{ marginRight: "0.45rem" }}>
                        P{g.priority}
                      </span>
                      <strong style={{ fontSize: "1.08rem" }}>{g.name}</strong>
                    </div>
                    <span className={`badge badge-${g.status}`}>{g.status}</span>
                  </div>

                  <div className="muted" style={{ marginTop: "0.4rem" }}>
                    {formatINR(g.saved)} saved of {formatINR(g.target)} ({pct}%) · Due{" "}
                    {formatDate(g.targetDate)} ({months} mo)
                  </div>

                  <GoalTimeline
                    name={g.name}
                    months={months}
                    saved={g.saved}
                    target={g.target}
                    color={idx % 2 === 0 ? "var(--laptop)" : "var(--trip)"}
                  />

                  <div className="row" style={{ marginTop: "1rem" }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(g)}>
                      Edit
                    </button>
                    <Link href={`/goals/${g.id}`} className="btn btn-secondary btn-sm">
                      Plan history
                    </Link>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(g)}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
