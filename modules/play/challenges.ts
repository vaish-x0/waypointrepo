// Pure evaluators & definitions for Financial Escape Challenge, Escape Rooms,
// Financial Intelligence Gym, and Money Detective.

import { reversePlanGoal, type GoalInput } from "../../finance_engine/engine.ts";
import { aarav } from "../../datasets/aarav.ts";
import { asha } from "../../datasets/asha.ts";
import type {
  DetectiveCase,
  EscapeChallenge,
  EscapeResolution,
  EscapeRoomPuzzle,
  GymDrill,
  GymSessionResult,
} from "./types.ts";

// --- Feature #27: Financial Escape Challenge ---

export const ESCAPE_CHALLENGES: EscapeChallenge[] = [
  {
    id: "shock_market_dip",
    title: "Escape the Late-Stage Dip",
    shockTitle: "Market Dip (−15% Shock) & Price Spike",
    shockDescription:
      "Your goal cost jumped by 5% and expected return dropped to 4% right before your 24-month deadline.",
    baseGoal: aarav.goals[0],
    baseSurplusPaise: aarav.surplus,
    shockedSurplusPaise: aarav.surplus,
    shockedTargetPaise: Math.round(aarav.goals[0].target * 1.05),
    assumptions: { annualReturn: 0.04, annualInflation: 0.05 },
    actions: [
      {
        id: "extend_6m_and_trim",
        label: "Extend deadline by 6 months & add ₹600/mo from discretionary spend",
        description: "Gives the plan breathing room while keeping money in calm, low-risk debt.",
        surplusDeltaPaise: 600_00,
        monthsDelta: 6,
        annualReturnOverride: 0.07,
        tag: "calm",
      },
      {
        id: "do_nothing",
        label: "Do nothing and hope the gap closes on its own",
        description: "Leaves the shortfall unaddressed at 4% return.",
        surplusDeltaPaise: 0,
        monthsDelta: 0,
        tag: "impulsive",
      },
      {
        id: "pause_contributions",
        label: "Pause contributions (−₹1,000/mo) and wait for a miracle",
        description: "Reduces surplus further while keeping the same tight deadline.",
        surplusDeltaPaise: -1_000_00,
        monthsDelta: 0,
        tag: "impulsive",
      },
    ],
  },
  {
    id: "shock_rent_hike",
    title: "Escape the Rent Hike Squeeze",
    shockTitle: "Rent +₹3,000/mo Unexpected Increase",
    shockDescription:
      "Your monthly rent rises by ₹3,000, squeezing your available surplus for the ₹1,00,000 laptop goal.",
    baseGoal: asha.goals[0],
    baseSurplusPaise: 7_000_00,
    shockedSurplusPaise: 4_000_00,
    shockedTargetPaise: asha.goals[0].target,
    assumptions: { annualReturn: 0.07, annualInflation: 0.05 },
    actions: [
      {
        id: "extend_9m_and_buffer",
        label: "Extend laptop horizon by 9 months & trim ₹1,000/mo takeout",
        description: "Matches the lower surplus without touching your emergency buffer.",
        surplusDeltaPaise: 1_000_00,
        monthsDelta: 9,
        tag: "buffer",
      },
      {
        id: "keep_deadline_no_cut",
        label: "Keep the 18-month deadline with ₹4,000/mo surplus",
        description: "Leaves a monthly shortfall every single month.",
        surplusDeltaPaise: 0,
        monthsDelta: 0,
        tag: "impulsive",
      },
    ],
  },
];

