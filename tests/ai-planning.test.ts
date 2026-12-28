import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AIPlanningInputSchema, AIPlanningResultSchema, createPlanningIdentityBoundary,
  createAIPlanningService as createRawAIPlanningService,
  validateAIPlanningResult as validateForIdentity,
  validatePlanningResultReceipt,
  calculateTrustedPlanning as calculateForIdentity,
  calculateTrustedPlanningSync as calculateSyncForIdentity,
} from "../ai_agent/planning-service.ts";
import { createOpenRouterPlanningProvider } from "../ai_agent/planning-provider.ts";
import type { PlanningReasoner, ReasoningContext } from "../ai_agent/planning-provider.ts";
import { generateTwoPlans } from "../finance_engine/engine.ts";


const aliceEvidence = Object.freeze({});
const bobEvidence = Object.freeze({});
const otherTenantEvidence = Object.freeze({});
const expiredEvidence = Object.freeze({});
const expiresAt = Date.now() + 3_600_000;
const verifiedSessions = new WeakMap<object, { tenantId: string; userId: string; sessionId: string; expiresAt: number }>([
  [aliceEvidence, { tenantId: "tenant-one", userId: "alice", sessionId: "alice-session", expiresAt }],
  [bobEvidence, { tenantId: "tenant-one", userId: "bob", sessionId: "bob-session", expiresAt }],
  [otherTenantEvidence, { tenantId: "tenant-two", userId: "alice", sessionId: "other-session", expiresAt }],
  [expiredEvidence, { tenantId: "tenant-one", userId: "alice", sessionId: "expired-session", expiresAt: Date.now() - 1 }],
]);
const activeSessions = new Set(["alice-session", "bob-session", "other-session", "expired-session"]);
const unavailableSessions = new Set<string>();
const asynchronousSessions = new Set<string>();
// Test stand-in for verified middleware. Only server-held evidence is recognized.
const verifier = {
  authenticate(evidence: unknown) {
    return evidence && typeof evidence === "object" ? verifiedSessions.get(evidence) ?? null : null;
  },
  isSessionActive(session: { sessionId: string }) {
    if (unavailableSessions.has(session.sessionId)) throw new Error("Session store unavailable");
    if (asynchronousSessions.has(session.sessionId)) return Promise.reject(new Error("Async store")) as unknown as boolean;
    return activeSessions.has(session.sessionId);
  },
};
const identityBoundary = createPlanningIdentityBoundary(verifier);
const aliceIdentity = await identityBoundary.authenticate(aliceEvidence);
const bobIdentity = await identityBoundary.authenticate(bobEvidence);
const otherTenantIdentity = await identityBoundary.authenticate(otherTenantEvidence);

const createAIPlanningService = (options: Omit<Parameters<typeof createRawAIPlanningService>[0], "identityBoundary">) => {
  const planner = createRawAIPlanningService({ ...options, identityBoundary });
  return { plan: (raw: unknown) => planner.plan(raw, aliceIdentity) };
};
const calculateTrustedPlanningSync = (raw: unknown) => calculateSyncForIdentity(raw, aliceIdentity);
const calculateTrustedPlanning = (raw: unknown) => calculateForIdentity(raw, aliceIdentity);
const validateAIPlanningResult = (raw: unknown, input: unknown, reference: Parameters<typeof validateForIdentity>[2]) =>
  validateForIdentity(raw, input, reference, aliceIdentity);

const input = () => ({
  profile: { age: 30, income: 55000, expenses: 30000, commitments: 10000, savings: 50000, buffer: 20000, riskComfort: "medium" as const },
  goals: [
    { id: "00000000-0000-4000-8000-000000000001", name: "Goal A", target: 120000, saved: 0, targetDate: "2027-01-31", priority: 1 },
    { id: "00000000-0000-4000-8000-000000000002", name: "Goal B", target: 120000, saved: 0, targetDate: "2027-01-31", priority: 2 },
  ],
  asOfDate: "2026-01-31",
  assumptions: { annualReturn: 0, annualInflation: 0 },
  commitmentsTreatment: "separate_from_expenses" as const,
  monthlyBufferContribution: 5000,
});
const valid = () => ({
  planAHighlights: ["a.goal.0"], planBHighlights: ["b.total"],
  comparisonHighlights: ["compare.goal.1"], preferredPlan: "plan_b", reasonId: "compare.goal.1",
});
const service = (provider: PlanningReasoner | null, timeoutMs = 1000) =>
  createAIPlanningService({ provider, timeoutMs });

