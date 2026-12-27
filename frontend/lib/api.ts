// Typed browser API client for Member A's backend endpoints.
// Uses same-origin HttpOnly cookies via `credentials: "include"`.

export type ApiErrorShape = {
  code: string;
  message: string;
  details?: Array<{ path?: string; message?: string }>;
};

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Array<{ path?: string; message?: string }>;

  constructor(status: number, error: ApiErrorShape) {
    super(error.message || "Request failed");
    this.name = "ApiClientError";
    this.status = status;
    this.code = error.code || "REQUEST_FAILED";
    this.details = error.details;
  }
}

export type AuthUserDTO = {
  id: string;
  email: string | null;
  fullName: string | null;
  emailConfirmed: boolean;
};

export type CommitmentsTreatmentDTO = "included_in_expenses" | "separate_from_expenses";
export type GoalStatusDTO = "active" | "achieved" | "paused" | "archived";
export type RiskComfortDTO = "low" | "medium" | "high";

export type ProfileDTO = {
  userId?: string;
  fullName: string | null;
  preferredLanguage: string;
  age: number;
  income: number;
  expenses: number;
  commitments: number;
  savings: number;
  buffer: number;
  riskComfort: RiskComfortDTO;
  commitmentsTreatment: CommitmentsTreatmentDTO;
  monthlyBufferContribution: number;
  onboardingCompleted: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type GoalDTO = {
  id: string;
  userId?: string;
  name: string;
  target: number;
  saved: number;
  targetDate: string;
  priority: number;
  category: string;
  status: GoalStatusDTO;
  createdAt?: string;
  updatedAt?: string;
};

export type GoalInputDTO = {
  name: string;
  target: number;
  saved: number;
  targetDate: string;
  priority: number;
  category?: string;
  status?: GoalStatusDTO;
};

export type PlanOptionDTO = {
  label: string;
  monthly: number;
  months: number;
  why: string;
  risks: string[];
  assumptions: string[];
};

export type RecommendationDTO = {
  id: string;
  userId: string;
  goalId: string;
  details: {
    goalId: string;
    whatHappened: string;
    whyItMatters: string;
    options: PlanOptionDTO[];
    status: "pending" | "approved" | "rejected";
  };
  status: "pending" | "approved" | "rejected";
  approvedOptionIndex?: number | null;
  decisionReason?: string | null;
  decidedAt?: string | null;
  createdAt: string;
};

export type PlanVersionDTO = {
  id: string;
  userId: string;
  goalId: string;
  version: number;
  details: Record<string, unknown>;
  reason: string;
  sourceRecommendationId?: string | null;
  createdAt: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: "include",
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...(init?.headers ?? {}),
    },
  });

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const errObj = (payload as { error?: ApiErrorShape } | null)?.error ?? {
      code: `HTTP_${res.status}`,
      message: res.statusText || "Request failed",
    };
    throw new ApiClientError(res.status, errObj);
  }

  return payload as T;
}

export const api = {
  health: () =>
    request<{ status: string; service: string; supabaseConfigured: boolean; timestamp: string }>("/api/health"),

  signup: (data: { email: string; password: string; fullName?: string; preferredLanguage?: string }) =>
    request<{ user: AuthUserDTO; emailConfirmationRequired: boolean; expiresAt?: number }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ user: AuthUserDTO; expiresAt: number }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  logout: () =>
    request<{ revoked: boolean }>("/api/auth/logout", { method: "POST" }),

  me: () =>
    request<{ user: AuthUserDTO; session: { sessionId: string; expiresAt: number } }>("/api/auth/me"),

  getProfile: () =>
    request<{ profile: ProfileDTO | null }>("/api/profile"),

  saveProfile: (data: Omit<ProfileDTO, "userId" | "createdAt" | "updatedAt">) =>
    request<{ profile: ProfileDTO }>("/api/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  listGoals: () =>
    request<{ goals: GoalDTO[] }>("/api/goals"),

  createGoal: (data: GoalInputDTO) =>
    request<{ goal: GoalDTO }>("/api/goals", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateGoal: (id: string, patch: Partial<GoalInputDTO>) =>
    request<{ goal: GoalDTO }>(`/api/goals/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),

  deleteGoal: (id: string) =>
    request<{ deleted: true; id: string }>(`/api/goals/${id}`, { method: "DELETE" }),

  listPlanHistory: (goalId: string) =>
    request<{ versions: PlanVersionDTO[] }>(`/api/goals/${goalId}/plan-history`),

  listRecommendations: (params?: { status?: "pending" | "approved" | "rejected"; goalId?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.goalId) qs.set("goalId", params.goalId);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ recommendations: RecommendationDTO[] }>(`/api/recommendations${suffix}`);
  },

  generatePlan: (data: {
    assumptions: { annualReturn: number; annualInflation: number };
    persistRecommendations?: boolean;
  }) =>
    request<{
      plan: {
        source: "ai" | "fallback";
        fallbackReason: string | null;
        explanations: { comparison: { summary: string } };
      };
      createdRecommendations: RecommendationDTO[];
    }>("/api/plans/generate", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  approveRecommendation: (id: string, body: { optionIndex: 0 | 1; reason?: string }) =>
    request<{ recommendation: RecommendationDTO; planVersion: PlanVersionDTO }>(
      `/api/recommendations/${id}/approve`,
      { method: "POST", body: JSON.stringify(body) },
    ),

  rejectRecommendation: (id: string, body?: { reason?: string }) =>
    request<{ recommendation: RecommendationDTO }>(`/api/recommendations/${id}/reject`, {
      method: "POST",
      body: JSON.stringify(body ?? {}),
    }),
};

export function computeMonthlySurplus(profile: Pick<ProfileDTO, "income" | "expenses" | "commitments" | "commitmentsTreatment" | "monthlyBufferContribution">): number {
  const beforeBuffer =
    profile.commitmentsTreatment === "included_in_expenses"
      ? profile.income - profile.expenses
      : profile.income - profile.expenses - profile.commitments;
  return beforeBuffer - (profile.monthlyBufferContribution || 0);
}
