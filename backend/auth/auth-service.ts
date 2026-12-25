import { createHash } from "node:crypto";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { AuthLoginInput, AuthSignupInput } from "../contracts/index.ts";
import type { AuthUser } from "../contracts/index.ts";
import { readSupabaseConfig } from "../env.ts";
import { AppError } from "../http.ts";
import { createAnonSupabaseClient, createUserSupabaseClient } from "../supabase/client.ts";
import { extractBearerToken } from "./cookies.ts";
import { defaultLiveSessionStore } from "./session-store.ts";
import type { LiveSessionStore } from "./session-store.ts";

/**
 * Matches Member B's `VerifiedPlanningSession` shape from
 * `ai_agent/planning-service.ts` without importing Member B's module.
 */
export type VerifiedSession = Readonly<{
  tenantId: string;
  userId: string;
  sessionId: string;
  expiresAt: number;
}>;

/**
 * Matches Member B's `PlanningAuthenticationVerifier` interface so Member A
 * can plug straight into `createPlanningIdentityBoundary(verifier)` at server
 * startup.
 */
export type PlanningAuthenticationVerifierCompat = Readonly<{
  authenticate(evidence: unknown): Promise<VerifiedSession | null>;
  isSessionActive(session: VerifiedSession): boolean;
}>;

export type AuthenticatedRequestContext = Readonly<{
  user: AuthUser;
  accessToken: string;
  session: VerifiedSession;
  supabase: SupabaseClient;
}>;

export type AuthSessionPayload = {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  expiresAt: number;
  sessionId: string;
};

function toAuthUser(user: User): AuthUser {
  const fullName =
    typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : null;
  return {
    id: user.id,
    email: user.email ?? null,
    fullName,
    emailConfirmed: Boolean(user.email_confirmed_at),
  };
}

/**
 * Extracts `session_id` and `exp` from a JWT payload ONLY AFTER Supabase's
 * auth server (`auth.getUser(token)`) has cryptographically verified the token.
 * Falls back to a deterministic SHA-256 token digest if `session_id` is absent.
 */
function readVerifiedJwtMetadata(
  verifiedAccessToken: string,
  fallbackTtlSeconds: number = 3600,
): { sessionId: string; expiresAt: number } {
  const parts = verifiedAccessToken.split(".");
  let sessionId: string | undefined;
  let expiresAt: number | undefined;
  if (parts.length === 3) {
    try {
      const payloadJson = Buffer.from(parts[1], "base64url").toString("utf8");
      const payload = JSON.parse(payloadJson) as Record<string, unknown>;
      if (typeof payload.session_id === "string" && payload.session_id.trim()) {
        sessionId = payload.session_id.trim();
      }
      if (typeof payload.exp === "number" && Number.isFinite(payload.exp)) {
        expiresAt = Math.floor(payload.exp * 1000);
      }
    } catch {
      // Fallback below handles non-standard tokens cleanly after server verification.
    }
  }
  const digest = createHash("sha256").update(verifiedAccessToken, "utf8").digest("hex").slice(0, 32);
  return {
    sessionId: sessionId ?? `tok_${digest}`,
    expiresAt: expiresAt ?? Date.now() + fallbackTtlSeconds * 1000,
  };
}

export async function signupWithEmail(
  rawInput: unknown,
  options?: { sessionStore?: LiveSessionStore; env?: Record<string, string | undefined> },
): Promise<{ user: AuthUser; session: AuthSessionPayload | null; emailConfirmationRequired: boolean }> {
  const input = AuthSignupInput.parse(rawInput);
  const { tenantId } = readSupabaseConfig(options?.env);
  const supabase = createAnonSupabaseClient(options?.env);
  const store = options?.sessionStore ?? defaultLiveSessionStore;

  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        full_name: input.fullName ?? null,
        preferred_language: input.preferredLanguage ?? "en",
      },
    },
  });

  if (error || !data.user) {
    const message = error?.message ?? "Could not create account";
    const status = /already registered|already exists/i.test(message) ? 409 : 400;
    throw new AppError(status, "SIGNUP_FAILED", message);
  }

  const user = toAuthUser(data.user);
  if (!data.session) {
    return { user, session: null, emailConfirmationRequired: true };
  }

  const jwtMeta = readVerifiedJwtMetadata(data.session.access_token, data.session.expires_in);
  const expiresAt = data.session.expires_at ? data.session.expires_at * 1000 : jwtMeta.expiresAt;
  store.register({
    tenantId,
    userId: user.id,
    sessionId: jwtMeta.sessionId,
    expiresAt,
  });

  return {
    user,
    session: {
      user,
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresIn: data.session.expires_in,
      expiresAt,
      sessionId: jwtMeta.sessionId,
    },
    emailConfirmationRequired: false,
  };
}

