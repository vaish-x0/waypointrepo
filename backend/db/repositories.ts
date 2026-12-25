import type { SupabaseClient } from "@supabase/supabase-js";
import {
  GoalCreateInput,
  GoalRecord,
  GoalUpdateInput,
  PlanVersionRecord,
  ProfileRecord,
  ProfileUpsertInput,
  RecommendationApproveInput,
  RecommendationCreateInput,
  RecommendationRecord,
  RecommendationRejectInput,
} from "../contracts/index.ts";
import { AppError, requireUuid } from "../http.ts";

// ---------------------------------------------------------------------------
// Row mappers (snake_case DB columns <-> camelCase shared contracts)
// Money columns are stored as bigint in paise and validated as safe integers.
// ---------------------------------------------------------------------------
function toSafeInt(value: unknown, field: string): number {
  const num = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isSafeInteger(num)) {
    throw new AppError(500, "DATA_INTEGRITY_ERROR", `Database column ${field} is not a safe integer`);
  }
  return num;
}

function mapProfileRow(row: Record<string, unknown>): ProfileRecord {
  return ProfileRecord.parse({
    userId: row.user_id,
    fullName: row.full_name ?? null,
    preferredLanguage: row.preferred_language ?? "en",
    age: row.age,
    income: toSafeInt(row.income, "income"),
    expenses: toSafeInt(row.expenses, "expenses"),
    commitments: toSafeInt(row.commitments, "commitments"),
    savings: toSafeInt(row.savings, "savings"),
    buffer: toSafeInt(row.buffer, "buffer"),
    riskComfort: row.risk_comfort,
    commitmentsTreatment: row.commitments_treatment ?? "separate_from_expenses",
    monthlyBufferContribution: toSafeInt(row.monthly_buffer_contribution ?? 0, "monthly_buffer_contribution"),
    onboardingCompleted: Boolean(row.onboarding_completed ?? true),
    createdAt: typeof row.created_at === "string" ? row.created_at : undefined,
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : undefined,
  });
}

function mapGoalRow(row: Record<string, unknown>): GoalRecord {
  return GoalRecord.parse({
    id: row.id,
    userId: row.user_id,
    name: row.name,
    target: toSafeInt(row.target, "target"),
    saved: toSafeInt(row.saved, "saved"),
    targetDate: row.target_date,
    priority: toSafeInt(row.priority, "priority"),
    category: row.category ?? "general",
    status: row.status ?? "active",
    createdAt: typeof row.created_at === "string" ? row.created_at : undefined,
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : undefined,
  });
}

function mapPlanVersionRow(row: Record<string, unknown>): PlanVersionRecord {
  return PlanVersionRecord.parse({
    id: row.id,
    userId: row.user_id,
    goalId: row.goal_id,
    version: toSafeInt(row.version, "version"),
    details: row.details ?? {},
    reason: row.reason,
    sourceRecommendationId: row.source_recommendation_id ?? null,
    createdAt: row.created_at,
  });
}

function mapRecommendationRow(row: Record<string, unknown>): RecommendationRecord {
  return RecommendationRecord.parse({
    id: row.id,
    userId: row.user_id,
    goalId: row.goal_id,
    details: row.details,
    status: row.status,
    approvedOptionIndex: row.approved_option_index ?? null,
    decisionReason: row.decision_reason ?? null,
    decidedAt: typeof row.decided_at === "string" ? row.decided_at : null,
    createdAt: row.created_at,
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : undefined,
  });
}

function mapRpcError(error: { code?: string; message?: string }): never {
  const msg = error.message ?? "Database operation failed";
  if (msg.includes("UNAUTHORIZED") || error.code === "28000") {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  if (msg.includes("NOT_FOUND") || error.code === "P0002") {
    throw new AppError(404, "NOT_FOUND", "Resource not found");
  }
  if (msg.includes("ALREADY_DECIDED") || error.code === "23505") {
    throw new AppError(409, "ALREADY_DECIDED", "This recommendation has already been approved or rejected");
  }
  if (msg.includes("INVALID_OPTION_INDEX") || msg.includes("OPTION_NOT_AVAILABLE") || error.code === "22023") {
    throw new AppError(400, "INVALID_OPTION", "Selected plan option is not available on this recommendation");
  }
  throw new AppError(500, "DATABASE_ERROR", msg);
}

// ---------------------------------------------------------------------------
// Profiles Repository (RLS-enforced)
// ---------------------------------------------------------------------------
export async function getProfile(supabase: SupabaseClient, userId: string): Promise<ProfileRecord | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new AppError(500, "DATABASE_ERROR", error.message);
  return data ? mapProfileRow(data as Record<string, unknown>) : null;
}

