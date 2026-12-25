import { authenticateRequest } from "../../../../backend/auth/auth-service.ts";
import { createGoal, listGoals } from "../../../../backend/db/repositories.ts";
import { jsonOk, mapErrorToResponse, readJsonBody } from "../../../../backend/http.ts";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const ctx = await authenticateRequest(request);
    const goals = await listGoals(ctx.supabase, ctx.user.id);
    return jsonOk({ goals });
  } catch (error) {
    return mapErrorToResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const ctx = await authenticateRequest(request);
    const body = await readJsonBody(request);
    const goal = await createGoal(ctx.supabase, ctx.user.id, body);
    return jsonOk({ goal }, 201);
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
