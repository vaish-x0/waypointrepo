"use client";

import { useEffect, useState } from "react";
import {
  awardXp,
  BADGE_DEFINITIONS,
  completeMission,
  createInitialProgressState,
  deserializeProgress,
  evaluateBadges,
  evaluateCharacter,
  LEVEL_THRESHOLDS,
  recordDailyCheckIn,
  serializeProgress,
  unlockBadge,
  xpForNextLevel,
  type PlayProgressState,
  type PlayTag,
} from "../../../modules/play/index.ts";
import { todayISO } from "../../lib/format.ts";
import ChallengesTab from "./components/ChallengesTab.tsx";
import GymMultiverseTab from "./components/GymMultiverseTab.tsx";
import JourneyTab from "./components/JourneyTab.tsx";
import SocialTab from "./components/SocialTab.tsx";
import StoriesTab from "./components/StoriesTab.tsx";
import styles from "./play.module.css";

const STORAGE_KEY = "waypoint_play_progress_v1";

type PlayTabId = "journey" | "stories" | "challenges" | "gym" | "social";

const TABS: { id: PlayTabId; label: string }[] = [
  { id: "journey", label: "Journey & Missions" },
  { id: "stories", label: "Stories & Episodes" },
  { id: "challenges", label: "Challenges & Escape" },
  { id: "gym", label: "Gym & Multiverse" },
  { id: "social", label: "Circles & Social" },
];

