import { authenticateRequest } from "../../../../../../backend/auth/auth-service.ts";
import { approveRecommendation } from "../../../../../../backend/db/repositories.ts";
import { jsonOk, mapErrorToResponse, readOptionalJsonBody } from "../../../../../../backend/http.ts";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const ctx = await authenticateRequest(request);
    const body = await readOptionalJsonBody(request);
    const result = await approveRecommendation(ctx.supabase, id, body);
    return jsonOk(result);
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