export async function loginWithEmail(
  rawInput: unknown,
  options?: { sessionStore?: LiveSessionStore; env?: Record<string, string | undefined> },
): Promise<AuthSessionPayload> {
  const input = AuthLoginInput.parse(rawInput);
  const { tenantId } = readSupabaseConfig(options?.env);
  const supabase = createAnonSupabaseClient(options?.env);
  const store = options?.sessionStore ?? defaultLiveSessionStore;

  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error || !data.user || !data.session) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const user = toAuthUser(data.user);
  const jwtMeta = readVerifiedJwtMetadata(data.session.access_token, data.session.expires_in);
  const expiresAt = data.session.expires_at ? data.session.expires_at * 1000 : jwtMeta.expiresAt;
  store.register({
    tenantId,
    userId: user.id,
    sessionId: jwtMeta.sessionId,
    expiresAt,
  });

  return {
    user,
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
    expiresIn: data.session.expires_in,
    expiresAt,
    sessionId: jwtMeta.sessionId,
  };
}

export async function authenticateRequest(
  request: Request,
  options?: { sessionStore?: LiveSessionStore; env?: Record<string, string | undefined> },
): Promise<AuthenticatedRequestContext> {
  const accessToken = extractBearerToken(request);
  if (!accessToken) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  const { tenantId } = readSupabaseConfig(options?.env);
  const supabase = createUserSupabaseClient(accessToken, options?.env);
  const store = options?.sessionStore ?? defaultLiveSessionStore;

  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error || !data.user) {
    throw new AppError(401, "UNAUTHORIZED", "Invalid or expired session token");
  }

  const jwtMeta = readVerifiedJwtMetadata(accessToken);
  if (jwtMeta.expiresAt <= Date.now()) {
    throw new AppError(401, "SESSION_EXPIRED", "Session has expired");
  }

  // Register verified Supabase sessions on first sight only if not previously revoked.
  const session: VerifiedSession = Object.freeze({
    tenantId,
    userId: data.user.id,
    sessionId: jwtMeta.sessionId,
    expiresAt: jwtMeta.expiresAt,
  });

  try {
    if (!store.isActive(session)) {
      store.register(session);
    }
  } catch {
    throw new AppError(401, "SESSION_REVOKED", "Session has been revoked");
  }

  return Object.freeze({
    user: toAuthUser(data.user),
    accessToken,
    session,
    supabase,
  });
}

export async function logoutRequest(
  request: Request,
  options?: { sessionStore?: LiveSessionStore; env?: Record<string, string | undefined> },
): Promise<{ revoked: boolean }> {
  const accessToken = extractBearerToken(request);
  const store = options?.sessionStore ?? defaultLiveSessionStore;
  if (!accessToken) {
    return { revoked: false };
  }
  let revoked = false;
  try {
    const supabase = createUserSupabaseClient(accessToken, options?.env);
    const { data } = await supabase.auth.getUser(accessToken);
    const jwtMeta = readVerifiedJwtMetadata(accessToken);
    revoked = store.revoke(jwtMeta.sessionId);
    if (data.user) {
      await supabase.auth.signOut({ scope: "local" });
    }
  } catch {
    // Still revoke by token digest so logout fails safe.
    const jwtMeta = readVerifiedJwtMetadata(accessToken);
    revoked = store.revoke(jwtMeta.sessionId);
  }
  return { revoked };
}

/**
 * Adapter factory matching Member B's `createPlanningIdentityBoundary(verifier)` contract.
 * Pass `evidence` as either a `Request` or `{ accessToken: string }`.
 */
export function createSupabasePlanningVerifier(options?: {
  sessionStore?: LiveSessionStore;
  env?: Record<string, string | undefined>;
}): PlanningAuthenticationVerifierCompat {
  const store = options?.sessionStore ?? defaultLiveSessionStore;
  return Object.freeze({
    async authenticate(evidence: unknown): Promise<VerifiedSession | null> {
      try {
        let req: Request | null = null;
        if (evidence instanceof Request) {
          req = evidence;
        } else if (
          evidence &&
          typeof evidence === "object" &&
          typeof (evidence as { accessToken?: unknown }).accessToken === "string"
        ) {
          const token = (evidence as { accessToken: string }).accessToken;
          req = new Request("http://localhost/internal-auth-check", {
            headers: { authorization: `Bearer ${token}` },
          });
        }
        if (!req) return null;
        const ctx = await authenticateRequest(req, { sessionStore: store, env: options?.env });
        return ctx.session;
      } catch {
        return null;
      }
    },
    isSessionActive(session: VerifiedSession): boolean {
      return store.isActive(session);
    },
  });
}
