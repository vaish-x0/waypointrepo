import { logoutRequest } from "../../../../../backend/auth/auth-service.ts";
import { buildClearAuthCookieHeaders } from "../../../../../backend/auth/cookies.ts";
import { jsonOk, mapErrorToResponse, withCookies } from "../../../../../backend/http.ts";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const result = await logoutRequest(request);
    const headers = withCookies(buildClearAuthCookieHeaders());
    return jsonOk(result, 200, headers);
  } catch (error) {
    return mapErrorToResponse(error, withCookies(buildClearAuthCookieHeaders()));
  }
}
