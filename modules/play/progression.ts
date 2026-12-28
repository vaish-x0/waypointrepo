// Pure progression, XP, streak, badge, character archetype, Money World, and Mission Mode logic.
// Zero direct window/localStorage access so all functions run cleanly in Node tests.

import type {
  BadgeDefinition,
  BadgeId,
  CharacterArchetype,
  CharacterId,
  MissionDefinition,
  PlayProgressState,
  PlayTag,
  WorldNode,
} from "./types.ts";

export const LEVEL_THRESHOLDS = [0, 100, 250, 500, 850, 1300, 1900] as const;

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "first_step",
    title: "First Step",
    description: "Earned your very first XP in Waypoint Play.",
    icon: "🌱",
  },
  {
    id: "streak_3",
    title: "3-Day Rhythm",
    description: "Checked in for 3 consecutive days.",
    icon: "🔥",
  },
  {
    id: "streak_7",
    title: "7-Day Steady",
    description: "Maintained a 7-day learning streak.",
    icon: "⚡",
  },
  {
    id: "story_explorer",
    title: "Story Explorer",
    description: "Completed an interactive money story.",
    icon: "📖",
  },
  {
    id: "escape_artist",
    title: "Calm Under Shock",
    description: "Solved an Escape Room or Escape Challenge.",
    icon: "🧭",
  },
  {
    id: "gym_sharp",
    title: "Gym Sharp",
    description: "Completed a Financial Intelligence Gym drill set.",
    icon: "🏋️",
  },
  {
    id: "money_detective",
    title: "Trap Spotter",
    description: "Cracked a Money Detective case file.",
    icon: "🔍",
  },
  {
    id: "circle_builder",
    title: "Circle Builder",
    description: "Contributed to a shared Goal Circle.",
    icon: "🤝",
  },
  {
    id: "mission_finisher",
    title: "Mission Finisher",
    description: "Completed at least 2 weekly or monthly micro-missions.",
    icon: "🎯",
  },
];

export const CHARACTER_ARCHETYPES: Record<CharacterId, CharacterArchetype> = {
  calm_planner: {
    id: "calm_planner",
    name: "Calm Planner",
    tagline: "Protects timelines first and avoids panic moves.",
    strength: "Keeps goals realistic under inflation and market noise.",
    watchOut: "Make sure excess cash doesn't sit idle below inflation forever.",
    primaryTag: "calm",
  },
  yield_chaser: {
    id: "yield_chaser",
    name: "Yield Chaser",
    tagline: "Looks for higher growth whenever a goal feels slow.",
    strength: "Spots compounding opportunities on long-horizon goals.",
    watchOut: "Near-term goals (under 24 months) can suffer from sudden market dips.",
    primaryTag: "yield",
  },
  buffer_builder: {
    id: "buffer_builder",
    name: "Buffer Builder",
    tagline: "Builds safety cushions before stretching for upgrades.",
    strength: "Rarely forced to raid goal savings during an unexpected bill.",
    watchOut: "Once the buffer is full, channel extra surplus directly to your top goal.",
    primaryTag: "buffer",
  },
  steady_sprinter: {
    id: "steady_sprinter",
    name: "Steady Sprinter",
    tagline: "Shows up consistently with small, repeatable monthly top-ups.",
    strength: "Turns modest surpluses into funded goals without drama.",
    watchOut: "Review assumptions every few months if prices or income shift.",
    primaryTag: "steady",
  },
};

export const WORLD_NODES: WorldNode[] = [
  {
    id: "emergency_fund",
    order: 1,
    title: "Emergency Fund Base",
    subtitle: "Separate your safety cushion from goal money.",
    minLevel: 1,
    minXp: 0,
    requiredCompletedMissions: 0,
    rewardXp: 25,
  },
  {
    id: "short_term_buffer",
    order: 2,
    title: "Short-Term Buffer",
    subtitle: "Absorb small surprises without pausing your goal.",
    minLevel: 2,
    minXp: 100,
    requiredCompletedMissions: 1,
    rewardXp: 50,
  },
  {
    id: "first_big_goal",
    order: 3,
    title: "First Big Goal",
    subtitle: "Fund a 12–24 month target with inflation baked in.",
    minLevel: 3,
    minXp: 250,
    requiredCompletedMissions: 2,
    rewardXp: 75,
  },
  {
    id: "resilience_master",
    order: 4,
    title: "Resilience Master",
    subtitle: "Navigate dips, rate cuts, and income pauses calmly.",
    minLevel: 4,
    minXp: 500,
    requiredCompletedMissions: 3,
    rewardXp: 100,
  },
];

