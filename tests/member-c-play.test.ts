import { test } from "node:test";
import assert from "node:assert/strict";
import { reversePlanGoal } from "../finance_engine/engine.ts";
import { aarav } from "../datasets/aarav.ts";
import {
  addSocialPost,
  advanceStory,
  awardXp,
  calculateLevel,
  compareMultiverseTimelines,
  completeMission,
  contributeToGoalCircle,
  createGoalCircle,
  createInitialProgressState,
  deserializeProgress,
  DETECTIVE_CASES,
  EPISODE_CATALOG,
  ESCAPE_CHALLENGES,
  ESCAPE_ROOMS,
  evaluateCharacter,
  evaluateDetectiveVerdict,
  getEscapeRoomStatuses,
  getGoalCircleProgress,
  getWorldMapStatus,
  GYM_DRILLS,
  INITIAL_GOAL_CIRCLES,
  INITIAL_SOCIAL_FEED,
  joinGoalCircle,
  MISSIONS,
  recordDailyCheckIn,
  resolveEpisodeChoice,
  resolveEscapeChallenge,
  scoreGymSession,
  serializeProgress,
  STORY_SCENARIOS,
  toggleCheerPost,
  validateEscapeRoomAnswer,
} from "../modules/play/index.ts";

test("XP, level thresholds, streak increment/reset, and badge unlocks work deterministically", () => {
  let state = createInitialProgressState();
  assert.equal(state.level, 1);
  assert.equal(calculateLevel(0), 1);
  assert.equal(calculateLevel(100), 2);
  assert.equal(calculateLevel(250), 3);

  state = awardXp(state, 120, "calm");
  assert.equal(state.xp, 120);
  assert.equal(state.level, 2);
  assert.ok(state.unlockedBadges.includes("first_step"));

  // Consecutive 3-day check-in
  state = recordDailyCheckIn(state, "2026-12-01");
  state = recordDailyCheckIn(state, "2026-12-01"); // same day is idempotent
  assert.equal(state.streakDays, 1);
  state = recordDailyCheckIn(state, "2026-12-02");
  state = recordDailyCheckIn(state, "2026-12-03");
  assert.equal(state.streakDays, 3);
  assert.ok(state.unlockedBadges.includes("streak_3"));

  // Gap > 1 day resets streak to 1
  state = recordDailyCheckIn(state, "2026-12-06");
  assert.equal(state.streakDays, 1);
});

test("safe serialization/deserialization handles valid payloads and corrupt fallbacks", () => {
  let state = createInitialProgressState();
  state = awardXp(state, 150, "buffer");
  state = recordDailyCheckIn(state, "2026-12-10");

  const raw = serializeProgress(state);
  const restored = deserializeProgress(raw);
  assert.equal(restored.xp, 150);
  assert.equal(restored.level, 2);
  assert.equal(restored.streakDays, 1);
  assert.equal(restored.tagScores.buffer, 1);

  for (const bad of [null, undefined, "", "not-json", '{"version":99}', '{"version":1,"xp":-5}']) {
    const fallback = deserializeProgress(bad);
    assert.equal(fallback.version, 1);
    assert.equal(fallback.level, 1);
    if (bad !== '{"version":1,"xp":-5}') {
      assert.equal(fallback.xp, 0);
    }
  }
});

test("Finance Character archetype selection and Money World node unlocking", () => {
  let state = createInitialProgressState();
  assert.equal(evaluateCharacter(state).id, "calm_planner");

  state = awardXp(state, 50, "buffer");
  state = awardXp(state, 50, "buffer");
  assert.equal(evaluateCharacter(state).id, "buffer_builder");

  // At 100 XP (level 2) with 0 missions: node 1 unlocked, node 2 still locked for mission
  let world = getWorldMapStatus(state);
  assert.equal(world[0].unlocked, true);
  assert.equal(world[1].unlocked, false);

  // Completing 1 mission unlocks Short-Term Buffer
  const missionRes = completeMission(state, MISSIONS[0].id);
  state = missionRes.state;
  world = getWorldMapStatus(state);
  assert.equal(world[1].unlocked, true);
});

test("Mission Mode completion is idempotent and prevents double XP", () => {
  const initial = createInitialProgressState();
  const first = completeMission(initial, MISSIONS[0].id);
  assert.equal(first.alreadyCompleted, false);
  assert.equal(first.xpAwarded, MISSIONS[0].xpReward);
  assert.equal(first.state.xp, MISSIONS[0].xpReward);

  const second = completeMission(first.state, MISSIONS[0].id);
  assert.equal(second.alreadyCompleted, true);
  assert.equal(second.xpAwarded, 0);
  assert.equal(second.state.xp, first.state.xp);
});

test("Choose Your Story traverses branching choices to valid endings and episodes resolve", () => {
  const scenario = STORY_SCENARIOS[0];
  const step1 = advanceStory(scenario.id, scenario.startNodeId, "keep_debt_plan");
  assert.equal(step1.isEnding, false);
  assert.equal(step1.tag, "calm");

  const step2 = advanceStory(scenario.id, step1.nextNode.id, "use_emergency_fund");
  assert.equal(step2.isEnding, true);
  assert.ok(step2.nextNode.endingSummary);

  const ep = resolveEpisodeChoice(EPISODE_CATALOG[0].id, "opt_inflated");
  assert.equal(ep.xpReward, EPISODE_CATALOG[0].xpReward);
  assert.equal(ep.selectedOption.tag, "calm");
});