export function resolveEscapeChallenge(
  challengeId: string,
  actionId: string,
): EscapeResolution {
  const challenge = ESCAPE_CHALLENGES.find((c) => c.id === challengeId);
  if (!challenge) {
    throw new RangeError(`Unknown escape challenge: ${challengeId}`);
  }
  const action = challenge.actions.find((a) => a.id === actionId);
  if (!action) {
    throw new RangeError(`Unknown escape action ${actionId} for challenge ${challengeId}`);
  }

  const adjustedGoal: GoalInput = {
    ...challenge.baseGoal,
    target: challenge.shockedTargetPaise,
    months: Math.max(1, challenge.baseGoal.months + action.monthsDelta),
  };
  const resultingSurplusPaise = Math.max(0, challenge.shockedSurplusPaise + action.surplusDeltaPaise);
  const assumptions = {
    annualReturn: action.annualReturnOverride ?? challenge.assumptions.annualReturn,
    annualInflation: challenge.assumptions.annualInflation,
  };

  const plan = reversePlanGoal(adjustedGoal, resultingSurplusPaise, assumptions);
  const escaped =
    plan.status === "achievable_within_horizon" || plan.status === "already_funded";

  return {
    challengeId,
    actionId,
    escaped,
    requiredMonthlyPaise: plan.requiredMonthly,
    resultingSurplusPaise,
    monthlyGapPaise: plan.monthlyGap,
    status: plan.status,
    xpAwarded: escaped ? 80 : 20,
    explanation: escaped
      ? "Goal rescued! Your adjusted surplus covers the exact engine requirement within the horizon."
      : `Still short by ₹${Math.ceil(plan.monthlyGap / 100)}/mo. Try extending the horizon or boosting surplus.`,
  };
}

// --- Feature #37: Finance x Escape Rooms ---

export const ESCAPE_ROOMS: EscapeRoomPuzzle[] = [
  {
    id: "room_1_inflation_lock",
    order: 1,
    roomTitle: "Room 1: The Inflation Lock",
    clue: "A laptop costs ₹1,00,000 today. Inflation is 5% per year and your horizon is 12 months. What amount do you actually need at month 12?",
    hint: "Add 5% of ₹1,00,000 to today's price.",
    choices: [
      { id: "c_100k", label: "₹1,00,000" },
      { id: "c_105k", label: "₹1,05,000" },
      { id: "c_110k", label: "₹1,10,000" },
    ],
    correctChoiceId: "c_105k",
    explanation: "At 5% effective annual inflation over 12 months, ₹1,00,000 becomes ₹1,05,000.",
    xpReward: 45,
  },
  {
    id: "room_2_buffer_vault",
    order: 2,
    roomTitle: "Room 2: The Buffer Vault",
    clue: "You have ₹40,000 saved for a bike and ₹30,000 in a separate emergency fund. Which number belongs in your bike goal's 'already saved' field?",
    hint: "Never double-count your emergency cushion as goal money.",
    choices: [
      { id: "c_40k", label: "₹40,000 only" },
      { id: "c_70k", label: "₹70,000 combined" },
      { id: "c_30k", label: "₹30,000 emergency fund" },
    ],
    correctChoiceId: "c_40k",
    explanation: "Keeping the ₹30,000 emergency fund separate protects your bike plan from surprise bills.",
    xpReward: 50,
  },
  {
    id: "room_3_priority_gate",
    order: 3,
    roomTitle: "Room 3: The Priority Gate",
    clue: "Your monthly surplus is ₹8,000. Priority 1 (Laptop) needs ₹6,000/mo and Priority 2 (Trip) needs ₹4,000/mo. Under Priority-First allocation, how much goes to Priority 2?",
    hint: "Fund Priority 1 completely first; allocate the remainder to Priority 2.",
    choices: [
      { id: "c_0", label: "₹0/mo" },
      { id: "c_2k", label: "₹2,000/mo" },
      { id: "c_4k", label: "₹4,000/mo" },
    ],
    correctChoiceId: "c_2k",
    explanation: "₹8,000 − ₹6,000 (P1) leaves ₹2,000/mo for P2 (partially funded).",
    xpReward: 60,
  },
];

export function getEscapeRoomStatuses(solvedRoomIds: string[]) {
  const solved = new Set(solvedRoomIds);
  return ESCAPE_ROOMS.map((room, index) => {
    const prevRoom = index === 0 ? null : ESCAPE_ROOMS[index - 1];
    const unlocked = prevRoom === null || solved.has(prevRoom.id);
    return {
      ...room,
      unlocked,
      solved: solved.has(room.id),
    };
  });
}

