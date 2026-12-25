import { signupWithEmail } from "../../../../../backend/auth/auth-service.ts";
import { buildAuthCookieHeaders } from "../../../../../backend/auth/cookies.ts";
import { jsonOk, mapErrorToResponse, readJsonBody, withCookies } from "../../../../../backend/http.ts";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await readJsonBody(request);
    const result = await signupWithEmail(body);
    if (result.session) {
      const headers = withCookies(
        buildAuthCookieHeaders(
          result.session.accessToken,
          result.session.refreshToken,
          result.session.expiresIn,
        ),
      );
      return jsonOk(
        {
          user: result.user,
          emailConfirmationRequired: false,
          expiresAt: result.session.expiresAt,
        },
        201,
        headers,
      );
    }
    return jsonOk({ user: result.user, emailConfirmationRequired: true }, 201);
  } catch (error) {
    return mapErrorToResponse(error);
  }
}