export const MISSIONS: MissionDefinition[] = [
  {
    id: "mission_buffer_check",
    cadence: "weekly",
    title: "Keep Emergency Fund Separate",
    description: "Confirm your emergency cushion stays untouched outside your active goal.",
    xpReward: 50,
    tag: "buffer",
  },
  {
    id: "mission_inflation_check",
    cadence: "weekly",
    title: "Check Inflation on One Goal",
    description: "Compare today's sticker price vs. the inflation-adjusted target at your deadline.",
    xpReward: 50,
    tag: "calm",
  },
  {
    id: "mission_trim_impulse",
    cadence: "weekly",
    title: "Redirect One Impulse Spend",
    description: "Route ₹500 of discretionary spend toward your top-priority goal this week.",
    xpReward: 60,
    tag: "steady",
  },
  {
    id: "mission_monthly_rebalance",
    cadence: "monthly",
    title: "Monthly Calm Review",
    description: "Run a quick check on surplus, deadline, and asset assumptions without panic.",
    xpReward: 100,
    tag: "calm",
  },
];

const EMPTY_TAG_SCORES: Record<PlayTag, number> = {
  calm: 0,
  yield: 0,
  buffer: 0,
  steady: 0,
  impulsive: 0,
};

export function createInitialProgressState(): PlayProgressState {
  return {
    version: 1,
    xp: 0,
    level: 1,
    streakDays: 0,
    lastActiveDate: null,
    unlockedBadges: [],
    completedMissionIds: [],
    completedStoryIds: [],
    completedEpisodeIds: [],
    solvedRoomIds: [],
    solvedCaseIds: [],
    tagScores: { ...EMPTY_TAG_SCORES },
  };
}

export function calculateLevel(xp: number): number {
  const safeXp = Number.isFinite(xp) && xp > 0 ? Math.floor(xp) : 0;
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (safeXp >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    }
  }
  return level;
}

export function xpForNextLevel(xp: number): { currentLevel: number; nextThreshold: number | null; remainingXp: number } {
  const safeXp = Number.isFinite(xp) && xp > 0 ? Math.floor(xp) : 0;
  const currentLevel = calculateLevel(safeXp);
  const nextThreshold = LEVEL_THRESHOLDS[currentLevel] ?? null;
  return {
    currentLevel,
    nextThreshold,
    remainingXp: nextThreshold === null ? 0 : Math.max(0, nextThreshold - safeXp),
  };
}

export function evaluateBadges(state: PlayProgressState): BadgeId[] {
  const badges = new Set<BadgeId>(state.unlockedBadges);
  if (state.xp > 0) badges.add("first_step");
  if (state.streakDays >= 3) badges.add("streak_3");
  if (state.streakDays >= 7) badges.add("streak_7");
  if (state.completedStoryIds.length >= 1) badges.add("story_explorer");
  if (state.solvedRoomIds.length >= 1) badges.add("escape_artist");
  if (state.solvedCaseIds.length >= 1) badges.add("money_detective");
  if (state.completedMissionIds.length >= 2) badges.add("mission_finisher");
  return Array.from(badges);
}

export function unlockBadge(state: PlayProgressState, badgeId: BadgeId): PlayProgressState {
  if (state.unlockedBadges.includes(badgeId)) return state;
  return {
    ...state,
    unlockedBadges: [...state.unlockedBadges, badgeId],
  };
}

export function awardXp(
  state: PlayProgressState,
  delta: number,
  tag?: PlayTag,
): PlayProgressState {
  const safeDelta = Number.isFinite(delta) ? Math.trunc(delta) : 0;
  const nextXp = Math.max(0, state.xp + safeDelta);
  const nextTagScores = { ...state.tagScores };
  if (tag) {
    nextTagScores[tag] = (nextTagScores[tag] ?? 0) + 1;
  }
  const draft: PlayProgressState = {
    ...state,
    xp: nextXp,
    level: calculateLevel(nextXp),
    tagScores: nextTagScores,
  };
  return {
    ...draft,
    unlockedBadges: evaluateBadges(draft),
  };
}

function parseIsoDayUtc(isoDate: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const [y, m, d] = isoDate.split("-").map(Number);
  const ms = Date.UTC(y, m - 1, d);
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    return null;
  }
  return Math.floor(ms / 86_400_000);
}

export function recordDailyCheckIn(state: PlayProgressState, isoDate: string): PlayProgressState {
  const currentDay = parseIsoDayUtc(isoDate);
  if (currentDay === null) {
    throw new RangeError("isoDate must be a valid YYYY-MM-DD calendar date");
  }
  if (state.lastActiveDate === isoDate) {
    return state;
  }

  let nextStreak = 1;
  if (state.lastActiveDate) {
    const prevDay = parseIsoDayUtc(state.lastActiveDate);
    if (prevDay !== null && currentDay - prevDay === 1) {
      nextStreak = state.streakDays + 1;
    } else if (prevDay !== null && currentDay < prevDay) {
      // Do not regress streak if an older date is passed.
      return state;
    }
  }

  const draft: PlayProgressState = {
    ...state,
    streakDays: nextStreak,
    lastActiveDate: isoDate,
  };
  return {
    ...draft,
    unlockedBadges: evaluateBadges(draft),
  };
}

