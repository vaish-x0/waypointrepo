"use client";

import { useState } from "react";
import {
  DETECTIVE_CASES,
  ESCAPE_CHALLENGES,
  evaluateDetectiveVerdict,
  getEscapeRoomStatuses,
  resolveEscapeChallenge,
  validateEscapeRoomAnswer,
  type EscapeResolution,
  type PlayProgressState,
  type PlayTag,
} from "../../../../modules/play/index.ts";
import { formatINR } from "../../../lib/format.ts";
import styles from "../play.module.css";

type ChallengesTabProps = {
  progress: PlayProgressState;
  onEscapeResolved: (xpAwarded: number, tag: PlayTag, escaped: boolean) => void;
  onRoomSolved: (roomId: string, xpAwarded: number) => void;
  onCaseSolved: (caseId: string, xpAwarded: number, correct: boolean) => void;
};

export default function ChallengesTab({
  progress,
  onEscapeResolved,
  onRoomSolved,
  onCaseSolved,
}: ChallengesTabProps) {
  // #27 Escape Challenge state
  const [challengeId, setChallengeId] = useState(ESCAPE_CHALLENGES[0].id);
  const [escapeResult, setEscapeResult] = useState<EscapeResolution | null>(null);
  const activeChallenge =
    ESCAPE_CHALLENGES.find((c) => c.id === challengeId) ?? ESCAPE_CHALLENGES[0];

  // #37 Escape Rooms state
  const roomStatuses = getEscapeRoomStatuses(progress.solvedRoomIds);
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [roomFeedback, setRoomFeedback] = useState<
    Record<string, { correct: boolean; message: string }>
  >({});

  // #33 Money Detective state
  const [caseId, setCaseId] = useState(DETECTIVE_CASES[0].id);
  const [revealedClues, setRevealedClues] = useState<Record<string, number>>({
    [DETECTIVE_CASES[0].id]: 1,
  });
  const [caseResult, setCaseResult] = useState<{
    correct: boolean;
    explanation: string;
    xpAwarded: number;
  } | null>(null);
  const activeCase = DETECTIVE_CASES.find((c) => c.id === caseId) ?? DETECTIVE_CASES[0];
  const clueCount = revealedClues[activeCase.id] ?? 1;

  function handleEscapeChoice(actionId: string) {
    const action = activeChallenge.actions.find((a) => a.id === actionId);
    const res = resolveEscapeChallenge(activeChallenge.id, actionId);
    setEscapeResult(res);
    onEscapeResolved(res.xpAwarded, action?.tag ?? "calm", res.escaped);
  }

  function handleRoomAnswer(roomId: string, choiceId: string) {
    const res = validateEscapeRoomAnswer(roomId, choiceId);
    setRoomFeedback((prev) => ({
      ...prev,
      [roomId]: {
        correct: res.correct,
        message: res.correct
          ? `Unlocked! ${res.explanation} (+${res.xpAwarded} XP)`
          : `Not quite — ${res.explanation}`,
      },
    }));
    if (res.correct) {
      onRoomSolved(roomId, res.xpAwarded);
    }
  }

  function handleVerdict(verdictId: string) {
    const res = evaluateDetectiveVerdict(activeCase.id, verdictId);
    setCaseResult({
      correct: res.correct,
      explanation: res.explanation,
      xpAwarded: res.xpAwarded,
    });
    onCaseSolved(activeCase.id, res.xpAwarded, res.correct);
  }

  return (
    <div className="stack">
      {/* Feature #27: Financial Escape Challenge */}
      <section className="card">
        <div className="row-between" style={{ marginBottom: "0.75rem" }}>
          <div>
            <span className="badge badge-primary">Financial Escape Challenge</span>
            <h2 style={{ margin: "0.4rem 0 0.2rem" }}>{activeChallenge.title}</h2>
            <p className="muted" style={{ margin: 0 }}>
              {activeChallenge.shockDescription}
            </p>
          </div>
          <div className="row">
            {ESCAPE_CHALLENGES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`btn btn-sm ${
                  c.id === activeChallenge.id ? "btn-primary" : "btn-secondary"
                }`}
                onClick={() => {
                  setChallengeId(c.id);
                  setEscapeResult(null);
                }}
              >
                {c.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-3" style={{ marginBottom: "0.85rem" }}>
          <div className="card-subtle">
            <div className="stat-label">Shocked Target</div>
            <strong>{formatINR(activeChallenge.shockedTargetPaise)}</strong>
          </div>
          <div className="card-subtle">
            <div className="stat-label">Shocked Monthly Surplus</div>
            <strong>{formatINR(activeChallenge.shockedSurplusPaise)}/mo</strong>
          </div>
          <div className="card-subtle">
            <div className="stat-label">Base Horizon</div>
            <strong>{activeChallenge.baseGoal.months} months</strong>
          </div>
        </div>

        <div className="stack">
          {activeChallenge.actions.map((action) => (
            <button
              key={action.id}
              type="button"
              className={`${styles.choiceBtn} ${
                escapeResult?.actionId === action.id ? styles.choiceBtnSelected : ""
              }`}
              onClick={() => handleEscapeChoice(action.id)}
            >
              <div>
                <strong>{action.label}</strong>
              </div>
              <div className="muted" style={{ fontSize: "0.85rem" }}>
                {action.description}
              </div>
            </button>
          ))}
        </div>

        {escapeResult && (
          <div
            className={styles.clueBox}
            style={{
              marginTop: "0.85rem",
              borderLeftColor: escapeResult.escaped ? "var(--success)" : "var(--danger)",
            }}
          >
            <div className="row-between" style={{ marginBottom: "0.35rem" }}>
              <strong>
                {escapeResult.escaped ? "Goal Rescued ✓" : "Shortfall Remains"}
              </strong>
              <span
                className={`badge ${
                  escapeResult.escaped ? "badge-comfortable" : "badge-not_feasible"
                }`}
              >
                +{escapeResult.xpAwarded} XP
              </span>
            </div>
            <p style={{ margin: "0 0 0.45rem" }}>{escapeResult.explanation}</p>
            <div className="muted" style={{ fontSize: "0.86rem" }}>
              Required: <strong>{formatINR(escapeResult.requiredMonthlyPaise)}/mo</strong> ·
              Resulting Surplus: <strong>{formatINR(escapeResult.resultingSurplusPaise)}/mo</strong>{" "}
              · Gap: <strong>{formatINR(escapeResult.monthlyGapPaise)}/mo</strong>
            </div>
          </div>
        )}
      </section>

      {/* Feature #37: Finance x Escape Rooms */}
      <section className="card">
        <span className="badge badge-primary">Finance × Escape Rooms</span>
        <h2 style={{ margin: "0.45rem 0 0.25rem" }}>Sequential Puzzle Vault</h2>
        <p className="muted" style={{ marginBottom: "0.9rem" }}>
          Solve each room&apos;s math or logic clue to unlock the next vault door.
        </p>

        <div className="stack">
          {roomStatuses.map((room) => {
            const fb = roomFeedback[room.id];
            const showHint = !!hintsOpen[room.id];
            return (
              <div key={room.id} className="card-subtle">
                <div className="row-between" style={{ marginBottom: "0.4rem" }}>
                  <strong>{room.roomTitle}</strong>
                  <span
                    className={`badge ${
                      room.solved
                        ? "badge-comfortable"
                        : room.unlocked
                          ? "badge-primary"
                          : "badge-tight"
                    }`}
                  >
                    {room.solved ? "Solved ✓" : room.unlocked ? `+${room.xpReward} XP` : "Locked"}
                  </span>
                </div>

                {!room.unlocked ? (
                  <p className="muted" style={{ margin: 0 }}>
                    Solve the previous room to unlock this clue.
                  </p>
                ) : (
                  <div className="stack">
                    <p style={{ margin: 0 }}>{room.clue}</p>
                    <div className="row">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          setHintsOpen((prev) => ({ ...prev, [room.id]: !showHint }))
                        }
                      >
                        {showHint ? "Hide Hint" : "Show Hint"}
                      </button>
                    </div>
                    {showHint && (
                      <div className={styles.clueBox}>
                        <strong>Hint:</strong> {room.hint}
                      </div>
                    )}
                    <div className="grid-3">
                      {room.choices.map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          className={styles.choiceBtn}
                          onClick={() => handleRoomAnswer(room.id, ch.id)}
                        >
                          {ch.label}
                        </button>
                      ))}
                    </div>
                    {fb && (
                      <div
                        className={styles.clueBox}
                        style={{
                          borderLeftColor: fb.correct ? "var(--success)" : "var(--danger)",
                        }}
                      >
                        {fb.message}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature #33: Money Detective */}
      <section className="card">
        <div className="row-between" style={{ marginBottom: "0.75rem" }}>
          <div>
            <span className="badge badge-primary">Money Detective</span>
            <h2 style={{ margin: "0.4rem 0 0.2rem" }}>Spot the Trap</h2>
            <p className="muted" style={{ margin: 0 }}>
              Inspect the clues and call out hidden fees, inflation traps, or finfluencer hype.
            </p>
          </div>
          <div className="row">
            {DETECTIVE_CASES.map((dc) => (
              <button
                key={dc.id}
                type="button"
                className={`btn btn-sm ${
                  dc.id === activeCase.id ? "btn-primary" : "btn-secondary"
                }`}
                onClick={() => {
                  setCaseId(dc.id);
                  setCaseResult(null);
                }}
              >
                {dc.title}
                {progress.solvedCaseIds.includes(dc.id) ? " ✓" : ""}
              </button>
            ))}
          </div>
        </div>

        <div className="card-subtle" style={{ marginBottom: "0.85rem" }}>
          <strong>Claim Under Investigation:</strong>
          <p style={{ margin: "0.35rem 0 0" }}>{activeCase.claimText}</p>
        </div>

        <div className="stack" style={{ marginBottom: "0.85rem" }}>
          {activeCase.clues.slice(0, clueCount).map((clue, idx) => (
            <div key={idx} className={styles.clueBox}>
              {clue}
            </div>
          ))}
          {clueCount < activeCase.clues.length && (
            <div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setRevealedClues((prev) => ({
                    ...prev,
                    [activeCase.id]: clueCount + 1,
                  }))
                }
              >
                Reveal Next Clue ({clueCount}/{activeCase.clues.length})
              </button>
            </div>
          )}
        </div>

        <div className="stack">
          <div className="stat-label">Your Verdict</div>
          {activeCase.verdictOptions.map((v) => (
            <button
              key={v.id}
              type="button"
              className={styles.choiceBtn}
              onClick={() => handleVerdict(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>

        {caseResult && (
          <div
            className={styles.clueBox}
            style={{
              marginTop: "0.85rem",
              borderLeftColor: caseResult.correct ? "var(--success)" : "var(--danger)",
            }}
          >
            <strong>
              {caseResult.correct
                ? `Case Cracked! (+${caseResult.xpAwarded} XP)`
                : `Keep Investigating (+${caseResult.xpAwarded} XP)`}
            </strong>
            <p style={{ margin: "0.3rem 0 0" }}>{caseResult.explanation}</p>
          </div>
        )}
      </section>
    </div>
  );
}