export async function upsertProfile(
  supabase: SupabaseClient,
  userId: string,
  rawInput: unknown,
): Promise<ProfileRecord> {
  const input = ProfileUpsertInput.parse(rawInput);
  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        user_id: userId,
        full_name: input.fullName ?? null,
        preferred_language: input.preferredLanguage,
        age: input.age,
        income: input.income,
        expenses: input.expenses,
        commitments: input.commitments,
        savings: input.savings,
        buffer: input.buffer,
        risk_comfort: input.riskComfort,
        commitments_treatment: input.commitmentsTreatment,
        monthly_buffer_contribution: input.monthlyBufferContribution,
        onboarding_completed: input.onboardingCompleted,
      },
      { onConflict: "user_id" },
    )
    .select("*")
    .single();
  if (error || !data) throw new AppError(500, "DATABASE_ERROR", error?.message ?? "Failed to save profile");
  return mapProfileRow(data as Record<string, unknown>);
}

// ---------------------------------------------------------------------------
// Goals Repository (RLS-enforced)
// ---------------------------------------------------------------------------
export async function listGoals(supabase: SupabaseClient, userId: string): Promise<GoalRecord[]> {
  const { data, error } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", userId)
    .order("priority", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new AppError(500, "DATABASE_ERROR", error.message);
  return (data ?? []).map((row) => mapGoalRow(row as Record<string, unknown>));
}

export async function getGoalById(
  supabase: SupabaseClient,
  userId: string,
  goalId: string,
): Promise<GoalRecord> {
  const id = requireUuid(goalId, "goalId");
  const { data, error } = await supabase
    .from("goals")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new AppError(500, "DATABASE_ERROR", error.message);
  if (!data) throw new AppError(404, "GOAL_NOT_FOUND", "Goal not found");
  return mapGoalRow(data as Record<string, unknown>);
}

export async function createGoal(
  supabase: SupabaseClient,
  userId: string,
  rawInput: unknown,
): Promise<GoalRecord> {
  const input = GoalCreateInput.parse(rawInput);
  const { data, error } = await supabase
    .from("goals")
    .insert({
      user_id: userId,
      name: input.name,
      target: input.target,
      saved: input.saved,
      target_date: input.targetDate,
      priority: input.priority,
      category: input.category,
      status: input.status,
    })
    .select("*")
    .single();
  if (error || !data) throw new AppError(500, "DATABASE_ERROR", error?.message ?? "Failed to create goal");
  return mapGoalRow(data as Record<string, unknown>);
}

export async function updateGoal(
  supabase: SupabaseClient,
  userId: string,
  goalId: string,
  rawInput: unknown,
): Promise<GoalRecord> {
  const id = requireUuid(goalId, "goalId");
  const input = GoalUpdateInput.parse(rawInput);
  const patch: Record<string, unknown> = {};
  if (input.name !== undefined) patch.name = input.name;
  if (input.target !== undefined) patch.target = input.target;
  if (input.saved !== undefined) patch.saved = input.saved;
  if (input.targetDate !== undefined) patch.target_date = input.targetDate;
  if (input.priority !== undefined) patch.priority = input.priority;
  if (input.category !== undefined) patch.category = input.category;
  if (input.status !== undefined) patch.status = input.status;

  const { data, error } = await supabase
    .from("goals")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .maybeSingle();
  if (error) throw new AppError(500, "DATABASE_ERROR", error.message);
  if (!data) throw new AppError(404, "GOAL_NOT_FOUND", "Goal not found");
  return mapGoalRow(data as Record<string, unknown>);
}

export async function deleteGoal(
  supabase: SupabaseClient,
  userId: string,
  goalId: string,
): Promise<{ deleted: true; id: string }> {
  const id = requireUuid(goalId, "goalId");
  const { data, error } = await supabase
    .from("goals")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) throw new AppError(500, "DATABASE_ERROR", error.message);
  if (!data) throw new AppError(404, "GOAL_NOT_FOUND", "Goal not found");
  return { deleted: true, id };
}

