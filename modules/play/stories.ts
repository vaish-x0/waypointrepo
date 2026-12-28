// Pure story branching, Netflix-style mini-episodes, and Financial Multiverse comparator.
// Uses datasets/aarav.ts and finance_engine/engine.ts directly for grounded numbers.

import { reversePlanGoal, type GoalInput } from "../../finance_engine/engine.ts";
import { aarav } from "../../datasets/aarav.ts";
import { asha } from "../../datasets/asha.ts";
import type {
  EpisodeChapter,
  MultiverseTimeline,
  PlayTag,
  StoryChoice,
  StoryNode,
  StoryScenario,
} from "./types.ts";

// --- Feature #30: Choose Your Story ---

export const STORY_SCENARIOS: StoryScenario[] = [
  {
    id: "aarav_bike_dilemma",
    title: "Aarav's 24-Month Bike Plan",
    personaName: "Aarav (23, Indore)",
    hook: "You earn ₹35,000/mo with ₹3,000/mo surplus for your ₹1,20,000 bike (₹40,000 saved). A festive sale and a friend's hot stock tip both show up today.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        title: "The Festive Deal & The Tip",
        narrative:
          "A dealer offers a limited-time bike EMI, while a friend insists you put your ₹40,000 saved into a high-volatility small-cap tip to double it in a year.",
        isEnding: false,
        choices: [
          {
            id: "keep_debt_plan",
            label: "Stick to a 7% debt fund + ₹3,000/mo and check inflation",
            nextNodeId: "month_12_dip",
            tag: "calm",
            xpDelta: 40,
            consequenceNote: "Your ₹40,000 base stays protected from sudden equity drawdowns.",
          },
          {
            id: "chase_tip",
            label: "Move the ₹40,000 into the friend's hot equity tip",
            nextNodeId: "tip_crash",
            tag: "impulsive",
            xpDelta: 15,
            consequenceNote: "Short-term money is now exposed to sharp market swings.",
          },
        ],
      },
      month_12_dip: {
        id: "month_12_dip",
        title: "Month 12: Unexpected Minor Repair",
        narrative:
          "Your current commute needs a ₹4,000 repair. You have a separate emergency fund outside this bike goal.",
        isEnding: false,
        choices: [
          {
            id: "use_emergency_fund",
            label: "Use your separate emergency fund and keep the ₹3,000/mo bike SIP",
            nextNodeId: "ending_calm_delivery",
            tag: "buffer",
            xpDelta: 50,
            consequenceNote: "Emergency fund did its job; your bike timeline stayed untouched.",
          },
          {
            id: "pause_bike_sip",
            label: "Pause the bike goal for 2 months to pay cash from surplus",
            nextNodeId: "ending_steady_extension",
            tag: "steady",
            xpDelta: 35,
            consequenceNote: "Extending by 2 months kept the goal alive without high-interest debt.",
          },
        ],
      },
      tip_crash: {
        id: "tip_crash",
        title: "Month 9: A 20% Market Pullback",
        narrative:
          "The small-cap pick drops 20% right as bike prices rise 5% with inflation. You now face a wider funding gap.",
        isEnding: false,
        choices: [
          {
            id: "shift_back_and_extend",
            label: "Accept the lesson, shift to debt, and extend the deadline by 4 months",
            nextNodeId: "ending_steady_extension",
            tag: "calm",
            xpDelta: 40,
            consequenceNote: "Resetting the timeline stopped further losses.",
          },
          {
            id: "double_down_margin",
            label: "Borrow ₹15,000 on a credit card to average down",
            nextNodeId: "ending_debt_trap",
            tag: "impulsive",
            xpDelta: 10,
            consequenceNote: "High-interest debt compounds against your goal.",
          },
        ],
      },
      ending_calm_delivery: {
        id: "ending_calm_delivery",
        title: "Ending: Calm On-Time Delivery",
        narrative:
          "By keeping your emergency buffer separate and avoiding short-term market bets, you reach the inflation-adjusted bike price with zero stress.",
        isEnding: true,
        endingSummary: "Calm Planner outcome — timeline protected, emergency buffer respected.",
        choices: [],
      },
      ending_steady_extension: {
        id: "ending_steady_extension",
        title: "Ending: Flexible Timeline Win",
        narrative:
          "Shifting your target date by a few months absorbed the bump cleanly without touching high-cost loans.",
        isEnding: true,
        endingSummary: "Steady Sprinter outcome — flexibility beat panic.",
        choices: [],
      },
      ending_debt_trap: {
        id: "ending_debt_trap",
        title: "Ending: Costly Detour",
        narrative:
          "Card interest ate into your ₹3,000/mo surplus, pushing the bike even further away. Next run, protect short-term cash first.",
        isEnding: true,
        endingSummary: "Lesson learned — never fund volatile bets with borrowed money.",
        choices: [],
      },
    },
  },
  {
    id: "riya_laptop_upgrade",
    title: "Riya's Laptop vs. Weekend Trip",
    personaName: "Riya (24, Bengaluru)",
    hook: `Inspired by ${asha.name}'s ₹1,00,000 laptop goal: a spontaneous long-weekend trip pops up mid-plan.`,
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        title: "The Group Chat Invite",
        narrative:
          "Friends plan a ₹15,000 trip this month. Your priority-1 laptop needs ₹5,000/mo, and you have ₹12,000/mo total surplus.",
        isEnding: false,
        choices: [
          {
            id: "fund_p1_first",
            label: "Fund the P1 laptop ₹5,000 first, cap trip budget to leftover surplus",
            nextNodeId: "ending_balanced_win",
            tag: "calm",
            xpDelta: 50,
            consequenceNote: "Priority-first allocation kept both goals honest.",
          },
          {
            id: "raid_laptop_saved",
            label: "Take ₹10,000 from laptop savings and catch up later",
            nextNodeId: "ending_stretched",
            tag: "impulsive",
            xpDelta: 15,
            consequenceNote: "Your laptop monthly requirement jumped immediately.",
          },
        ],
      },
      ending_balanced_win: {
        id: "ending_balanced_win",
        title: "Ending: Priority-First Win",
        narrative:
          "You enjoyed the trip guilt-free because your P1 laptop contribution was already locked in.",
        isEnding: true,
        endingSummary: "Priority-first clarity kept both goals on track.",
        choices: [],
      },
      ending_stretched: {
        id: "ending_stretched",
        title: "Ending: Tight Catch-Up",
        narrative:
          "Raiding P1 savings forced a tighter budget for the next 12 months. Priority-first helps prevent regret.",
        isEnding: true,
        endingSummary: "Lesson learned — protect P1 savings from P2 impulses.",
        choices: [],
      },
    },
  },
];

