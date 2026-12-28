"use client";

import { useState } from "react";
import {
  advanceStory,
  EPISODE_CATALOG,
  resolveEpisodeChoice,
  STORY_SCENARIOS,
  type PlayProgressState,
  type PlayTag,
} from "../../../../modules/play/index.ts";
import styles from "../play.module.css";

type StoriesTabProps = {
  progress: PlayProgressState;
  onStoryCompleted: (storyId: string, xpDelta: number, tag: PlayTag) => void;
  onEpisodeCompleted: (episodeId: string, xpReward: number, tag: PlayTag) => void;
};

export default function StoriesTab({
  progress,
  onStoryCompleted,
  onEpisodeCompleted,
}: StoriesTabProps) {
  const [scenarioId, setScenarioId] = useState(STORY_SCENARIOS[0].id);
  const scenario = STORY_SCENARIOS.find((s) => s.id === scenarioId) ?? STORY_SCENARIOS[0];
  const [currentNodeId, setCurrentNodeId] = useState(scenario.startNodeId);
  const [trail, setTrail] = useState<{ choiceLabel: string; note: string; xp: number }[]>([]);

  const [expandedEpisodeId, setExpandedEpisodeId] = useState<string | null>(
    EPISODE_CATALOG[0].id,
  );
  const [episodeAnswers, setEpisodeAnswers] = useState<Record<string, string>>({});

  const currentNode = scenario.nodes[currentNodeId] ?? scenario.nodes[scenario.startNodeId];
  const completedStories = new Set(progress.completedStoryIds);
  const completedEpisodes = new Set(progress.completedEpisodeIds);

  function selectScenario(nextId: string) {
    const nextScenario = STORY_SCENARIOS.find((s) => s.id === nextId) ?? STORY_SCENARIOS[0];
    setScenarioId(nextScenario.id);
    setCurrentNodeId(nextScenario.startNodeId);
    setTrail([]);
  }

  function handleStoryChoice(choiceId: string) {
    const result = advanceStory(scenario.id, currentNode.id, choiceId);
    setCurrentNodeId(result.nextNode.id);
    setTrail((prev) => [
      ...prev,
      {
        choiceLabel: result.choice.label,
        note: result.choice.consequenceNote,
        xp: result.xpDelta,
      },
    ]);
    if (result.isEnding) {
      onStoryCompleted(scenario.id, result.xpDelta, result.tag);
    }
  }

  function handleEpisodeOption(episodeId: string, optionId: string) {
    setEpisodeAnswers((prev) => ({ ...prev, [episodeId]: optionId }));
    const res = resolveEpisodeChoice(episodeId, optionId);
    onEpisodeCompleted(episodeId, res.xpReward, res.selectedOption.tag);
  }

  return (
    <div className="stack">
      {/* Feature #30: Choose Your Story */}
      <section className="card">
        <div className="row-between" style={{ marginBottom: "0.75rem" }}>
          <div>
            <span className="badge badge-primary">Choose Your Story</span>
            <h2 style={{ margin: "0.4rem 0 0.2rem" }}>Interactive Money Dilemmas</h2>
            <p className="muted" style={{ margin: 0 }}>
              Pick a persona and navigate real-life trade-offs without risking a single rupee.
            </p>
          </div>
          <div className="row">
            {STORY_SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`btn btn-sm ${s.id === scenario.id ? "btn-primary" : "btn-secondary"}`}
                onClick={() => selectScenario(s.id)}
              >
                {s.personaName}
                {completedStories.has(s.id) ? " ✓" : ""}
              </button>
            ))}
          </div>
        </div>

        <div className="card-subtle" style={{ marginBottom: "0.85rem" }}>
          <strong>{scenario.title}</strong>
          <p className="muted" style={{ margin: "0.25rem 0 0", fontSize: "0.9rem" }}>
            {scenario.hook}
          </p>
        </div>

        <div className="card" style={{ marginBottom: "0.85rem" }}>
          <h3 style={{ margin: "0 0 0.4rem" }}>{currentNode.title}</h3>
          <p style={{ margin: "0 0 0.9rem", lineHeight: 1.55 }}>{currentNode.narrative}</p>

          {currentNode.isEnding ? (
            <div className="stack">
              <div className={styles.clueBox}>
                <strong>Outcome:</strong> {currentNode.endingSummary}
              </div>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setCurrentNodeId(scenario.startNodeId);
                    setTrail([]);
                  }}
                >
                  Replay Story
                </button>
              </div>
            </div>
          ) : (
            <div className="stack">
              {currentNode.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  className={styles.choiceBtn}
                  onClick={() => handleStoryChoice(choice.id)}
                >
                  {choice.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {trail.length > 0 && (
          <div className="stack">
            <div className="stat-label">Your Decision Path</div>
            {trail.map((step, i) => (
              <div key={i} className={styles.clueBox}>
                <strong>Step {i + 1}:</strong> {step.choiceLabel} —{" "}
                <span className="muted">{step.note}</span> (+{step.xp} XP)
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Feature #36: Finance x Netflix */}
      <section className="card">
        <span className="badge badge-primary">Finance × Netflix</span>
        <h2 style={{ margin: "0.45rem 0 0.25rem" }}>Season 1: 20-Second Money Episodes</h2>
        <p className="muted" style={{ marginBottom: "0.9rem" }}>
          Bingeable mini-chapters with a quick dilemma and plain-English takeaway.
        </p>

        <div className="grid-2">
          {EPISODE_CATALOG.map((ep) => {
            const isExpanded = expandedEpisodeId === ep.id;
            const pickedOptionId = episodeAnswers[ep.id];
            const pickedOption = ep.options.find((o) => o.id === pickedOptionId);
            const isDone = completedEpisodes.has(ep.id);

            return (
              <div key={ep.id} className="card-subtle">
                <div className="row-between" style={{ marginBottom: "0.35rem" }}>
                  <span className="badge badge-primary">
                    S{ep.season}·E{ep.episodeNumber} · {ep.durationLabel}
                  </span>
                  <span className={`badge ${isDone ? "badge-comfortable" : "badge-tight"}`}>
                    {isDone ? "Watched ✓" : `+${ep.xpReward} XP`}
                  </span>
                </div>
                <strong style={{ display: "block", marginBottom: "0.25rem" }}>{ep.title}</strong>
                <p className="muted" style={{ margin: "0 0 0.65rem", fontSize: "0.88rem" }}>
                  {ep.summary}
                </p>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setExpandedEpisodeId(isExpanded ? null : ep.id)}
                >
                  {isExpanded ? "Hide Dilemma" : "Open Episode Dilemma"}
                </button>

                {isExpanded && (
                  <div className="stack" style={{ marginTop: "0.75rem" }}>
                    <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>{ep.dilemmaPrompt}</div>
                    {ep.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`${styles.choiceBtn} ${
                          pickedOptionId === opt.id ? styles.choiceBtnSelected : ""
                        }`}
                        onClick={() => handleEpisodeOption(ep.id, opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                    {pickedOption && (
                      <div className={styles.clueBox}>
                        <div>{pickedOption.feedback}</div>
                        <div style={{ marginTop: "0.35rem" }}>
                          <strong>Takeaway:</strong> {ep.takeaway}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
