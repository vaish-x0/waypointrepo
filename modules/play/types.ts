// Shared TypeScript types for Member C's Gamification & Interactive Experiences (Pass 1).
// All monetary amounts are whole safe-integer paise (100 paise = ₹1).
// Uses only erasable TypeScript syntax compatible with Node --experimental-strip-types.

import type { GoalInput, ReverseGoalStatus } from "../../finance_engine/engine.ts";

export type PlayTag = "calm" | "yield" | "buffer" | "steady" | "impulsive";

export type BadgeId =
  | "first_step"
  | "streak_3"
  | "streak_7"
  | "story_explorer"
  | "escape_artist"
  | "gym_sharp"
  | "money_detective"
  | "circle_builder"
  | "mission_finisher";

export type BadgeDefinition = {
  id: BadgeId;
  title: string;
  description: string;
  icon: string;
};

export type CharacterId =
  | "calm_planner"
  | "yield_chaser"
  | "buffer_builder"
  | "steady_sprinter";

export type CharacterArchetype = {
  id: CharacterId;
  name: string;
  tagline: string;
  strength: string;
  watchOut: string;
  primaryTag: PlayTag;
};

export type WorldStageId =
  | "emergency_fund"
  | "short_term_buffer"
  | "first_big_goal"
  | "resilience_master";

export type WorldNode = {
  id: WorldStageId;
  order: number;
  title: string;
  subtitle: string;
  minLevel: number;
  minXp: number;
  requiredCompletedMissions: number;
  rewardXp: number;
};

export type MissionCadence = "weekly" | "monthly";

export type MissionDefinition = {
  id: string;
  cadence: MissionCadence;
  title: string;
  description: string;
  xpReward: number;
  tag: PlayTag;
};

export type PlayProgressState = {
  version: 1;
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  unlockedBadges: BadgeId[];
  completedMissionIds: string[];
  completedStoryIds: string[];
  completedEpisodeIds: string[];
  solvedRoomIds: string[];
  solvedCaseIds: string[];
  tagScores: Record<PlayTag, number>;
};

// --- Feature #30: Choose Your Story ---

export type StoryChoice = {
  id: string;
  label: string;
  nextNodeId: string;
  tag: PlayTag;
  xpDelta: number;
  consequenceNote: string;
};

export type StoryNode = {
  id: string;
  title: string;
  narrative: string;
  isEnding: boolean;
  endingSummary?: string;
  choices: StoryChoice[];
};

export type StoryScenario = {
  id: string;
  title: string;
  personaName: string;
  hook: string;
  startNodeId: string;
  nodes: Record<string, StoryNode>;
};

// --- Feature #36: Finance x Netflix (Episodes) ---

export type EpisodeChapter = {
  id: string;
  season: number;
  episodeNumber: number;
  title: string;
  durationLabel: string;
  summary: string;
  dilemmaPrompt: string;
  options: {
    id: string;
    label: string;
    tag: PlayTag;
    feedback: string;
  }[];
  takeaway: string;
  xpReward: number;
};

// --- Feature #34: Financial Multiverse ---

export type MultiversePathId = "conservative" | "balanced" | "impulsive";

export type MultiverseTimeline = {
  id: MultiversePathId;
  label: string;
  description: string;
  assumptions: {
    annualReturn: number;
    annualInflation: number;
  };
  surplusPaise: number;
  goal: GoalInput;
  requiredMonthlyPaise: number;
  affordableMonthlyPaise: number;
  monthlyGapPaise: number;
  status: ReverseGoalStatus;
  takeaway: string;
};

// --- Feature #27: Financial Escape Challenge ---

export type EscapeAction = {
  id: string;
  label: string;
  description: string;
  surplusDeltaPaise: number;
  monthsDelta: number;
  annualReturnOverride?: number;
  tag: PlayTag;
};

export type EscapeChallenge = {
  id: string;
  title: string;
  shockTitle: string;
  shockDescription: string;
  baseGoal: GoalInput;
  baseSurplusPaise: number;
  shockedSurplusPaise: number;
  shockedTargetPaise: number;
  assumptions: {
    annualReturn: number;
    annualInflation: number;
  };
  actions: EscapeAction[];
};

export type EscapeResolution = {
  challengeId: string;
  actionId: string;
  escaped: boolean;
  requiredMonthlyPaise: number;
  resultingSurplusPaise: number;
  monthlyGapPaise: number;
  status: ReverseGoalStatus;
  xpAwarded: number;
  explanation: string;
};

// --- Feature #37: Finance x Escape Rooms ---

export type EscapeRoomPuzzle = {
  id: string;
  order: number;
  roomTitle: string;
  clue: string;
  hint: string;
  choices: { id: string; label: string }[];
  correctChoiceId: string;
  explanation: string;
  xpReward: number;
};

// --- Feature #31: Financial Intelligence Gym ---

export type GymTopic = "inflation" | "debt_vs_equity" | "panic_exit" | "emergency_buffer";

export type GymDrill = {
  id: string;
  topic: GymTopic;
  question: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
  xpReward: number;
};

export type GymSessionResult = {
  totalQuestions: number;
  correctCount: number;
  accuracyPct: number;
  xpEarned: number;
  breakdown: {
    drillId: string;
    correct: boolean;
    correctOptionId: string;
    explanation: string;
  }[];
};

// --- Feature #33: Money Detective ---

export type DetectiveCase = {
  id: string;
  title: string;
  claimText: string;
  trapType: "hidden_fee" | "inflation_trap" | "finfluencer_hype";
  clues: string[];
  verdictOptions: { id: string; label: string }[];
  correctVerdictId: string;
  explanation: string;
  xpReward: number;
};

// --- Feature #28: Goal Circles ---

export type GoalCircleCategory = "trip" | "flat_deposit" | "wedding" | "other";

export type GoalCircleContribution = {
  memberName: string;
  amountPaise: number;
  note?: string;
};

export type GoalCircle = {
  id: string;
  name: string;
  category: GoalCircleCategory;
  targetPaise: number;
  savedPaise: number;
  members: string[];
  contributions: GoalCircleContribution[];
};

// --- Feature #39: Finance Social Network ---

export type SocialPostCategory = "goal_win" | "milestone" | "streak" | "lesson";

export type SocialFeedPost = {
  id: string;
  handle: string;
  category: SocialPostCategory;
  message: string;
  createdAtLabel: string;
  cheersCount: number;
  cheeredByMe: boolean;
};