test("validated AI selections produce grounded explanations and pending recommendations", async () => {
  let context: ReasoningContext | undefined;
  const result = await service({ async reason(c) { context = c; return valid(); } }).plan(input());
  assert.equal(result.source, "ai");
  assert.equal(result.fallbackReason, null);
  assert.deepEqual(result.cashFlow, { beforeBuffer: 15000, monthlyBufferContribution: 5000, surplus: 10000,
    commitmentsTreatment: "separate_from_expenses" });
  assert.deepEqual(result.plans.planA.goals.map(g => g.allocatedMonthly), [10000, 0]);
  assert.deepEqual(result.plans.planB.goals.map(g => g.allocatedMonthly), [5000, 5000]);
  assert.equal(result.recommendation.status, "pending");
  assert.equal(result.recommendation.approvalRequired, true);
  assert.equal(result.recommendation.preferredPlan, "plan_b");
  assert.match(result.recommendation.rationale, /₹50\.00/);
  assert.equal(result.explanations.planA.goals.length, 2);
  assert.match(result.explanations.comparison.goals[1].explanation, /Plan B allocates ₹50\.00 more/);
  assert.match(result.explanations.planA.goals[1].risk, /shortfall/);
  assert.ok(context);
  assert.equal(JSON.stringify(context).includes("Goal A"), false);
  assert.equal(JSON.stringify(context).includes("00000000-0000"), false);
  assert.deepEqual(AIPlanningResultSchema.parse(result), result);
});

test("missing, failing, malformed and fabricated provider responses use deterministic fallback", async () => {
  const fallback = await service(null).plan(input());
  assert.equal(fallback.fallbackReason, "provider_unavailable");
  const cases: [PlanningReasoner, string][] = [
    [{ async reason() { throw new Error("offline"); } }, "provider_unavailable"],
    [{ async reason() { throw new SyntaxError("bad JSON"); } }, "invalid_response"],
    [{ async reason() { return null; } }, "invalid_response"],
    [{ async reason() { return { ...valid(), explanation: "You will earn ₹999999" }; } }, "invalid_response"],
    [{ async reason() { return { ...valid(), planAHighlights: ["a.goal.999"] }; } }, "invalid_response"],
    [{ async reason() { return { ...valid(), planAHighlights: ["b.total"] }; } }, "invalid_response"],
    [{ async reason() { return { ...valid(), planAHighlights: ["a.total", "a.total"] }; } }, "invalid_response"],
    [{ async reason() { return { ...valid(), reasonId: "compare.goal.0" }; } }, "invalid_response"],
    [{ async reason() { return { ...valid(), preferredPlan: null }; } }, "invalid_response"],
    [{ async reason() { return { ...valid(), comparisonHighlights: ["₹99999"] }; } }, "invalid_response"],
  ];
  for (const [provider, reason] of cases) {
    const result = await service(provider).plan(input());
    assert.equal(result.source, "fallback");
    assert.equal(result.fallbackReason, reason);
    assert.deepEqual(result.plans, fallback.plans);
    assert.deepEqual(result.explanations, fallback.explanations);
    assert.equal(result.recommendation.preferredPlan, null);
  }
});

test("provider timeout aborts and returns grounded fallback", async () => {
  let signal: AbortSignal | undefined;
  const result = await service({ async reason(_context, s) {
    signal = s;
    return new Promise(() => {});
  } }, 15).plan(input());
  assert.equal(result.fallbackReason, "provider_timeout");
  assert.equal(signal?.aborted, true);
});

