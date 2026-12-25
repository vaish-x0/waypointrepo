import { authenticateRequest } from "../../../../../backend/auth/auth-service.ts";
import { jsonOk, mapErrorToResponse } from "../../../../../backend/http.ts";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const ctx = await authenticateRequest(request);
    return jsonOk({
      user: ctx.user,
      session: {
        sessionId: ctx.session.sessionId,
        expiresAt: ctx.session.expiresAt,
      },
    });
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
