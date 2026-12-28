"use client";

import {
  BADGE_DEFINITIONS,
  CHARACTER_ARCHETYPES,
  evaluateCharacter,
  getWorldMapStatus,
  MISSIONS,
  type PlayProgressState,
} from "../../../../modules/play/index.ts";
import styles from "../play.module.css";

type JourneyTabProps = {
  progress: PlayProgressState;
  onCompleteMission: (missionId: string) => void;
};

export default function JourneyTab({ progress, onCompleteMission }: JourneyTabProps) {
  const worldNodes = getWorldMapStatus(progress);
  const activeCharacter = evaluateCharacter(progress);
  const unlockedSet = new Set(progress.unlockedBadges);
  const completedMissions = new Set(progress.completedMissionIds);

  return (
    <div className="stack">
      {/* Feature #32: Money World */}
      <section className="card">
        <div className="row-between">
          <div>
            <span className="badge badge-primary">Money World</span>
            <h2 style={{ margin: "0.45rem 0 0.25rem" }}>Your Milestone Map</h2>
            <p className="muted" style={{ margin: 0 }}>
              Unlock stages by earning XP, leveling up, and completing micro-missions.
            </p>
          </div>
          <svg
            width="44"
            height="44"
            viewBox="0 0 44 44"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="22" cy="22" r="20" stroke="var(--primary)" strokeWidth="2.5" fill="var(--primary-bg)" />
            <path
              d="M14 27L20 19L25 23L31 15"
              stroke="var(--success)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="31" cy="15" r="2.5" fill="var(--signal)" />
          </svg>
        </div>

        <div className={styles.worldTrack}>
          {worldNodes.map((node) => (
            <div
              key={node.id}
              className={`${styles.worldNode} ${
                node.unlocked ? styles.worldNodeUnlocked : styles.worldNodeLocked
              }`}
            >
              <div className="row-between">
                <span className="badge badge-primary">Stage {node.order}</span>
                <span className={`badge ${node.unlocked ? "badge-comfortable" : "badge-tight"}`}>
                  {node.unlocked ? "Unlocked" : "Locked"}
                </span>
              </div>
              <strong>{node.title}</strong>
              <span className="muted" style={{ fontSize: "0.85rem" }}>
                {node.subtitle}
              </span>
              <span className="field-hint" style={{ marginTop: "auto", marginBottom: 0 }}>
                {node.unlocked ? `Milestone bonus: +${node.rewardXp} XP` : node.reason}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Feature #29: Mission Mode */}
      <section className="card">
        <span className="badge badge-primary">Mission Mode</span>
        <h2 style={{ margin: "0.45rem 0 0.25rem" }}>Weekly &amp; Monthly Micro-Missions</h2>
        <p className="muted" style={{ marginBottom: "0.9rem" }}>
          Complete practical money habits to earn XP and unlock new Money World stages.
        </p>

        <div className="grid-2">
          {MISSIONS.map((mission) => {
            const done = completedMissions.has(mission.id);
            return (
              <div key={mission.id} className="card-subtle">
                <div className="row-between" style={{ marginBottom: "0.35rem" }}>
                  <span className="badge badge-primary" style={{ textTransform: "capitalize" }}>
                    {mission.cadence}
                  </span>
                  <span className="badge badge-comfortable">+{mission.xpReward} XP</span>
                </div>
                <strong style={{ display: "block", marginBottom: "0.25rem" }}>
                  {mission.title}
                </strong>
                <p className="muted" style={{ margin: "0 0 0.75rem", fontSize: "0.88rem" }}>
                  {mission.description}
                </p>
                <button
                  type="button"
                  className={`btn btn-sm ${done ? "btn-secondary" : "btn-primary"}`}
                  disabled={done}
                  onClick={() => onCompleteMission(mission.id)}
                >
                  {done ? "Completed ✓" : "Mark Complete"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features #35 & #38: Finance Characters & Badges */}
      <section className="grid-2">
        <div className="card">
          <span className="badge badge-primary">Finance Characters</span>
          <h2 style={{ margin: "0.45rem 0 0.25rem" }}>{activeCharacter.name}</h2>
          <p className="muted" style={{ margin: "0 0 0.65rem" }}>
            {activeCharacter.tagline}
          </p>
          <div className="card-subtle" style={{ marginBottom: "0.75rem" }}>
            <div style={{ fontSize: "0.88rem", marginBottom: "0.3rem" }}>
              <strong>Strength:</strong> {activeCharacter.strength}
            </div>
            <div style={{ fontSize: "0.88rem" }}>
              <strong>Watch-out:</strong> {activeCharacter.watchOut}
            </div>
          </div>
          <div className="row">
            {Object.values(CHARACTER_ARCHETYPES).map((arch) => (
              <span
                key={arch.id}
                className={`badge ${
                  arch.id === activeCharacter.id ? "badge-comfortable" : "badge-primary"
                }`}
              >
                {arch.name} {arch.id === activeCharacter.id ? "★" : ""}
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <span className="badge badge-primary">Badges ({progress.unlockedBadges.length}/{BADGE_DEFINITIONS.length})</span>
          <h2 style={{ margin: "0.45rem 0 0.55rem" }}>Achievement Shelf</h2>
          <div className={styles.badgeGrid}>
            {BADGE_DEFINITIONS.map((badge) => {
              const unlocked = unlockedSet.has(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`${styles.badgeCard} ${unlocked ? "" : styles.badgeLocked}`}
                >
                  <div className="row-between">
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <circle
                        cx="10"
                        cy="8"
                        r="4.5"
                        stroke={unlocked ? "var(--success)" : "var(--ink-muted)"}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M7.5 12L6.5 17.5L10 15.5L13.5 17.5L12.5 12"
                        stroke={unlocked ? "var(--success)" : "var(--ink-muted)"}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className={`badge ${unlocked ? "badge-comfortable" : "badge-tight"}`}>
                      {unlocked ? "Earned" : "Locked"}
                    </span>
                  </div>
                  <strong style={{ fontSize: "0.9rem" }}>{badge.title}</strong>
                  <span className="muted" style={{ fontSize: "0.8rem" }}>
                    {badge.description}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