test("required data, valid dates, assumptions and money are enforced before reasoning", async () => {
  let calls = 0;
  const planner = service({ async reason() { calls++; return valid(); } });
  for (const raw of [
    {}, { ...input(), assumptions: undefined }, { ...input(), monthlyBufferContribution: undefined },
    { ...input(), commitmentsTreatment: undefined }, { ...input(), asOfDate: "2026-02-30" },
    { ...input(), assumptions: { annualReturn: NaN, annualInflation: 0 } },
    { ...input(), profile: { ...input().profile, income: 0.5 } },
    { ...input(), profile: { ...input().profile, savings: Number.MAX_SAFE_INTEGER + 1 } },
    { ...input(), goals: [{ ...input().goals[0], targetDate: "2026-01-31" }] },
    { ...input(), goals: [input().goals[0], input().goals[0]] },
  ]) await assert.rejects(planner.plan(raw));
  assert.equal(calls, 0);
  assert.equal(AIPlanningInputSchema.safeParse({ ...input(), extra: true }).success, false);
});

test("explicit commitment treatment and calendar month-end horizons are respected", async () => {
  const data = input();
  data.commitmentsTreatment = "separate_from_expenses";
  data.goals = [{ ...data.goals[0], targetDate: "2026-02-28" }];
  const separate = await service(null).plan(data);
  assert.equal(separate.plans.planA.goals[0].months, 1);
  const included = await service(null).plan({ ...data, commitmentsTreatment: "included_in_expenses" });
  assert.equal(included.cashFlow.beforeBuffer, 25000);
  assert.equal(included.cashFlow.surplus, 20000);
  assert.equal(separate.cashFlow.surplus, 10000);
});

test("identical plans cannot receive a fabricated preference", async () => {
  const data = input();
  data.profile.income = 100000;
  const result = await service({ async reason() { return valid(); } }).plan(data);
  assert.equal(result.fallbackReason, "invalid_response");
  assert.equal(result.plans.comparisonSummary.identicalAllocations, true);
  assert.deepEqual(result.recommendation.options, ["plan_a"]);
});

test("real bounded worker supplies the same plans as the deterministic engine", async () => {
  const data = input();
  const result = await createAIPlanningService({ provider: null }).plan(data);
  const goals = data.goals.map(g => ({ id: g.id, name: g.name, target: g.target, saved: g.saved, months: 12, priority: g.priority }));
  assert.deepEqual(result.plans, generateTwoPlans(goals, 10000, data.assumptions));
});

test("OpenRouter adapter requires explicit environment configuration and validates response", async () => {
  assert.equal(createOpenRouterPlanningProvider({}), null);
  assert.equal(createOpenRouterPlanningProvider({ OPENROUTER_API_KEY: "test" }), null);
  let request: RequestInit | undefined;
  let endpoint: string | URL | Request | undefined;
  const fetcher: typeof fetch = async (url, init) => {
    endpoint = url;
    request = init;
    return new Response(JSON.stringify({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(valid()) } }] }),
      { status: 200, headers: { "content-type": "application/json" } });
  };
  const provider = createOpenRouterPlanningProvider({ OPENROUTER_API_KEY: "test-key", OPENROUTER_MODEL: "test-model" }, fetcher);
  assert.ok(provider);
  const result = await service(provider).plan(input());
  assert.equal(result.source, "ai");
  assert.equal(endpoint, "https://openrouter.ai/api/v1/chat/completions");
  assert.equal(request?.redirect, "error");
  assert.equal((request?.headers as Record<string, string>)["authorization"], "Bearer test-key");
  const body = JSON.parse(String(request?.body));
  assert.equal(body.model, "test-model");
  assert.equal(body.stream, false);
  assert.deepEqual(body.messages.map((m: { role: string }) => m.role), ["system", "user"]);
  assert.ok(!String(request?.body).includes("test-key"));
  const bad = createOpenRouterPlanningProvider({ OPENROUTER_API_KEY: "test-key", OPENROUTER_MODEL: "test-model" },
    async () => new Response(JSON.stringify({ choices: [{ finish_reason: "length", message: { content: "" } }] }), { status: 200 }));
  assert.ok(bad);
  assert.equal((await service(bad).plan(input())).fallbackReason, "invalid_response");
});
test("deficits and unsafe cash flow fail or remain signed without invoking invented allocations", async () => {
  const data = input();
  data.profile.income = 0;
  const result = await service(null).plan(data);
  assert.equal(result.cashFlow.surplus, -45000);
  assert.equal(result.plans.planA.totals.allocatedMonthly, 0);
  assert.equal(result.plans.planB.totals.allocatedMonthly, 0);
  assert.equal(result.plans.comparisonSummary.identicalAllocations, true);
  await assert.rejects(service(null).plan({ ...data, profile: { ...data.profile, expenses: Number.MAX_SAFE_INTEGER, commitments: 0 },
    monthlyBufferContribution: 1 }), RangeError);
});