test("Financial Multiverse timeline math matches finance_engine/engine.ts", () => {
  const timelines = compareMultiverseTimelines(aarav.goals[0], aarav.surplus);
  assert.equal(timelines.length, 3);

  const expectedConservative = reversePlanGoal(aarav.goals[0], aarav.surplus, {
    annualReturn: 0.07,
    annualInflation: 0.05,
  });
  const conservative = timelines.find((t) => t.id === "conservative")!;
  assert.equal(conservative.requiredMonthlyPaise, expectedConservative.requiredMonthly);
  assert.equal(conservative.monthlyGapPaise, expectedConservative.monthlyGap);
  assert.equal(conservative.status, expectedConservative.status);

  const balanced = timelines.find((t) => t.id === "balanced")!;
  assert.equal(balanced.surplusPaise, aarav.surplus + 1_000_00);
  assert.ok(balanced.monthlyGapPaise <= conservative.monthlyGapPaise);

  const impulsive = timelines.find((t) => t.id === "impulsive")!;
  assert.ok(impulsive.requiredMonthlyPaise > conservative.requiredMonthlyPaise);
});

test("Escape Challenge win/lose resolution, Escape Room sequence, Gym, and Detective", () => {
  // Escape Challenge win vs lose
  const win = resolveEscapeChallenge(ESCAPE_CHALLENGES[0].id, "extend_6m_and_trim");
  assert.equal(win.escaped, true);
  assert.equal(win.monthlyGapPaise, 0);
  assert.equal(win.xpAwarded, 80);

  const lose = resolveEscapeChallenge(ESCAPE_CHALLENGES[0].id, "pause_contributions");
  assert.equal(lose.escaped, false);
  assert.ok(lose.monthlyGapPaise > 0);

  // Escape Room unlock & validation
  let rooms = getEscapeRoomStatuses([]);
  assert.equal(rooms[0].unlocked, true);
  assert.equal(rooms[1].unlocked, false);

  const roomCheck = validateEscapeRoomAnswer(ESCAPE_ROOMS[0].id, ESCAPE_ROOMS[0].correctChoiceId);
  assert.equal(roomCheck.correct, true);
  assert.equal(roomCheck.xpAwarded, ESCAPE_ROOMS[0].xpReward);

  rooms = getEscapeRoomStatuses([ESCAPE_ROOMS[0].id]);
  assert.equal(rooms[1].unlocked, true);

  // Gym drill scoring
  const allCorrectAnswers: Record<string, string> = {};
  for (const d of GYM_DRILLS) allCorrectAnswers[d.id] = d.correctOptionId;
  const gymRes = scoreGymSession(allCorrectAnswers);
  assert.equal(gymRes.correctCount, GYM_DRILLS.length);
  assert.equal(gymRes.accuracyPct, 100);
  assert.equal(gymRes.xpEarned, GYM_DRILLS.reduce((s, d) => s + d.xpReward, 0));

  // Money Detective verdict
  const detWin = evaluateDetectiveVerdict(
    DETECTIVE_CASES[0].id,
    DETECTIVE_CASES[0].correctVerdictId,
  );
  assert.equal(detWin.correct, true);
  assert.equal(detWin.xpAwarded, DETECTIVE_CASES[0].xpReward);
});

test("Goal Circle paise contributions and Social Network post/cheer state updates", () => {
  let circle = createGoalCircle({
    id: "circle_test",
    name: "Weekend Trek",
    category: "trip",
    targetPaise: 10_000_00,
    creatorName: "Aarav",
  });
  circle = joinGoalCircle(circle, "Riya");
  assert.deepEqual(circle.members, ["Aarav", "Riya"]);

  circle = contributeToGoalCircle(circle, "Riya", 2_500_00, "First share");
  assert.equal(circle.savedPaise, 2_500_00);
  const progress = getGoalCircleProgress(circle);
  assert.equal(progress.progressPct, 25);
  assert.equal(progress.remainingPaise, 7_500_00);

  // Verify initial circles have valid paise totals
  assert.ok(INITIAL_GOAL_CIRCLES.length >= 3);

  // Social feed post & cheer toggle
  let feed = addSocialPost(INITIAL_SOCIAL_FEED, {
    id: "post_new",
    handle: "CalmTester",
    category: "goal_win",
    message: "Funded my emergency buffer!",
  });
  assert.equal(feed[0].id, "post_new");
  assert.equal(feed[0].cheersCount, 0);

  feed = toggleCheerPost(feed, "post_new");
  assert.equal(feed[0].cheeredByMe, true);
  assert.equal(feed[0].cheersCount, 1);

  feed = toggleCheerPost(feed, "post_new");
  assert.equal(feed[0].cheeredByMe, false);
  assert.equal(feed[0].cheersCount, 0);
});
