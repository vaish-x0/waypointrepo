import { authenticateRequest } from "../../../../backend/auth/auth-service.ts";
import { createPendingRecommendation, listRecommendations } from "../../../../backend/db/repositories.ts";
import { AppError, jsonOk, mapErrorToResponse, readJsonBody } from "../../../../backend/http.ts";

export const runtime = "nodejs";

const VALID_STATUSES = new Set(["pending", "approved", "rejected"]);

export async function GET(request: Request) {
  try {
    const ctx = await authenticateRequest(request);
    const url = new URL(request.url);
    const rawStatus = url.searchParams.get("status");
    const goalId = url.searchParams.get("goalId") ?? undefined;
    let status: "pending" | "approved" | "rejected" | undefined;
    if (rawStatus !== null) {
      if (!VALID_STATUSES.has(rawStatus)) {
        throw new AppError(400, "INVALID_STATUS", "status must be pending, approved, or rejected");
      }
      status = rawStatus as "pending" | "approved" | "rejected";
    }
    const recommendations = await listRecommendations(ctx.supabase, ctx.user.id, { status, goalId });
    return jsonOk({ recommendations });
  } catch (error) {
    return mapErrorToResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const ctx = await authenticateRequest(request);
    const body = await readJsonBody(request);
    const recommendation = await createPendingRecommendation(ctx.supabase, ctx.user.id, body);
    return jsonOk({ recommendation }, 201);
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