test("cross-origin redirects never forward the API key", async () => {
  const { createServer } = await import("node:http");
  const listen = async (handler: import("node:http").RequestListener) => {
    const server = createServer(handler);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    assert.ok(address && typeof address === "object");
    return { server, url: "http://127.0.0.1:" + address.port };
  };
  let destinationRequests = 0;
  const destination = await listen((_req, res) => { destinationRequests++; res.end("{}"); });
  const redirect = await listen((_req, res) => { res.writeHead(302, { location: destination.url }); res.end(); });
  try {
    const fetcher: typeof fetch = async (_url, init) => {
      assert.equal(init?.redirect, "error");
      return fetch(redirect.url, init);
    };
    const provider = createOpenRouterPlanningProvider({ OPENROUTER_API_KEY: "dummy-key", OPENROUTER_MODEL: "test" }, fetcher)!;
    const result = await service(provider).plan(input());
    assert.equal(result.fallbackReason, "provider_unavailable");
    assert.equal(destinationRequests, 0);
  } finally {
    await Promise.all([redirect.server, destination.server].map(server => new Promise<void>(resolve => server.close(() => resolve()))));
  }
});

test("oversized provider envelopes are cancelled before parsing, including 32 MB", async () => {
  const envelope = new TextEncoder().encode(JSON.stringify({
    choices: [{ finish_reason: "stop", message: { content: JSON.stringify(valid()) } }], padding: "x".repeat(32 * 1024 * 1024),
  }));
  let offset = 0, cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset === envelope.length) { controller.close(); return; }
      const end = Math.min(offset + 8192, envelope.length);
      controller.enqueue(envelope.subarray(offset, end));
      offset = end;
    },
    cancel() { cancelled = true; },
  }, { highWaterMark: 0 });
  const provider = createOpenRouterPlanningProvider({
    OPENROUTER_API_KEY: "dummy", OPENROUTER_MODEL: "test", OPENROUTER_MAX_RESPONSE_BYTES: "16384",
  }, async () => new Response(stream))!;
  const result = await service(provider).plan(input());
  assert.equal(result.fallbackReason, "invalid_response");
  assert.equal(cancelled, true);
  assert.ok(offset <= 24576, "stream should stop at the first oversized chunk");
});

test("response reading is cancelled on timeout", async () => {
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    pull() { return new Promise(() => {}); },
    cancel() { cancelled = true; },
  });
  const provider = createOpenRouterPlanningProvider({ OPENROUTER_API_KEY: "dummy", OPENROUTER_MODEL: "test" },
    async () => new Response(stream))!;
  const result = await service(provider, 20).plan(input());
  assert.equal(result.fallbackReason, "provider_timeout");
  assert.equal(cancelled, true);
});

