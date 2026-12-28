// Pure mock state helpers for Goal Circles (#28) and Finance Social Network (#39).
// All monetary values are whole safe-integer paise (100 paise = ₹1).

import type {
  GoalCircle,
  GoalCircleCategory,
  SocialFeedPost,
  SocialPostCategory,
} from "./types.ts";

// --- Feature #28: Goal Circles ---

export const INITIAL_GOAL_CIRCLES: GoalCircle[] = [
  {
    id: "circle_goa_trip",
    name: "Goa Reunion Trip",
    category: "trip",
    targetPaise: 60_000_00,
    savedPaise: 25_000_00,
    members: ["Asha", "Kabir", "Meera"],
    contributions: [
      { memberName: "Asha", amountPaise: 10_000_00, note: "Month 1 pool" },
      { memberName: "Kabir", amountPaise: 8_000_00, note: "Flight fund" },
      { memberName: "Meera", amountPaise: 7_000_00, note: "Stay deposit" },
    ],
  },
  {
    id: "circle_flat_deposit",
    name: "2BHK Flat Deposit",
    category: "flat_deposit",
    targetPaise: 1_50_000_00,
    savedPaise: 90_000_00,
    members: ["Rohan", "Neha"],
    contributions: [
      { memberName: "Rohan", amountPaise: 45_000_00, note: "Half deposit saved" },
      { memberName: "Neha", amountPaise: 45_000_00, note: "Half deposit saved" },
    ],
  },
  {
    id: "circle_wedding_gift",
    name: "Family Wedding Fund",
    category: "wedding",
    targetPaise: 2_00_000_00,
    savedPaise: 50_000_00,
    members: ["Ananya", "Vikram", "Diya"],
    contributions: [
      { memberName: "Ananya", amountPaise: 20_000_00 },
      { memberName: "Vikram", amountPaise: 15_000_00 },
      { memberName: "Diya", amountPaise: 15_000_00 },
    ],
  },
];

function requirePositivePaise(value: number, label: string) {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive safe integer in paise`);
  }
}

export function createGoalCircle(input: {
  id: string;
  name: string;
  category: GoalCircleCategory;
  targetPaise: number;
  creatorName: string;
}): GoalCircle {
  if (!input.id.trim() || !input.name.trim() || !input.creatorName.trim()) {
    throw new RangeError("Circle id, name, and creatorName must be non-empty");
  }
  requirePositivePaise(input.targetPaise, "targetPaise");
  return {
    id: input.id.trim(),
    name: input.name.trim(),
    category: input.category,
    targetPaise: input.targetPaise,
    savedPaise: 0,
    members: [input.creatorName.trim()],
    contributions: [],
  };
}

export function joinGoalCircle(circle: GoalCircle, memberName: string): GoalCircle {
  const cleanName = memberName.trim();
  if (!cleanName) {
    throw new RangeError("memberName must be non-empty");
  }
  if (circle.members.includes(cleanName)) {
    return circle;
  }
  return {
    ...circle,
    members: [...circle.members, cleanName],
  };
}

export function contributeToGoalCircle(
  circle: GoalCircle,
  memberName: string,
  amountPaise: number,
  note?: string,
): GoalCircle {
  const cleanName = memberName.trim();
  if (!cleanName) {
    throw new RangeError("memberName must be non-empty");
  }
  requirePositivePaise(amountPaise, "amountPaise");
  const nextSaved = circle.savedPaise + amountPaise;
  if (!Number.isSafeInteger(nextSaved)) {
    throw new RangeError("Total savedPaise exceeds safe integer limit");
  }
  const nextMembers = circle.members.includes(cleanName)
    ? circle.members
    : [...circle.members, cleanName];

  return {
    ...circle,
    savedPaise: nextSaved,
    members: nextMembers,
    contributions: [
      ...circle.contributions,
      {
        memberName: cleanName,
        amountPaise,
        ...(note && note.trim() ? { note: note.trim() } : {}),
      },
    ],
  };
}

export function getGoalCircleProgress(circle: GoalCircle): {
  savedPaise: number;
  targetPaise: number;
  remainingPaise: number;
  progressPct: number;
} {
  const remainingPaise = Math.max(0, circle.targetPaise - circle.savedPaise);
  const rawPct = circle.targetPaise === 0 ? 100 : (circle.savedPaise / circle.targetPaise) * 100;
  const progressPct = Math.min(100, Math.max(0, Math.round(rawPct)));
  return {
    savedPaise: circle.savedPaise,
    targetPaise: circle.targetPaise,
    remainingPaise,
    progressPct,
  };
}

// --- Feature #39: Finance Social Network ---

export const INITIAL_SOCIAL_FEED: SocialFeedPost[] = [
  {
    id: "post_1",
    handle: "CalmIndore23",
    category: "milestone",
    message: "Hit 50% on my 24-month bike goal without touching my separate emergency fund.",
    createdAtLabel: "2h ago",
    cheersCount: 14,
    cheeredByMe: false,
  },
  {
    id: "post_2",
    handle: "SteadyBengaluru",
    category: "lesson",
    message: "Extended my laptop deadline by 3 months instead of taking a high-fee EMI. Zero stress.",
    createdAtLabel: "5h ago",
    cheersCount: 21,
    cheeredByMe: true,
  },
  {
    id: "post_3",
    handle: "BufferBuilder99",
    category: "streak",
    message: "7-day check-in streak! Automated ₹1,000 extra into my short-term buffer.",
    createdAtLabel: "1d ago",
    cheersCount: 9,
    cheeredByMe: false,
  },
];

export function addSocialPost(
  feed: SocialFeedPost[],
  input: {
    id?: string;
    handle: string;
    category: SocialPostCategory;
    message: string;
  },
): SocialFeedPost[] {
  const cleanHandle = input.handle.trim() || "AnonymousPlanner";
  const cleanMessage = input.message.trim();
  if (!cleanMessage) {
    throw new RangeError("Post message cannot be empty");
  }
  const newPost: SocialFeedPost = {
    id: input.id ?? `post_${feed.length + 1}_${cleanHandle.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
    handle: cleanHandle,
    category: input.category,
    message: cleanMessage,
    createdAtLabel: "Just now",
    cheersCount: 0,
    cheeredByMe: false,
  };
  return [newPost, ...feed];
}

export function toggleCheerPost(feed: SocialFeedPost[], postId: string): SocialFeedPost[] {
  return feed.map((post) => {
    if (post.id !== postId) return post;
    const nextCheered = !post.cheeredByMe;
    return {
      ...post,
      cheeredByMe: nextCheered,
      cheersCount: Math.max(0, post.cheersCount + (nextCheered ? 1 : -1)),
    };
  });
}