export function advanceStory(
  scenarioId: string,
  currentNodeId: string,
  choiceId: string,
): {
  scenario: StoryScenario;
  nextNode: StoryNode;
  choice: StoryChoice;
  xpDelta: number;
  tag: PlayTag;
  isEnding: boolean;
} {
  const scenario = STORY_SCENARIOS.find((s) => s.id === scenarioId);
  if (!scenario) {
    throw new RangeError(`Unknown story scenario: ${scenarioId}`);
  }
  const currentNode = scenario.nodes[currentNodeId];
  if (!currentNode) {
    throw new RangeError(`Unknown story node: ${currentNodeId}`);
  }
  if (currentNode.isEnding) {
    throw new RangeError(`Story node ${currentNodeId} is already an ending`);
  }
  const choice = currentNode.choices.find((c) => c.id === choiceId);
  if (!choice) {
    throw new RangeError(`Unknown choice ${choiceId} on node ${currentNodeId}`);
  }
  const nextNode = scenario.nodes[choice.nextNodeId];
  if (!nextNode) {
    throw new RangeError(`Broken story link to node ${choice.nextNodeId}`);
  }
  return {
    scenario,
    nextNode,
    choice,
    xpDelta: choice.xpDelta,
    tag: choice.tag,
    isEnding: nextNode.isEnding,
  };
}

// --- Feature #36: Finance x Netflix (20-second bingeable episodes) ---

