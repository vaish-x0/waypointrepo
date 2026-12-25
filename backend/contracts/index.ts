import { z } from "zod";

const paise = z.number().int().nonnegative().safe();

// ---------------------------------------------------------------------------
// Core shared contracts (preserved verbatim in shape for cross-member compat).
// Member B calls Profile.extend(...).strict() and Goal.extend(...).strict(),
// so keep Profile and Goal as plain ZodObject schemas.
// ---------------------------------------------------------------------------
export const Profile = z.object({
  age: z.number().int().min(18).max(100),
  income: paise,
  expenses: paise,
  commitments: paise,
  savings: paise,
  buffer: paise,
  riskComfort: z.enum(["low", "medium", "high"]),
});

export const Goal = z.object({
  name: z.string().trim().min(1).max(80),
  target: paise.positive(),
  saved: paise,
  targetDate: z.string().date(),
  priority: z.number().int().min(1),
});

export const PlanOption = z.object({
  label: z.string(),
  monthly: paise,
  months: z.number().int().positive(),
  why: z.string(),
  risks: z.array(z.string()),
  assumptions: z.array(z.string()),
});

// One or two options: never force a second plan.
export const Recommendation = z.object({
  goalId: z.string().uuid(),
  whatHappened: z.string(),
  whyItMatters: z.string(),
  options: z.array(PlanOption).min(1).max(2),
  status: z.enum(["pending", "approved", "rejected"]),
});

export type Profile = z.infer<typeof Profile>;
export type Goal = z.infer<typeof Goal>;
export type PlanOption = z.infer<typeof PlanOption>;
export type Recommendation = z.infer<typeof Recommendation>;

// ---------------------------------------------------------------------------
// Additive Member A contracts: Auth, Profile metadata, Goals CRUD, Plan History
// and explicit Approval/Rejection workflow.
// ---------------------------------------------------------------------------
export const CommitmentsTreatment = z.enum([
  "included_in_expenses",
  "separate_from_expenses",
]);

export const GoalStatus = z.enum(["active", "achieved", "paused", "archived"]);

export const AuthSignupInput = z
  .object({
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(128),
    fullName: z.string().trim().min(1).max(120).optional(),
    preferredLanguage: z.string().trim().min(2).max(16).optional(),
  })
  .strict();

export const AuthLoginInput = z
  .object({
    email: z.string().trim().email().max(254),
    password: z.string().min(1).max(128),
  })
  .strict();

export const AuthUser = z.object({
  id: z.string().uuid(),
  email: z.string().email().nullable(),
  fullName: z.string().nullable(),
  emailConfirmed: z.boolean(),
});

export const ProfileUpsertInput = Profile.extend({
  fullName: z.string().trim().min(1).max(120).nullable().optional(),
  preferredLanguage: z.string().trim().min(2).max(16).default("en"),
  commitmentsTreatment: CommitmentsTreatment.default("separate_from_expenses"),
  monthlyBufferContribution: paise.default(0),
  onboardingCompleted: z.boolean().default(true),
}).strict();

export const ProfileRecord = ProfileUpsertInput.extend({
  userId: z.string().uuid(),
  createdAt: z.string().datetime({ offset: true }).optional(),
  updatedAt: z.string().datetime({ offset: true }).optional(),
});

export const GoalCreateInput = Goal.extend({
  category: z.string().trim().min(1).max(40).default("general"),
  status: GoalStatus.default("active"),
}).strict();

export const GoalUpdateInput = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    target: paise.positive().optional(),
    saved: paise.optional(),
    targetDate: z.string().date().optional(),
    priority: z.number().int().min(1).optional(),
    category: z.string().trim().min(1).max(40).optional(),
    status: GoalStatus.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one goal field must be provided for update",
  });

export const GoalRecord = GoalCreateInput.extend({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  createdAt: z.string().datetime({ offset: true }).optional(),
  updatedAt: z.string().datetime({ offset: true }).optional(),
});

export const RecommendationCreateInput = Recommendation.extend({
  // All newly persisted recommendations MUST start as pending.
  status: z.literal("pending").default("pending"),
}).strict();

export const RecommendationApproveInput = z
  .object({
    optionIndex: z.number().int().min(0).max(1).default(0),
    reason: z.string().trim().min(1).max(500).optional(),
  })
  .strict();

export const RecommendationRejectInput = z
  .object({
    reason: z.string().trim().min(1).max(500).optional(),
  })
  .strict();

export const RecommendationRecord = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  goalId: z.string().uuid(),
  details: Recommendation,
  status: z.enum(["pending", "approved", "rejected"]),
  approvedOptionIndex: z.number().int().min(0).max(1).nullable().optional(),
  decisionReason: z.string().nullable().optional(),
  decidedAt: z.string().datetime({ offset: true }).nullable().optional(),
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }).optional(),
});

export const PlanVersionRecord = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  goalId: z.string().uuid(),
  version: z.number().int().positive(),
  details: z.record(z.unknown()),
  reason: z.string(),
  sourceRecommendationId: z.string().uuid().nullable().optional(),
  createdAt: z.string().datetime({ offset: true }),
});

export const ApiErrorBody = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

export type CommitmentsTreatment = z.infer<typeof CommitmentsTreatment>;
export type GoalStatus = z.infer<typeof GoalStatus>;
export type AuthSignupInput = z.infer<typeof AuthSignupInput>;
export type AuthLoginInput = z.infer<typeof AuthLoginInput>;
export type AuthUser = z.infer<typeof AuthUser>;
export type ProfileUpsertInput = z.infer<typeof ProfileUpsertInput>;
export type ProfileRecord = z.infer<typeof ProfileRecord>;
export type GoalCreateInput = z.infer<typeof GoalCreateInput>;
export type GoalUpdateInput = z.infer<typeof GoalUpdateInput>;
export type GoalRecord = z.infer<typeof GoalRecord>;
export type RecommendationCreateInput = z.infer<typeof RecommendationCreateInput>;
export type RecommendationApproveInput = z.infer<typeof RecommendationApproveInput>;
export type RecommendationRejectInput = z.infer<typeof RecommendationRejectInput>;
export type RecommendationRecord = z.infer<typeof RecommendationRecord>;
export type PlanVersionRecord = z.infer<typeof PlanVersionRecord>;
export type ApiErrorBody = z.infer<typeof ApiErrorBody>;
