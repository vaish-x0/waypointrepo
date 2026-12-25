export const ACCESS_TOKEN_COOKIE = "wp_access_token";
export const REFRESH_TOKEN_COOKIE = "wp_refresh_token";

export function parseCookieHeader(cookieHeader: string | null): Map<string, string> {
  const cookies = new Map<string, string>();
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawValue = part.slice(eqIndex + 1).trim();
    if (!key) continue;
    try {
      cookies.set(key, decodeURIComponent(rawValue));
    } catch {
      // Ignore malformed cookie encodings rather than throwing on untrusted input.
    }
  }
  return cookies;
}

export function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader) {
    const match = /^Bearer\s+([^\s]+)$/i.exec(authHeader.trim());
    if (match?.[1]) return match[1];
  }
  const cookies = parseCookieHeader(request.headers.get("cookie"));
  return cookies.get(ACCESS_TOKEN_COOKIE) ?? null;
}

export function extractRefreshToken(request: Request): string | null {
  const cookies = parseCookieHeader(request.headers.get("cookie"));
  return cookies.get(REFRESH_TOKEN_COOKIE) ?? null;
}

export function buildAuthCookieHeaders(
  accessToken: string,
  refreshToken: string,
  maxAgeSeconds: number,
  isProduction: boolean = process.env.NODE_ENV === "production",
): string[] {
  const secure = isProduction ? "; Secure" : "";
  const safeMaxAge = Math.max(0, Math.floor(maxAgeSeconds));
  return [
    `${ACCESS_TOKEN_COOKIE}=${encodeURIComponent(accessToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${safeMaxAge}${secure}`,
    `${REFRESH_TOKEN_COOKIE}=${encodeURIComponent(refreshToken)}; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=${Math.max(safeMaxAge, 60 * 60 * 24 * 7)}${secure}`,
  ];
}

export function buildClearAuthCookieHeaders(
  isProduction: boolean = process.env.NODE_ENV === "production",
): string[] {
  const secure = isProduction ? "; Secure" : "";
  return [
    `${ACCESS_TOKEN_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
    `${REFRESH_TOKEN_COOKIE}=; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
  ];
}
