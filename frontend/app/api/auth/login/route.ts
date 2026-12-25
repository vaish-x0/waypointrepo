import { loginWithEmail } from "../../../../../backend/auth/auth-service.ts";
import { buildAuthCookieHeaders } from "../../../../../backend/auth/cookies.ts";
import { jsonOk, mapErrorToResponse, readJsonBody, withCookies } from "../../../../../backend/http.ts";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await readJsonBody(request);
    const session = await loginWithEmail(body);
    const headers = withCookies(
      buildAuthCookieHeaders(session.accessToken, session.refreshToken, session.expiresIn),
    );
    return jsonOk(
      {
        user: session.user,
        expiresAt: session.expiresAt,
      },
      200,
      headers,
    );
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
