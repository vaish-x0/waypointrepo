import { authenticateRequest } from "../../../../../../backend/auth/auth-service.ts";
import { listPlanVersions } from "../../../../../../backend/db/repositories.ts";
import { jsonOk, mapErrorToResponse } from "../../../../../../backend/http.ts";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const ctx = await authenticateRequest(request);
    const versions = await listPlanVersions(ctx.supabase, ctx.user.id, id);
    return jsonOk({ versions });
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
