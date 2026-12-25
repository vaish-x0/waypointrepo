import { test } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import {
  AuthLoginInput,
  AuthSignupInput,
  Goal,
  GoalCreateInput,
  GoalUpdateInput,
  Profile,
  ProfileUpsertInput,
  Recommendation,
  RecommendationCreateInput,
} from "../backend/contracts/index.ts";
import {
  buildAuthCookieHeaders,
  buildClearAuthCookieHeaders,
  extractBearerToken,
  parseCookieHeader,
} from "../backend/auth/cookies.ts";
import { LiveSessionStore } from "../backend/auth/session-store.ts";
import { AppError, isUuid, mapErrorToResponse, readOptionalJsonBody } from "../backend/http.ts";
import { readSupabaseConfig } from "../backend/env.ts";

test("core Profile and Goal contracts remain extendable for Member B", () => {
  const extendedProfile = Profile.extend({ income: z.number().int().nonnegative().safe() }).strict();
  const parsed = extendedProfile.parse({
    age: 23,
    income: 35_000_00,
    expenses: 20_000_00,
    commitments: 5_000_00,
    savings: 40_000_00,
    buffer: 10_000_00,
    riskComfort: "medium",
  });
  assert.equal(parsed.income, 35_000_00);

  const extendedGoal = Goal.extend({ id: z.string().uuid() }).strict();
  const goal = extendedGoal.parse({
    id: "11111111-1111-4111-8111-111111111111",
    name: "Bike",
    target: 1_20_000_00,
    saved: 40_000_00,
    targetDate: "2028-12-25",
    priority: 1,
  });
  assert.equal(goal.name, "Bike");
});

test("money contracts reject floats and negative paise", () => {
  assert.throws(() =>
    ProfileUpsertInput.parse({
      age: 24,
      income: 45_000.5,
      expenses: 25_000_00,
      commitments: 5_000_00,
      savings: 10_000_00,
      buffer: 3_000_00,
      riskComfort: "low",
    }),
  );
  assert.throws(() =>
    GoalCreateInput.parse({
      name: "Laptop",
      target: -100,
      saved: 0,
      targetDate: "2027-06-01",
      priority: 1,
    }),
  );
});

test("GoalUpdateInput requires at least one field", () => {
  assert.throws(() => GoalUpdateInput.parse({}));
  const valid = GoalUpdateInput.parse({ saved: 20_000_00 });
  assert.equal(valid.saved, 20_000_00);
});

test("RecommendationCreateInput enforces pending initial status", () => {
  const base = {
    goalId: "11111111-1111-4111-8111-111111111111",
    whatHappened: "Market dipped 15%",
    whyItMatters: "Your goal is 6 months away.",
    options: [
      {
        label: "Top up monthly savings",
        monthly: 4_200_00,
        months: 6,
        why: "Offsets shortfall without equity risk.",
        risks: ["Tighter monthly cash flow"],
        assumptions: ["Assumes 7% debt return"],
      },
    ],
  };
  assert.equal(RecommendationCreateInput.parse(base).status, "pending");
  assert.throws(() => RecommendationCreateInput.parse({ ...base, status: "approved" }));
  assert.equal(Recommendation.parse({ ...base, status: "approved" }).status, "approved");
});

test("Auth input validation accepts valid credentials and rejects weak passwords", () => {
  assert.ok(AuthSignupInput.parse({ email: "aarav@example.com", password: "strong-password-1" }));
  assert.throws(() => AuthSignupInput.parse({ email: "not-an-email", password: "strong-password-1" }));
  assert.throws(() => AuthSignupInput.parse({ email: "aarav@example.com", password: "short" }));
  assert.ok(AuthLoginInput.parse({ email: "aarav@example.com", password: "x" }));
});

test("LiveSessionStore enforces synchronous active check, expiry, and revocation", () => {
  let clock = 1_000_000;
  const store = new LiveSessionStore(() => clock);
  const session = {
    tenantId: "waypoint",
    userId: "user-1",
    sessionId: "sess-1",
    expiresAt: clock + 60_000,
  };
  assert.equal(store.isActive(session), false);
  store.register(session);
  assert.equal(store.isActive(session), true);
  assert.equal(store.isActive({ ...session, userId: "user-2" }), false);
  assert.equal(store.isActive({ ...session, tenantId: "other" }), false);
  assert.equal(store.isActive({ ...session, expiresAt: session.expiresAt + 1 }), false);

  store.revoke("sess-1");
  assert.equal(store.isActive(session), false);
  assert.throws(() => store.register(session));

  const session2 = { ...session, sessionId: "sess-2", expiresAt: clock + 1_000 };
  store.register(session2);
  assert.equal(store.isActive(session2), true);
  clock += 1_000;
  assert.equal(store.isActive(session2), false);
});

test("cookie and bearer token extraction prioritizes Authorization header", () => {
  const cookies = buildAuthCookieHeaders("abc.def.ghi", "ref-123", 3600, true);
  assert.ok(cookies[0].includes("HttpOnly"));
  assert.ok(cookies[0].includes("Secure"));
  assert.ok(cookies[0].includes("SameSite=Lax"));

  const cleared = buildClearAuthCookieHeaders(true);
  assert.ok(cleared[0].includes("Max-Age=0"));

  const cookieReq = new Request("http://localhost:3000/api/profile", {
    headers: { cookie: "wp_access_token=cookie-token; other=1" },
  });
  assert.equal(extractBearerToken(cookieReq), "cookie-token");
  assert.equal(parseCookieHeader("a=1; b=two%20words").get("b"), "two words");

  const headerReq = new Request("http://localhost:3000/api/profile", {
    headers: {
      authorization: "Bearer header-token",
      cookie: "wp_access_token=cookie-token",
    },
  });
  assert.equal(extractBearerToken(headerReq), "header-token");
});

test("error mapping returns safe status codes without leaking internals", async () => {
  const r404 = mapErrorToResponse(new AppError(404, "GOAL_NOT_FOUND", "Goal not found"));
  assert.equal(r404.status, 404);
  const body = (await r404.json()) as { error: { code: string } };
  assert.equal(body.error.code, "GOAL_NOT_FOUND");

  const r500 = mapErrorToResponse(new Error("secret database password leak"));
  assert.equal(r500.status, 500);
  const text = await r500.text();
  assert.ok(!text.includes("password"));
});

test("env reader fails closed when Supabase vars are missing and UUID check works", () => {
  assert.throws(() => readSupabaseConfig({}));
  assert.equal(isUuid("11111111-1111-4111-8111-111111111111"), true);
  assert.equal(isUuid("not-a-uuid"), false);
});

test("readOptionalJsonBody handles empty bodies without Content-Length and rejects malformed JSON", async () => {
  const emptyReq = new Request("http://localhost:3000/api/recommendations/1/approve", { method: "POST" });
  assert.deepEqual(await readOptionalJsonBody(emptyReq), {});

  const wsReq = new Request("http://localhost:3000/api/recommendations/1/approve", {
    method: "POST",
    body: "   ",
  });
  assert.deepEqual(await readOptionalJsonBody(wsReq), {});

  const validReq = new Request("http://localhost:3000/api/recommendations/1/approve", {
    method: "POST",
    body: JSON.stringify({ optionIndex: 1, reason: "Looks good" }),
  });
  assert.deepEqual(await readOptionalJsonBody(validReq), { optionIndex: 1, reason: "Looks good" });

  const badReq = new Request("http://localhost:3000/api/recommendations/1/approve", {
    method: "POST",
    body: "{not-json",
  });
  await assert.rejects(() => readOptionalJsonBody(badReq));
});