test("response byte limits validate configuration and reject oversized declared bodies", async () => {
  for (const limit of ["0", "1.5", "NaN", "1048577"]) {
    assert.throws(() => createOpenRouterPlanningProvider({
      OPENROUTER_API_KEY: "dummy", OPENROUTER_MODEL: "test", OPENROUTER_MAX_RESPONSE_BYTES: limit,
    }), RangeError);
  }
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({ cancel() { cancelled = true; } });
  const provider = createOpenRouterPlanningProvider({ OPENROUTER_API_KEY: "dummy", OPENROUTER_MODEL: "test" },
    async () => new Response(body, { headers: { "content-length": "99999999" } }))!;
  assert.equal((await service(provider).plan(input())).fallbackReason, "invalid_response");
  assert.equal(cancelled, true);
});

test("goal UUIDs are canonicalized before duplicate detection", async () => {
  const data = input();
  data.goals[0].id = "00000000-0000-4000-8000-00000000000a";
  data.goals[1].id = "00000000-0000-4000-8000-00000000000A";
  await assert.rejects(service(null).plan(data), /Duplicate goal ID/);
  data.goals.pop();
  data.goals[0].id = "00000000-0000-4000-8000-00000000000A";
  const result = await service(null).plan(data);
  assert.equal(result.plans.planA.goals[0].id, "00000000-0000-4000-8000-00000000000a");
});

test("financial consistency validation rejects tampered values and fabricated claims", async () => {
  const data = input();
  const trusted = await service({ async reason() { return valid(); } }).plan(data);
  const reference = calculateTrustedPlanningSync(data);
  assert.deepEqual(validateAIPlanningResult(trusted, data, reference), trusted);
  const mutations: ((r: typeof trusted) => void)[] = [
    r => { r.plans.planA.goals[0].allocatedMonthly = 999999; },
    r => { r.plans.planB.totals.allocatedMonthly = 999999; },
    r => { r.plans.planA.goals[0].shortfall = 999999; },
    r => { r.plans.comparison[0].goalId = r.plans.comparison[1].goalId; },
    r => { r.explanations.planA.summary = "Guaranteed profit of 999999 rupees."; },
    r => { r.explanations.planB.highlights[0].text = "Earn 999999 rupees."; },
    r => { r.explanations.comparison.goals[0].explanation = "Plan B earns 999999 rupees."; },
    r => { r.recommendation.rationale = "Guaranteed 999999 rupees."; },
    r => { r.cashFlow.surplus = 999999; },
    r => { r.assumptions.annualReturn = 1; },
  ];
  for (const mutate of mutations) {
    const forged = structuredClone(trusted);
    mutate(forged);
    assert.equal(AIPlanningResultSchema.safeParse(forged).success, true, "structural schema alone accepts the shape");
    assert.throws(() => validateAIPlanningResult(forged, data, reference), RangeError);
  }
  const wrongInput = { ...data, goals: [{ ...data.goals[0], target: 120001 }, data.goals[1]] };
  assert.throws(() => validateAIPlanningResult(trusted, wrongInput, reference), RangeError);
  const fallback = await service(null).plan(data);
  assert.deepEqual(validateAIPlanningResult(fallback, data, reference), fallback);
});

test("trusted snapshot rejects stale assumptions and changed calculation inputs", async () => {
  const data = input();
  const reference = calculateTrustedPlanningSync(data);
  const result = await service(null).plan(data);
  assert.deepEqual(validateAIPlanningResult(result, data, reference), result);

  const changedRates = { ...data, assumptions: { annualReturn: 0.12, annualInflation: 0.08 } };
  const forged = structuredClone(result);
  forged.assumptions = changedRates.assumptions;
  assert.throws(() => validateAIPlanningResult(forged, changedRates, reference), /snapshot/);
  assert.equal(reference.plans.planA.totals.requiredMonthly, 20000);
  assert.equal(calculateTrustedPlanningSync(changedRates).plans.planA.totals.requiredMonthly, 20438);

  for (const changed of [
    { ...data, goals: [{ ...data.goals[0], target: 120001 }, data.goals[1]] },
    { ...data, goals: [{ ...data.goals[0], targetDate: "2027-02-28" }, data.goals[1]] },
    { ...data, profile: { ...data.profile, income: data.profile.income + 1 } },
    { ...data, monthlyBufferContribution: data.monthlyBufferContribution + 1 },
    { ...data, commitmentsTreatment: "included_in_expenses" },
  ]) {
    assert.throws(() => validateAIPlanningResult(result, changed, reference), /snapshot/);
  }
});