export function validateEscapeRoomAnswer(
  roomId: string,
  choiceId: string,
): {
  room: EscapeRoomPuzzle;
  correct: boolean;
  xpAwarded: number;
  explanation: string;
} {
  const room = ESCAPE_ROOMS.find((r) => r.id === roomId);
  if (!room) {
    throw new RangeError(`Unknown escape room: ${roomId}`);
  }
  const choiceExists = room.choices.some((c) => c.id === choiceId);
  if (!choiceExists) {
    throw new RangeError(`Unknown choice ${choiceId} for room ${roomId}`);
  }
  const correct = choiceId === room.correctChoiceId;
  return {
    room,
    correct,
    xpAwarded: correct ? room.xpReward : 0,
    explanation: room.explanation,
  };
}

// --- Feature #31: Financial Intelligence Gym ---

export const GYM_DRILLS: GymDrill[] = [
  {
    id: "gym_inflation_1",
    topic: "inflation",
    question: "If a goal costs ₹1,00,000 today and inflation is 5%/yr, what happens if you only save ₹1,00,000 over 2 years?",
    options: [
      { id: "a", label: "You will be short of the actual purchase-day price" },
      { id: "b", label: "You will have extra money left over" },
      { id: "c", label: "Inflation does not affect consumer goods" },
    ],
    correctOptionId: "a",
    explanation: "Prices rise with inflation each year, so static targets leave a purchase-day shortfall.",
    xpReward: 25,
  },
  {
    id: "gym_debt_vs_equity_1",
    topic: "debt_vs_equity",
    question: "You need ₹1,20,000 in 18 months for a laptop. Which illustrative bucket matches that short horizon best?",
    options: [
      { id: "a", label: "High-volatility equity tips" },
      { id: "b", label: "Low-volatility debt / liquid option" },
      { id: "c", label: "Unsecured personal loan" },
    ],
    correctOptionId: "b",
    explanation: "Short horizons (<24 months) prioritize capital stability over chasing volatile returns.",
    xpReward: 25,
  },
  {
    id: "gym_panic_exit_1",
    topic: "panic_exit",
    question: "A balanced portfolio drops 12% temporarily. What is the biggest risk of panic-selling everything immediately?",
    options: [
      { id: "a", label: "Locking in a temporary dip permanently" },
      { id: "b", label: "Instant guaranteed profit" },
      { id: "c", label: "Zero effect on your goal timeline" },
    ],
    correctOptionId: "a",
    explanation: "Panic exits turn paper dips into permanent losses and derail long-term plans.",
    xpReward: 25,
  },
  {
    id: "gym_emergency_buffer_1",
    topic: "emergency_buffer",
    question: "Why should your emergency fund live separately from your bike or trip goal?",
    options: [
      { id: "a", label: "So unexpected medical or repair bills don't force you to raid goal savings" },
      { id: "b", label: "So you can spend both at the same time" },
      { id: "c", label: "Emergency funds earn 50% guaranteed return" },
    ],
    correctOptionId: "a",
    explanation: "Separating your emergency cushion keeps goal timelines steady when surprises happen.",
    xpReward: 25,
  },
];

export function scoreGymSession(answers: Record<string, string>): GymSessionResult {
  let correctCount = 0;
  let xpEarned = 0;
  const breakdown = GYM_DRILLS.map((drill) => {
    const picked = answers[drill.id];
    const correct = picked === drill.correctOptionId;
    if (correct) {
      correctCount += 1;
      xpEarned += drill.xpReward;
    }
    return {
      drillId: drill.id,
      correct,
      correctOptionId: drill.correctOptionId,
      explanation: drill.explanation,
    };
  });

  const totalQuestions = GYM_DRILLS.length;
  const accuracyPct = totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);
  if (Object.keys(answers).length > 0 && xpEarned === 0) {
    xpEarned = 10; // Participation XP for trying the drills
  }

  return {
    totalQuestions,
    correctCount,
    accuracyPct,
    xpEarned,
    breakdown,
  };
}

// --- Feature #33: Money Detective ---

