"use client";

import { useMemo, useState } from "react";
import {
  compareMultiverseTimelines,
  GYM_DRILLS,
  scoreGymSession,
  type GymSessionResult,
} from "../../../../modules/play/index.ts";
import { formatINR, STATUS_LABELS } from "../../../lib/format.ts";
import styles from "../play.module.css";

type GymMultiverseTabProps = {
  onGymScored: (xpEarned: number) => void;
};

export default function GymMultiverseTab({ onGymScored }: GymMultiverseTabProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<GymSessionResult | null>(null);

  const timelines = useMemo(() => compareMultiverseTimelines(), []);

  function selectAnswer(drillId: string, optionId: string) {
    setAnswers((prev) => ({ ...prev, [drillId]: optionId }));
  }

  function submitQuiz() {
    const scored = scoreGymSession(answers);
    setResult(scored);
    onGymScored(scored.xpEarned);
  }

  function resetQuiz() {
    setAnswers({});
    setResult(null);
  }

  return (
    <div className="stack">
      {/* Feature #31: Financial Intelligence Gym */}
      <section className="card">
        <div className="row-between" style={{ marginBottom: "0.75rem" }}>
          <div>
            <span className="badge badge-primary">Financial Intelligence Gym</span>
            <h2 style={{ margin: "0.4rem 0 0.2rem" }}>Quick-Fire Money Drills</h2>
            <p className="muted" style={{ margin: 0 }}>
              Build intuition on inflation, debt vs. equity, panic exits, and emergency buffers.
            </p>
          </div>
          {result && (
            <span className="badge badge-comfortable">
              Score: {result.correctCount}/{result.totalQuestions} ({result.accuracyPct}%) · +
              {result.xpEarned} XP
            </span>
          )}
        </div>

        <div className="stack">
          {GYM_DRILLS.map((drill, idx) => {
            const picked = answers[drill.id];
            const breakdownItem = result?.breakdown.find((b) => b.drillId === drill.id);
            return (
              <div key={drill.id} className="card-subtle">
                <div className="row-between" style={{ marginBottom: "0.35rem" }}>
                  <span className="badge badge-primary">
                    Drill {idx + 1} · {drill.topic.replace("_", " ")}
                  </span>
                  <span className="muted" style={{ fontSize: "0.82rem" }}>
                    +{drill.xpReward} XP
                  </span>
                </div>
                <strong style={{ display: "block", marginBottom: "0.55rem" }}>
                  {drill.question}
                </strong>

                <div className="stack">
                  {drill.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`${styles.choiceBtn} ${
                        picked === opt.id ? styles.choiceBtnSelected : ""
                      }`}
                      onClick={() => selectAnswer(drill.id, opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {breakdownItem && (
                  <div
                    className={styles.clueBox}
                    style={{
                      marginTop: "0.65rem",
                      borderLeftColor: breakdownItem.correct
                        ? "var(--success)"
                        : "var(--danger)",
                    }}
                  >
                    <strong>{breakdownItem.correct ? "Correct ✓" : "Review:"}</strong>{" "}
                    {breakdownItem.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="row" style={{ marginTop: "0.9rem" }}>
          <button type="button" className="btn btn-primary" onClick={submitQuiz}>
            Score My Drills
          </button>
          {result && (
            <button type="button" className="btn btn-secondary" onClick={resetQuiz}>
              Reset Drills
            </button>
          )}
        </div>
      </section>

      {/* Feature #34: Financial Multiverse */}
      <section className="card">
        <span className="badge badge-primary">Financial Multiverse</span>
        <h2 style={{ margin: "0.45rem 0 0.25rem" }}>3 Parallel Timelines (Same Goal, Different Habits)</h2>
        <p className="muted" style={{ marginBottom: "0.9rem" }}>
          Powered directly by <code>finance_engine/engine.ts</code> on Aarav&apos;s ₹1,20,000 bike
          goal over 24 months.
        </p>

        <div className="grid-3">
          {timelines.map((tl) => (
            <div key={tl.id} className="card-subtle" style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              <div className="row-between">
                <strong style={{ fontSize: "1rem" }}>{tl.label}</strong>
              </div>
              <span className={`badge badge-${tl.status === "achievable_within_horizon" ? "comfortable" : tl.status === "partially_affordable" ? "tight" : "not_feasible"}`}>
                {tl.status === "achievable_within_horizon"
                  ? "Achievable on time"
                  : tl.status === "partially_affordable"
                    ? STATUS_LABELS.tight
                    : STATUS_LABELS.not_feasible}
              </span>
              <p className="muted" style={{ margin: 0, fontSize: "0.86rem" }}>
                {tl.description}
              </p>

              <div className="stack" style={{ gap: "0.3rem", fontSize: "0.88rem" }}>
                <div className="row-between">
                  <span className="muted">Already saved:</span>
                  <strong>{formatINR(tl.goal.saved)}</strong>
                </div>
                <div className="row-between">
                  <span className="muted">Monthly surplus:</span>
                  <strong>{formatINR(tl.surplusPaise)}/mo</strong>
                </div>
                <div className="row-between">
                  <span className="muted">Engine required:</span>
                  <strong>{formatINR(tl.requiredMonthlyPaise)}/mo</strong>
                </div>
                <div className="row-between">
                  <span className="muted">Monthly gap:</span>
                  <strong
                    style={{
                      color: tl.monthlyGapPaise === 0 ? "var(--success)" : "var(--danger)",
                    }}
                  >
                    {formatINR(tl.monthlyGapPaise)}/mo
                  </strong>
                </div>
              </div>

              <div className={styles.clueBox} style={{ marginTop: "auto" }}>
                {tl.takeaway}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