export const EPISODE_CATALOG: EpisodeChapter[] = [
  {
    id: "ep_s1_e1_sticker_trap",
    season: 1,
    episodeNumber: 1,
    title: "The Sticker-Price Illusion",
    durationLabel: "20 sec read",
    summary: "Why a ₹1,20,000 bike today costs ₹1,32,300 in 24 months at 5% inflation.",
    dilemmaPrompt: "When planning a 2-year purchase, which target should you fund?",
    options: [
      {
        id: "opt_today",
        label: "Today's ₹1,20,000 sticker price",
        tag: "impulsive",
        feedback: "At 5% annual inflation, you'd arrive ₹12,300 short on purchase day.",
      },
      {
        id: "opt_inflated",
        label: "Inflation-adjusted ₹1,32,300",
        tag: "calm",
        feedback: "Spot on — baking inflation in upfront prevents last-minute EMI surprises.",
      },
    ],
    takeaway: "Always plan for what the goal will cost on purchase day, not today.",
    xpReward: 35,
  },
  {
    id: "ep_s1_e2_savings_drag",
    season: 1,
    episodeNumber: 2,
    title: "The 3% Cash Drag",
    durationLabel: "20 sec read",
    summary: "Keeping 2-year goal money in a 3% savings account while prices rise at 5%.",
    dilemmaPrompt: "What happens when return (3%) is lower than inflation (5%)?",
    options: [
      {
        id: "opt_loses_ground",
        label: "Purchasing power shrinks, so you must save more each month",
        tag: "calm",
        feedback: "Correct — low-yield cash loses ground against rising prices.",
      },
      {
        id: "opt_safe_and_free",
        label: "It grows faster than inflation because it's risk-free",
        tag: "impulsive",
        feedback: "Safe nominal balance doesn't mean safe purchasing power.",
      },
    ],
    takeaway: "Match horizon and safety: 7% illustrative debt beats 3% idle cash without equity swings.",
    xpReward: 35,
  },
  {
    id: "ep_s1_e3_emergency_wall",
    season: 1,
    episodeNumber: 3,
    title: "The Emergency Firewall",
    durationLabel: "20 sec read",
    summary: "One hospital or laptop repair bill can derail a goal if your buffer isn't separate.",
    dilemmaPrompt: "Should your emergency fund count toward your bike goal's 'already saved'?",
    options: [
      {
        id: "opt_keep_separate",
        label: "No — keep emergency buffer strictly separate",
        tag: "buffer",
        feedback: "Yes! Mixing them creates false confidence and forces panic withdrawals.",
      },
      {
        id: "opt_combine",
        label: "Yes — combine them so the goal looks closer",
        tag: "impulsive",
        feedback: "Counting emergency cash twice leaves you exposed when real surprises hit.",
      },
    ],
    takeaway: "A separate emergency fund keeps your goal plan calm during life surprises.",
    xpReward: 35,
  },
  {
    id: "ep_s1_e4_panic_exit",
    season: 1,
    episodeNumber: 4,
    title: "Why Panic Exits Hurt",
    durationLabel: "20 sec read",
    summary: "Selling after a sudden 15% dip locks in losses right before recovery.",
    dilemmaPrompt: "If a short-term goal is 6 months away, what's the calmer move?",
    options: [
      {
        id: "opt_de_risk_early",
        label: "Hold near-term goal money in low-volatility debt from the start",
        tag: "calm",
        feedback: "Exactly — protecting capital near the deadline avoids forced panic exits.",
      },
      {
        id: "opt_wait_for_crash",
        label: "Stay 100% in high-risk assets and hope to time the top",
        tag: "yield",
        feedback: "Timing the exit within 6 months exposes your purchase date to market luck.",
      },
    ],
    takeaway: "Near a deadline, protecting what you have matters more than chasing extra upside.",
    xpReward: 35,
  },
];