export function evaluateCharacter(state: PlayProgressState): CharacterArchetype {
  const candidates: { tag: PlayTag; id: CharacterId }[] = [
    { tag: "calm", id: "calm_planner" },
    { tag: "buffer", id: "buffer_builder" },
    { tag: "steady", id: "steady_sprinter" },
    { tag: "yield", id: "yield_chaser" },
  ];
  let best = candidates[0];
  let bestScore = state.tagScores[best.tag] ?? 0;
  for (const c of candidates.slice(1)) {
    const score = state.tagScores[c.tag] ?? 0;
    if (score > bestScore) {
      best = c;
      bestScore = score;
    }
  }
  return CHARACTER_ARCHETYPES[best.id];
}

export type WorldNodeStatus = WorldNode & {
  unlocked: boolean;
  reason: string;
};

export function getWorldMapStatus(state: PlayProgressState): WorldNodeStatus[] {
  return WORLD_NODES.map((node) => {
    const levelOk = state.level >= node.minLevel;
    const xpOk = state.xp >= node.minXp;
    const missionsOk = state.completedMissionIds.length >= node.requiredCompletedMissions;
    const unlocked = levelOk && xpOk && missionsOk;
    let reason = "Unlocked";
    if (!unlocked) {
      const parts: string[] = [];
      if (!levelOk) parts.push(`Level ${node.minLevel}`);
      if (!xpOk) parts.push(`${node.minXp} XP`);
      if (!missionsOk) parts.push(`${node.requiredCompletedMissions} mission(s)`);
      reason = `Requires ${parts.join(", ")}`;
    }
    return {
      ...node,
      unlocked,
      reason,
    };
  });
}

export function completeMission(
  state: PlayProgressState,
  missionId: string,
): { state: PlayProgressState; xpAwarded: number; alreadyCompleted: boolean } {
  const mission = MISSIONS.find((m) => m.id === missionId);
  if (!mission) {
    throw new RangeError(`Unknown mission ID: ${missionId}`);
  }
  if (state.completedMissionIds.includes(missionId)) {
    return { state, xpAwarded: 0, alreadyCompleted: true };
  }
  const withMission: PlayProgressState = {
    ...state,
    completedMissionIds: [...state.completedMissionIds, missionId],
  };
  const updated = awardXp(withMission, mission.xpReward, mission.tag);
  return {
    state: updated,
    xpAwarded: mission.xpReward,
    alreadyCompleted: false,
  };
}

export function serializeProgress(state: PlayProgressState): string {
  return JSON.stringify(state);
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((x) => typeof x === "string");
}

export function deserializeProgress(raw: string | null | undefined): PlayProgressState {
  const fallback = createInitialProgressState();
  if (!raw || typeof raw !== "string") return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<PlayProgressState> | null;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      return fallback;
    }
    const xp = typeof parsed.xp === "number" && Number.isFinite(parsed.xp) && parsed.xp >= 0
      ? Math.floor(parsed.xp)
      : 0;
    const streakDays =
      typeof parsed.streakDays === "number" && Number.isFinite(parsed.streakDays) && parsed.streakDays >= 0
        ? Math.floor(parsed.streakDays)
        : 0;
    const lastActiveDate =
      typeof parsed.lastActiveDate === "string" && parseIsoDayUtc(parsed.lastActiveDate) !== null
        ? parsed.lastActiveDate
        : null;

    const validBadgeIds = new Set<BadgeId>(BADGE_DEFINITIONS.map((b) => b.id));
    const unlockedBadges = isStringArray(parsed.unlockedBadges)
      ? (parsed.unlockedBadges.filter((b): b is BadgeId => validBadgeIds.has(b as BadgeId)))
      : [];

    const tagScores: Record<PlayTag, number> = { ...EMPTY_TAG_SCORES };
    if (parsed.tagScores && typeof parsed.tagScores === "object") {
      for (const key of Object.keys(EMPTY_TAG_SCORES) as PlayTag[]) {
        const val = (parsed.tagScores as Record<string, unknown>)[key];
        if (typeof val === "number" && Number.isFinite(val) && val >= 0) {
          tagScores[key] = Math.floor(val);
        }
      }
    }

    const hydrated: PlayProgressState = {
      version: 1,
      xp,
      level: calculateLevel(xp),
      streakDays,
      lastActiveDate,
      unlockedBadges,
      completedMissionIds: isStringArray(parsed.completedMissionIds) ? parsed.completedMissionIds : [],
      completedStoryIds: isStringArray(parsed.completedStoryIds) ? parsed.completedStoryIds : [],
      completedEpisodeIds: isStringArray(parsed.completedEpisodeIds) ? parsed.completedEpisodeIds : [],
      solvedRoomIds: isStringArray(parsed.solvedRoomIds) ? parsed.solvedRoomIds : [],
      solvedCaseIds: isStringArray(parsed.solvedCaseIds) ? parsed.solvedCaseIds : [],
      tagScores,
    };
    return {
      ...hydrated,
      unlockedBadges: evaluateBadges(hydrated),
    };
  } catch {
    return fallback;
  }
}
