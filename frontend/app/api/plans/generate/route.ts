import { z } from "zod";
import { authenticateRequest } from "../../../../../backend/auth/auth-service.ts";
import {
  createPendingRecommendation,
  getProfile,
  listGoals,
} from "../../../../../backend/db/repositories.ts";
import { AppError, jsonOk, mapErrorToResponse, readOptionalJsonBody } from "../../../../../backend/http.ts";
import {
  getPlanningBridge,
  mapAIPlanToGoalRecommendations,
  validatePlanningResultReceipt,
} from "../../../../../backend/planning-bridge.ts";

export const runtime = "nodejs";

const GeneratePlanBody = z
  .object({
    asOfDate: z.string().date().optional(),
    assumptions: z
      .object({
        annualReturn: z.number().finite().min(-1).max(1),
        annualInflation: z.number().finite().gt(-1).max(1),
      })
      .strict()
      .default({ annualReturn: 0.07, annualInflation: 0.05 }),
    persistRecommendations: z.boolean().default(true),
  })
  .strict();

function todayIso(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function POST(request: Request) {
  try {
    // 1. Authenticate caller via Member A auth service (JWT / HttpOnly cookie)
    const ctx = await authenticateRequest(request);
    const rawBody = await readOptionalJsonBody(request);
    const body = GeneratePlanBody.parse(rawBody);

    // 2. Load caller's own profile & active goals under Supabase RLS
    const [profile, allGoals] = await Promise.all([
      getProfile(ctx.supabase, ctx.user.id),
      listGoals(ctx.supabase, ctx.user.id),
    ]);

    if (!profile) {
      throw new AppError(
        400,
        "PROFILE_REQUIRED",
        "Please complete onboarding before generating a financial plan.",
      );
    }

    const activeGoals = allGoals.filter((g) => g.status === "active").slice(0, 50);
    if (activeGoals.length === 0) {
      throw new AppError(
        400,
        "NO_ACTIVE_GOALS",
        "Create at least one active goal before generating a financial plan.",
      );
    }

    // 3. Acquire pinned process-local identity boundary & run Member B's AI planning service
    const { boundary, service } = getPlanningBridge();
    const identity = await boundary.authenticate(request);

    const planningInput = {
      profile: {
        age: profile.age,
        income: profile.income,
        expenses: profile.expenses,
        commitments: profile.commitments,
        savings: profile.savings,
        buffer: profile.buffer,
        riskComfort: profile.riskComfort,
      },
      goals: activeGoals.map((g) => ({
        id: g.id,
        name: g.name,
        target: g.target,
        saved: g.saved,
        targetDate: g.targetDate,
        priority: g.priority,
      })),
      asOfDate: body.asOfDate ?? todayIso(),
      assumptions: body.assumptions,
      commitmentsTreatment: profile.commitmentsTreatment,
      monthlyBufferContribution: profile.monthlyBufferContribution,
    };

    const { result, reference, receipt } = await service.planWithReceipt(planningInput, identity);
    // Verify provenance before persisting any recommendation
    validatePlanningResultReceipt(result, receipt, reference, identity);

    // 4. Persist pending per-goal recommendations (DEC-OPEN-01 mapping)
    const createdRecommendations = [];
    if (body.persistRecommendations) {
      const drafts = mapAIPlanToGoalRecommendations(result);
      for (const draft of drafts) {
        const saved = await createPendingRecommendation(ctx.supabase, ctx.user.id, draft);
        createdRecommendations.push(saved);
      }
    }

    return jsonOk(
      {
        plan: result,
        createdRecommendations,
      },
      body.persistRecommendations ? 201 : 200,
    );
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