export function resolveEpisodeChoice(
  episodeId: string,
  optionId: string,
): {
  episode: EpisodeChapter;
  selectedOption: EpisodeChapter["options"][number];
  xpReward: number;
} {
  const episode = EPISODE_CATALOG.find((e) => e.id === episodeId);
  if (!episode) {
    throw new RangeError(`Unknown episode ID: ${episodeId}`);
  }
  const selectedOption = episode.options.find((o) => o.id === optionId);
  if (!selectedOption) {
    throw new RangeError(`Unknown option ${optionId} for episode ${episodeId}`);
  }
  return {
    episode,
    selectedOption,
    xpReward: episode.xpReward,
  };
}

// --- Feature #34: Financial Multiverse (3 parallel timelines via finance_engine) ---

export function compareMultiverseTimelines(
  baseGoal: GoalInput = aarav.goals[0],
  baseSurplusPaise: number = aarav.surplus,
): MultiverseTimeline[] {
  const conservativeAssumptions = { annualReturn: 0.07, annualInflation: 0.05 };
  const conservativePlan = reversePlanGoal(baseGoal, baseSurplusPaise, conservativeAssumptions);

  const balancedSurplus = baseSurplusPaise + 1_000_00; // +₹1,000/mo from trimming impulse spend
  const balancedAssumptions = { annualReturn: 0.07, annualInflation: 0.05 };
  const balancedPlan = reversePlanGoal(baseGoal, balancedSurplus, balancedAssumptions);

  // Impulsive timeline: raids ₹20,000 from saved (clamped >= 0), leaves money in 3% savings, trims surplus by ₹1,000/mo
  const impulsiveGoal: GoalInput = {
    ...baseGoal,
    saved: Math.max(0, baseGoal.saved - 20_000_00),
  };
  const impulsiveSurplus = Math.max(0, baseSurplusPaise - 1_000_00);
  const impulsiveAssumptions = { annualReturn: 0.03, annualInflation: 0.05 };
  const impulsivePlan = reversePlanGoal(impulsiveGoal, impulsiveSurplus, impulsiveAssumptions);

  return [
    {
      id: "conservative",
      label: "Timeline A: Steady & Calm",
      description: "Keeps current savings untouched in 7% illustrative debt with current surplus.",
      assumptions: conservativeAssumptions,
      surplusPaise: baseSurplusPaise,
      goal: baseGoal,
      requiredMonthlyPaise: conservativePlan.requiredMonthly,
      affordableMonthlyPaise: conservativePlan.affordableMonthly,
      monthlyGapPaise: conservativePlan.monthlyGap,
      status: conservativePlan.status,
      takeaway:
        conservativePlan.monthlyGap === 0
          ? "Achievable on time without extra risk."
          : `Leaves a ₹${Math.round(conservativePlan.monthlyGap / 100)}/mo gap — a small top-up or timeline shift closes it.`,
    },
    {
      id: "balanced",
      label: "Timeline B: +₹1,000/mo Discipline",
      description: "Redirects ₹1,000/mo of discretionary spend into the same 7% debt plan.",
      assumptions: balancedAssumptions,
      surplusPaise: balancedSurplus,
      goal: baseGoal,
      requiredMonthlyPaise: balancedPlan.requiredMonthly,
      affordableMonthlyPaise: balancedPlan.affordableMonthly,
      monthlyGapPaise: balancedPlan.monthlyGap,
      status: balancedPlan.status,
      takeaway: "Small monthly surplus boosts often close a gap faster than chasing risky returns.",
    },
    {
      id: "impulsive",
      label: "Timeline C: Impulse Raid + 3% Cash",
      description: "Spends ₹20,000 of saved cash today, leaves the rest at 3%, and trims ₹1,000/mo surplus.",
      assumptions: impulsiveAssumptions,
      surplusPaise: impulsiveSurplus,
      goal: impulsiveGoal,
      requiredMonthlyPaise: impulsivePlan.requiredMonthly,
      affordableMonthlyPaise: impulsivePlan.affordableMonthly,
      monthlyGapPaise: impulsivePlan.monthlyGap,
      status: impulsivePlan.status,
      takeaway: "Raiding goal savings and sitting below inflation creates a steep monthly shortfall.",
    },
  ];
}
