export * from "./contracts/index.ts";
export { ConfigError, isSupabaseConfigured, readSupabaseConfig } from "./env.ts";
export { AppError, isUuid, jsonError, jsonOk, mapErrorToResponse, readJsonBody, readOptionalJsonBody, requireUuid, withCookies } from "./http.ts";
export { createAnonSupabaseClient, createUserSupabaseClient } from "./supabase/client.ts";
export {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  buildAuthCookieHeaders,
  buildClearAuthCookieHeaders,
  extractBearerToken,
  extractRefreshToken,
  parseCookieHeader,
} from "./auth/cookies.ts";
export { LiveSessionStore, defaultLiveSessionStore } from "./auth/session-store.ts";
export {
  authenticateRequest,
  createSupabasePlanningVerifier,
  loginWithEmail,
  logoutRequest,
  signupWithEmail,
} from "./auth/auth-service.ts";
export {
  approveRecommendation,
  createGoal,
  createPendingRecommendation,
  deleteGoal,
  getGoalById,
  getProfile,
  listGoals,
  listPlanVersions,
  listRecommendations,
  rejectRecommendation,
  updateGoal,
  upsertProfile,
} from "./db/repositories.ts";