// ---------------------------------------------------------------------------
// Plan History Repository (append-only, user-isolated)
// ---------------------------------------------------------------------------
export async function listPlanVersions(
  supabase: SupabaseClient,
  userId: string,
  goalId: string,
): Promise<PlanVersionRecord[]> {
  const id = requireUuid(goalId, "goalId");
  // Ensure the goal belongs to the caller before returning history.
  await getGoalById(supabase, userId, id);
  const { data, error } = await supabase
    .from("plan_versions")
    .select("*")
    .eq("user_id", userId)
    .eq("goal_id", id)
    .order("version", { ascending: false });
  if (error) throw new AppError(500, "DATABASE_ERROR", error.message);
  return (data ?? []).map((row) => mapPlanVersionRow(row as Record<string, unknown>));
}

// ---------------------------------------------------------------------------
// Recommendations & Approval Workflow Repository (Decision Inbox backend)
// ---------------------------------------------------------------------------
export async function listRecommendations(
  supabase: SupabaseClient,
  userId: string,
  filters?: { status?: "pending" | "approved" | "rejected"; goalId?: string },
): Promise<RecommendationRecord[]> {
  let query = supabase
    .from("recommendations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (filters?.status) {
    query = query.eq("status", filters.status);
  }
  if (filters?.goalId) {
    query = query.eq("goal_id", requireUuid(filters.goalId, "goalId"));
  }
  const { data, error } = await query;
  if (error) throw new AppError(500, "DATABASE_ERROR", error.message);
  return (data ?? []).map((row) => mapRecommendationRow(row as Record<string, unknown>));
}

export async function createPendingRecommendation(
  supabase: SupabaseClient,
  userId: string,
  rawInput: unknown,
): Promise<RecommendationRecord> {
  const input = RecommendationCreateInput.parse(rawInput);
  // Explicitly verify caller owns the target goal.
  await getGoalById(supabase, userId, input.goalId);
  const { data, error } = await supabase
    .from("recommendations")
    .insert({
      user_id: userId,
      goal_id: input.goalId,
      details: input,
      status: "pending",
    })
    .select("*")
    .single();
  if (error || !data) throw new AppError(500, "DATABASE_ERROR", error?.message ?? "Failed to create recommendation");
  return mapRecommendationRow(data as Record<string, unknown>);
}

export async function approveRecommendation(
  supabase: SupabaseClient,
  recommendationId: string,
  rawInput: unknown = {},
): Promise<{ recommendation: RecommendationRecord; planVersion: PlanVersionRecord }> {
  const id = requireUuid(recommendationId, "recommendationId");
  const input = RecommendationApproveInput.parse(rawInput);
  const { data, error } = await supabase.rpc("approve_recommendation", {
    p_recommendation_id: id,
    p_option_index: input.optionIndex,
    p_reason: input.reason ?? "Approved by user",
  });
  if (error) mapRpcError(error);
  const payload = data as { recommendation: Record<string, unknown>; planVersion: Record<string, unknown> };
  return {
    recommendation: mapRecommendationRow(payload.recommendation),
    planVersion: mapPlanVersionRow(payload.planVersion),
  };
}

export async function rejectRecommendation(
  supabase: SupabaseClient,
  recommendationId: string,
  rawInput: unknown = {},
): Promise<{ recommendation: RecommendationRecord }> {
  const id = requireUuid(recommendationId, "recommendationId");
  const input = RecommendationRejectInput.parse(rawInput);
  const { data, error } = await supabase.rpc("reject_recommendation", {
    p_recommendation_id: id,
    p_reason: input.reason ?? "Rejected by user",
  });
  if (error) mapRpcError(error);
  const payload = data as { recommendation: Record<string, unknown> };
  return {
    recommendation: mapRecommendationRow(payload.recommendation),
  };
}