export const DETECTIVE_CASES: DetectiveCase[] = [
  {
    id: "case_zero_cost_emi",
    title: "The 'Zero-Cost' Gadget EMI",
    claimText:
      "A store ad says: 'Buy this ₹60,000 phone at 0% EMI! Just ₹5,000/mo for 12 months.'",
    trapType: "hidden_fee",
    clues: [
      "Clue 1: The cash discount of ₹4,500 is removed if you pick the EMI option.",
      "Clue 2: A ₹1,499 'processing fee' plus 18% GST is added to month 1's bill.",
      "Clue 3: Total outflow is ₹61,769 instead of ₹55,500 cash price.",
    ],
    verdictOptions: [
      { id: "v_hidden_fee", label: "Hidden Fee Trap — lost cash discount + processing fee" },
      { id: "v_true_zero", label: "Truly free money — zero extra cost" },
      { id: "v_inflation_win", label: "Guaranteed wealth builder" },
    ],
    correctVerdictId: "v_hidden_fee",
    explanation:
      "Foregone cash discounts and processing fees often make '0% EMI' cost ~10–15% effective annual interest.",
    xpReward: 55,
  },
  {
    id: "case_finfluencer_double",
    title: "The 'Guaranteed 24% Monthly' Reel",
    claimText:
      "A viral reel claims: 'Put ₹20,000 in this secret trading group for guaranteed 24% returns every month!'",
    trapType: "finfluencer_hype",
    clues: [
      "Clue 1: No regulated market instrument can legally promise guaranteed 24% monthly returns.",
      "Clue 2: Comments asking for audited statements are deleted.",
      "Clue 3: Upfront 'VIP signal fee' of ₹2,500 is required before joining.",
    ],
    verdictOptions: [
      { id: "v_hype_scam", label: "Finfluencer Hype / Red Flag — impossible guaranteed return" },
      { id: "v_safe_debt", label: "Normal debt mutual fund" },
      { id: "v_govt_bond", label: "Risk-free government bond" },
    ],
    correctVerdictId: "v_hype_scam",
    explanation:
      "Guaranteed high-return promises are classic red flags. Legitimate market returns are never guaranteed.",
    xpReward: 55,
  },
  {
    id: "case_flat_price_planner",
    title: "The Frozen Wedding Budget",
    claimText:
      "A planner saves exact ₹10,00,000 for a 3-year wedding without adjusting for 6% annual cost inflation.",
    trapType: "inflation_trap",
    clues: [
      "Clue 1: Venue and catering quotes rise ~6% per year.",
      "Clue 2: In 3 years, a ₹10,00,000 wedding today costs ~₹11,91,016.",
      "Clue 3: Ignoring inflation creates a ~₹1.91L surprise gap.",
    ],
    verdictOptions: [
      { id: "v_inflation_trap", label: "Inflation Trap — static target underestimates future cost" },
      { id: "v_hidden_fee", label: "Hidden bank fee" },
      { id: "v_no_issue", label: "No issue — prices never change over 3 years" },
    ],
    correctVerdictId: "v_inflation_trap",
    explanation:
      "Multi-year goals must be adjusted for expected inflation so your saved corpus matches purchase-day reality.",
    xpReward: 55,
  },
];

export function evaluateDetectiveVerdict(
  caseId: string,
  verdictId: string,
): {
  detectiveCase: DetectiveCase;
  correct: boolean;
  xpAwarded: number;
  explanation: string;
} {
  const detectiveCase = DETECTIVE_CASES.find((c) => c.id === caseId);
  if (!detectiveCase) {
    throw new RangeError(`Unknown detective case: ${caseId}`);
  }
  const validVerdict = detectiveCase.verdictOptions.some((v) => v.id === verdictId);
  if (!validVerdict) {
    throw new RangeError(`Unknown verdict ${verdictId} for case ${caseId}`);
  }
  const correct = verdictId === detectiveCase.correctVerdictId;
  return {
    detectiveCase,
    correct,
    xpAwarded: correct ? detectiveCase.xpReward : 10,
    explanation: detectiveCase.explanation,
  };
}
