import { authenticateRequest } from "../../../../backend/auth/auth-service.ts";
import { getProfile, upsertProfile } from "../../../../backend/db/repositories.ts";
import { jsonOk, mapErrorToResponse, readJsonBody } from "../../../../backend/http.ts";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const ctx = await authenticateRequest(request);
    const profile = await getProfile(ctx.supabase, ctx.user.id);
    return jsonOk({ profile });
  } catch (error) {
    return mapErrorToResponse(error);
  }
}

export async function PUT(request: Request) {
  try {
    const ctx = await authenticateRequest(request);
    const body = await readJsonBody(request);
    const profile = await upsertProfile(ctx.supabase, ctx.user.id, body);
    return jsonOk({ profile });
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