test("snapshot identities cannot be supplied or forged by AI or copied references", async () => {
  const data = input();
  const reference = calculateTrustedPlanningSync(data);
  const result = await service(null).plan(data);
  assert.ok(Object.isFrozen(reference) && Object.isFrozen(reference.snapshot.goals[0]) &&
    Object.isFrozen(reference.plans.planA.goals[0]));
  assert.throws(() => { reference.snapshot.assumptions.annualReturn = 1; }, TypeError);
  const copy = structuredClone(reference);
  assert.throws(() => validateAIPlanningResult(result, data, copy), /trusted calculation reference/);
  assert.throws(() => validateAIPlanningResult(result, data, { ...reference, snapshotId: "forged" }), /trusted calculation reference/);
  const withId = { ...result, snapshotId: reference.snapshotId };
  assert.throws(() => validateAIPlanningResult(withId, data, reference));
  const response = { ...valid(), snapshotId: reference.snapshotId };
  const rejected = await service({ async reason() { return response; } }).plan(data);
  assert.equal(rejected.fallbackReason, "invalid_response");
});

test("worker and synchronous calculations produce equivalent trusted references", async () => {
  const data = input();
  const sync = calculateTrustedPlanningSync(data);
  const worker = await calculateTrustedPlanning(data);
  assert.deepEqual(worker, sync);
  const result = await service({ async reason() { return valid(); } }).plan(data);
  assert.deepEqual(validateAIPlanningResult(result, data, worker), result);
  assert.deepEqual(validateAIPlanningResult(result, data, sync), result);

  const upper = structuredClone(data);
  upper.goals[0].id = "00000000-0000-4000-8000-00000000000A";
  const lower = structuredClone(data);
  lower.goals[0].id = upper.goals[0].id.toLowerCase();
  assert.equal(calculateTrustedPlanningSync(upper).snapshotId, calculateTrustedPlanningSync(lower).snapshotId);
});

test("commitments treatment is bound even when the resulting surplus is unchanged", async () => {
  const data = input();
  data.profile.commitments = 0;
  const reference = calculateTrustedPlanningSync(data);
  const result = await service(null).plan(data);
  const changed = { ...data, commitmentsTreatment: "included_in_expenses" };
  assert.equal(calculateTrustedPlanningSync(changed).snapshot.cashFlow.surplus, reference.snapshot.cashFlow.surplus);
  assert.throws(() => validateAIPlanningResult(result, changed, reference), /snapshot/);
});
test("references are bound to the authenticated user and tenant", async () => {
  const data = input();
  const aliceReference = calculateSyncForIdentity(data, aliceIdentity);
  const result = await createRawAIPlanningService({ identityBoundary, provider: null }).plan(data, aliceIdentity);
  assert.deepEqual(validateForIdentity(result, data, aliceReference, aliceIdentity), result);
  assert.throws(() => validateForIdentity(result, data, aliceReference, bobIdentity), /different identity/);
  assert.throws(() => validateForIdentity(result, data, aliceReference, otherTenantIdentity), /different identity/);
  const bobReference = await calculateForIdentity(data, bobIdentity);
  assert.notEqual(bobReference.snapshotId, aliceReference.snapshotId);
  assert.deepEqual(validateForIdentity(result, data, bobReference, bobIdentity), result);
  const refreshedAlice = await identityBoundary.authenticate(aliceEvidence);
  assert.throws(() => validateForIdentity(result, data, aliceReference, refreshedAlice), /different identity/);
  const aliceWorker = await calculateForIdentity(data, aliceIdentity);
  assert.deepEqual(aliceWorker, aliceReference);
  assert.throws(() => validateForIdentity(result, data, aliceWorker, bobIdentity), /different identity/);
});