export default function PlayPage() {
  const [progress, setProgress] = useState<PlayProgressState>(() => createInitialProgressState());
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<PlayTabId>("journey");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const loaded = deserializeProgress(raw);
      const checkedIn = recordDailyCheckIn(loaded, todayISO());
      setProgress(checkedIn);
    } catch {
      // Ignore storage failures in restricted contexts
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeProgress(progress));
    } catch {
      // Ignore storage failures
    }
  }, [progress, hydrated]);

  function handleResetProgress() {
    const fresh = recordDailyCheckIn(createInitialProgressState(), todayISO());
    setProgress(fresh);
  }

  function handleCompleteMission(missionId: string) {
    setProgress((prev) => completeMission(prev, missionId).state);
  }

  function handleStoryCompleted(storyId: string, xpDelta: number, tag: PlayTag) {
    setProgress((prev) => {
      const nextStories = prev.completedStoryIds.includes(storyId)
        ? prev.completedStoryIds
        : [...prev.completedStoryIds, storyId];
      return awardXp({ ...prev, completedStoryIds: nextStories }, xpDelta, tag);
    });
  }

  function handleEpisodeCompleted(episodeId: string, xpReward: number, tag: PlayTag) {
    setProgress((prev) => {
      if (prev.completedEpisodeIds.includes(episodeId)) return prev;
      return awardXp(
        { ...prev, completedEpisodeIds: [...prev.completedEpisodeIds, episodeId] },
        xpReward,
        tag,
      );
    });
  }

  function handleEscapeResolved(xpAwarded: number, tag: PlayTag, escaped: boolean) {
    setProgress((prev) => {
      const next = awardXp(prev, xpAwarded, tag);
      return escaped ? unlockBadge(next, "escape_artist") : next;
    });
  }

  function handleRoomSolved(roomId: string, xpAwarded: number) {
    setProgress((prev) => {
      if (prev.solvedRoomIds.includes(roomId)) return prev;
      const withRoom: PlayProgressState = {
        ...prev,
        solvedRoomIds: [...prev.solvedRoomIds, roomId],
      };
      return awardXp(withRoom, xpAwarded, "calm");
    });
  }

  function handleCaseSolved(caseId: string, xpAwarded: number, correct: boolean) {
    setProgress((prev) => {
      if (prev.solvedCaseIds.includes(caseId)) return prev;
      const withCase: PlayProgressState = {
        ...prev,
        solvedCaseIds: correct ? [...prev.solvedCaseIds, caseId] : prev.solvedCaseIds,
      };
      return awardXp(withCase, xpAwarded, "calm");
    });
  }

  function handleGymScored(xpEarned: number) {
    setProgress((prev) => {
      const updated = awardXp(prev, xpEarned, "steady");
      const withBadge = unlockBadge(updated, "gym_sharp");
      return { ...withBadge, unlockedBadges: evaluateBadges(withBadge) };
    });
  }

  function handleCircleContributed() {
    setProgress((prev) => {
      const updated = awardXp(prev, 20, "steady");
      return unlockBadge(updated, "circle_builder");
    });
  }

  const levelInfo = xpForNextLevel(progress.xp);
  const currentFloor = LEVEL_THRESHOLDS[levelInfo.currentLevel - 1] ?? 0;
  const xpProgressPct =
    levelInfo.nextThreshold === null
      ? 100
      : Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((progress.xp - currentFloor) /
                Math.max(1, levelInfo.nextThreshold - currentFloor)) *
                100,
            ),
          ),
        );
  const character = evaluateCharacter(progress);

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Login-Free Interactive Hub</span>
          <h1 className="page-title">Waypoint Play</h1>
          <p className="muted">
            Practice calm money decisions through stories, escape rooms, quick drills, and shared
            Goal Circles — saved locally in your browser.
          </p>
        </div>
      </div>

      {/* Persistent Player Header Bar */}
      <section className={styles.headerBar} aria-label="Player Progress">
        <div className={styles.headerTop}>
          <div className="row">
            <span className={styles.levelPill}>Level {levelInfo.currentLevel}</span>
            <strong>{progress.xp} XP</strong>
            <span className="muted" style={{ fontSize: "0.86rem" }}>
              {levelInfo.nextThreshold === null
                ? "Max level reached!"
                : `${levelInfo.remainingXp} XP to Level ${levelInfo.currentLevel + 1}`}
            </span>
          </div>

          <div className="row">
            <span className="badge badge-comfortable">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 2.2C10.5 4.8 12 7.1 12 9.4A4 4 0 1 1 4 9.4C4 7.7 4.9 6 6.1 4.6L7.1 6.4L8 2.2Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              {progress.streakDays}-day streak
            </span>
            <span className="badge badge-primary">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="5.5" r="2.7" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M3.2 13.5C3.8 11.1 5.7 9.8 8 9.8C10.3 9.8 12.2 11.1 12.8 13.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              {character.name}
            </span>
            <span className="badge badge-primary">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="6.2" r="3.6" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M6.2 9.5L5.2 14L8 12.4L10.8 14L9.8 9.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {progress.unlockedBadges.length}/{BADGE_DEFINITIONS.length} Badges
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleResetProgress}
            >
              Reset Demo Progress
            </button>
          </div>
        </div>

        <div className={styles.xpTrack} role="progressbar" aria-valuenow={xpProgressPct} aria-valuemin={0} aria-valuemax={100}>
          <div className={styles.xpFill} style={{ width: `${xpProgressPct}%` }} />
        </div>
      </section>

      {/* Category Tab Switcher */}
      <nav className={styles.tabBar} aria-label="Play sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabBtnActive : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Active Tab Panel */}
      {activeTab === "journey" && (
        <JourneyTab progress={progress} onCompleteMission={handleCompleteMission} />
      )}
      {activeTab === "stories" && (
        <StoriesTab
          progress={progress}
          onStoryCompleted={handleStoryCompleted}
          onEpisodeCompleted={handleEpisodeCompleted}
        />
      )}
      {activeTab === "challenges" && (
        <ChallengesTab
          progress={progress}
          onEscapeResolved={handleEscapeResolved}
          onRoomSolved={handleRoomSolved}
          onCaseSolved={handleCaseSolved}
        />
      )}
      {activeTab === "gym" && <GymMultiverseTab onGymScored={handleGymScored} />}
      {activeTab === "social" && <SocialTab onCircleContributed={handleCircleContributed} />}

      <p className="disclaimer">
        <strong>Educational Demo Mode:</strong> All scenarios, XP, badges, Goal Circles, and
        community feed entries are mock/demo-only and stored locally in your browser. Financial
        projections use deterministic illustrative math from <code>finance_engine/engine.ts</code>{" "}
        and are strictly educational — not investment advice or guaranteed returns.
      </p>
    </main>
  );
}
