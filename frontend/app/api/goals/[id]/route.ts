import { authenticateRequest } from "../../../../../backend/auth/auth-service.ts";
import { deleteGoal, getGoalById, updateGoal } from "../../../../../backend/db/repositories.ts";
import { jsonOk, mapErrorToResponse, readJsonBody } from "../../../../../backend/http.ts";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const ctx = await authenticateRequest(request);
    const goal = await getGoalById(ctx.supabase, ctx.user.id, id);
    return jsonOk({ goal });
  } catch (error) {
    return mapErrorToResponse(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const ctx = await authenticateRequest(request);
    const body = await readJsonBody(request);
    const goal = await updateGoal(ctx.supabase, ctx.user.id, id, body);
    return jsonOk({ goal });
  } catch (error) {
    return mapErrorToResponse(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const ctx = await authenticateRequest(request);
    const result = await deleteGoal(ctx.supabase, ctx.user.id, id);
    return jsonOk(result);
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