test("missing, modified, raw and foreign-boundary identities fail closed", async () => {
  const data = input();
  const reference = calculateSyncForIdentity(data, aliceIdentity);
  const result = await service(null).plan(data);
  const planner = createRawAIPlanningService({ identityBoundary, provider: null });
  for (const invalid of [undefined, null, "alice", { tenantId: "tenant-one", userId: "alice" },
    { ...aliceIdentity }, structuredClone(aliceIdentity)]) {
    const identity = invalid as typeof aliceIdentity;
    assert.throws(() => calculateSyncForIdentity(data, identity), /Authenticated planning identity/);
    await assert.rejects(calculateForIdentity(data, identity), /Authenticated planning identity/);
    assert.throws(() => validateForIdentity(result, data, reference, identity), /Authenticated planning identity/);
    await assert.rejects(planner.plan(data, identity), /Authenticated planning identity/);
  }
  await assert.rejects(identityBoundary.authenticate({ tenantId: "tenant-one", userId: "alice" }), /Authenticated planning identity/);
  await assert.rejects(identityBoundary.authenticate("alice"), /Authenticated planning identity/);
  assert.throws(() => createPlanningIdentityBoundary(verifier), /already pinned/);
  const foreignIdentity = Object.freeze({}) as typeof aliceIdentity;
  await assert.rejects(planner.plan(data, foreignIdentity), /Authenticated planning identity/);
  assert.throws(() => validateForIdentity(result, data, reference, foreignIdentity), /Authenticated planning identity/);
  assert.throws(() => createRawAIPlanningService({ identityBoundary: { ...identityBoundary }, provider: null }), /identity boundary/);
  await assert.rejects(planner.plan({ ...data, userId: "alice" }, aliceIdentity));
});

test("LLM cannot substitute an identity or a snapshot", async () => {
  const result = await service({ async reason() {
    return { ...valid(), userId: "bob", tenantId: "tenant-one", identity: bobIdentity };
  } }).plan(input());
  assert.equal(result.fallbackReason, "invalid_response");
  assert.equal(result.recommendation.status, "pending");
  const reference = calculateSyncForIdentity(input(), aliceIdentity);
  const forged = { ...reference, snapshot: { ...reference.snapshot, principal: { tenantId: "tenant-one", userId: "bob" } } };
  assert.throws(() => validateForIdentity(result, input(), forged, bobIdentity), /trusted calculation reference/);
});
test("expired, revoked and unavailable sessions fail closed on every trusted operation", async () => {
  const data = input();
  await assert.rejects(identityBoundary.authenticate(expiredEvidence), /expired/);
  const reference = calculateSyncForIdentity(data, aliceIdentity);
  const result = await service(null).plan(data);
  activeSessions.delete("alice-session");
  try {
    await assert.rejects(identityBoundary.authenticate(aliceEvidence), /revoked or unavailable/);
    assert.throws(() => calculateSyncForIdentity(data, aliceIdentity), /revoked or unavailable/);
    await assert.rejects(calculateForIdentity(data, aliceIdentity), /revoked or unavailable/);
    assert.throws(() => validateForIdentity(result, data, reference, aliceIdentity), /revoked or unavailable/);
  } finally { activeSessions.add("alice-session"); }

  unavailableSessions.add("alice-session");
  try {
    assert.throws(() => validateForIdentity(result, data, reference, aliceIdentity), /revoked or unavailable/);
  } finally { unavailableSessions.delete("alice-session"); }

  asynchronousSessions.add("alice-session");
  try {
    assert.throws(() => validateForIdentity(result, data, reference, aliceIdentity), /revoked or unavailable/);
  } finally { asynchronousSessions.delete("alice-session"); }

  const now = Date.now;
  try {
    Date.now = () => now() + 61_000;
    assert.throws(() => validateForIdentity(result, data, reference, aliceIdentity), /expired/);
    assert.throws(() => calculateSyncForIdentity(data, aliceIdentity), /expired/);
  } finally { Date.now = now; }
});

test("session expiry is checked again after asynchronous planning", async () => {
  const planner = createRawAIPlanningService({ identityBoundary, provider: {
    async reason() { activeSessions.delete("alice-session"); return valid(); },
  } });
  try {
    await assert.rejects(planner.planWithReceipt(input(), aliceIdentity), /revoked or unavailable/);
  } finally { activeSessions.add("alice-session"); }
});

test("result receipts bind the request identity, exact reference and validated result", async () => {
  const data = input();
  const planner = createRawAIPlanningService({ identityBoundary, provider: { async reason() { return valid(); } } });
  const alice = await planner.planWithReceipt(data, aliceIdentity);
  const bob = await planner.planWithReceipt(data, bobIdentity);
  assert.doesNotThrow(() => validatePlanningResultReceipt(alice.result, alice.receipt, alice.reference, aliceIdentity));
  assert.doesNotThrow(() => validatePlanningResultReceipt(bob.result, bob.receipt, bob.reference, bobIdentity));
  assert.throws(() => validatePlanningResultReceipt(alice.result, alice.receipt, bob.reference, bobIdentity), /receipt/);
  assert.deepEqual(alice.result, bob.result);
  assert.throws(() => validatePlanningResultReceipt(alice.result, bob.receipt, bob.reference, bobIdentity), /receipt/);
  assert.throws(() => validatePlanningResultReceipt(structuredClone(alice.result), alice.receipt, alice.reference, aliceIdentity), /receipt/);
  assert.throws(() => validatePlanningResultReceipt(alice.result, alice.receipt, alice.reference, bobIdentity), /receipt/);
  const anotherReference = calculateSyncForIdentity(data, aliceIdentity);
  assert.throws(() => validatePlanningResultReceipt(alice.result, alice.receipt, anotherReference, aliceIdentity), /receipt/);
  for (const fake of [{}, { ...alice.receipt }, structuredClone(alice.receipt)]) {
    assert.throws(() => validatePlanningResultReceipt(alice.result, fake as typeof alice.receipt, alice.reference, aliceIdentity), /receipt/);
  }
  const modified = structuredClone(alice.result);
  modified.explanations.planA.summary = "Guaranteed profit of 999999";
  assert.throws(() => validatePlanningResultReceipt(modified, alice.receipt, alice.reference, aliceIdentity), /receipt/);
  const modifiedChoice = structuredClone(alice.result);
  modifiedChoice.source = "fallback";
  modifiedChoice.fallbackReason = "provider_unavailable";
  assert.throws(() => validatePlanningResultReceipt(modifiedChoice, alice.receipt, alice.reference, aliceIdentity), /receipt/);
});
test("session expiry and revocation invalidate previously issued receipts", async () => {
  const evidence = Object.freeze({});
  const sessionId = "short-session";
  verifiedSessions.set(evidence, { tenantId: "tenant-one", userId: "alice", sessionId, expiresAt: Date.now() + 30_000 });
  activeSessions.add(sessionId);
  const identity = await identityBoundary.authenticate(evidence);
  const planner = createRawAIPlanningService({ identityBoundary, provider: null });
  const issued = await planner.planWithReceipt(input(), identity);
  activeSessions.delete(sessionId);
  assert.throws(() => validatePlanningResultReceipt(issued.result, issued.receipt, issued.reference, identity), /revoked/);
  activeSessions.add(sessionId);
  const now = Date.now;
  try {
    Date.now = () => now() + 31_000;
    assert.throws(() => validatePlanningResultReceipt(issued.result, issued.receipt, issued.reference, identity), /expired/);
    assert.throws(() => validateForIdentity(issued.result, input(), issued.reference, identity), /expired/);
  } finally { Date.now = now; activeSessions.delete(sessionId); }
});
