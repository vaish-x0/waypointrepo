import { z } from "zod";
import { isDeepStrictEqual } from "node:util";
import { createHash } from "node:crypto";
import { Profile, Goal } from "../backend/contracts/index.ts";
import { generateTwoPlans, monthlySurplus } from "../finance_engine/engine.ts";
import { generateTwoPlansAsync } from "../finance_engine/planning-executor.ts";
import { createOpenRouterPlanningProvider } from "./planning-provider.ts";
import type { PlanningReasoner, ReasoningFact } from "./planning-provider.ts";

const money = z.number().int().nonnegative().safe();
const signed = z.number().int().safe();
const date = z.string().date();
const profile = Profile.extend({
  income: money, expenses: money, commitments: money, savings: money, buffer: money,
}).strict();
const goal = Goal.extend({ id: z.string().uuid().transform(id => id.toLowerCase()), target: money.positive(), saved: money }).strict();
const assumptionsSchema = z.object({
  annualReturn: z.number().finite().min(-1).max(1),
  annualInflation: z.number().finite().gt(-1).max(1),
}).strict();

export const AIPlanningInputSchema = z.object({
  profile,
  goals: z.array(goal).min(1).max(50),
  asOfDate: date,
  assumptions: assumptionsSchema,
  commitmentsTreatment: z.enum(["included_in_expenses", "separate_from_expenses"]),
  // Explicit monthly earmark. Profile.buffer is not used as a monthly deduction.
  monthlyBufferContribution: money,
}).strict();
export type AIPlanningInput = z.infer<typeof AIPlanningInputSchema>;

const allocationGoal = z.object({
  id: z.string().uuid(), name: z.string().min(1), target: money, saved: money,
  months: z.number().int().min(1).max(1200), priority: z.number().int().positive().safe(),
  inputIndex: money, requiredMonthly: money, allocatedMonthly: money, shortfall: money,
  fundingStatus: z.enum(["funded", "partially_funded", "unfunded"]),
}).strict();
const totals = z.object({
  surplus: signed, availableSurplus: money, requiredMonthly: money,
  allocatedMonthly: money, shortfall: money, unallocatedSurplus: money,
}).strict();
const comparisonRow = z.object({
  goalId: z.string().uuid(), inputIndex: money, planAAllocated: money, planBAllocated: money,
  difference: signed, benefitsFrom: z.enum(["plan_a", "plan_b", "equal"]),
}).strict();
const plansSchema = z.object({
  planA: z.object({ policy: z.literal("priority_first"), goals: z.array(allocationGoal), totals }).strict(),
  planB: z.object({ policy: z.literal("balanced_proportional"), goals: z.array(allocationGoal), totals }).strict(),
  comparison: z.array(comparisonRow),
  comparisonSummary: z.object({ identicalAllocations: z.boolean(), explanation: z.string() }).strict(),
}).strict();

const highlight = z.object({ id: z.string(), text: z.string() }).strict();
const planExplanation = z.object({
  summary: z.string(), risk: z.string(), highlights: z.array(highlight),
  goals: z.array(z.object({ goalId: z.string().uuid(), explanation: z.string(), risk: z.string() }).strict()),
}).strict();
// Structural validation only. Use validateAIPlanningResult with a trusted
// calculation reference and original inputs to verify financial values and claims.
export const AIPlanningResultSchema = z.object({
  source: z.enum(["ai", "fallback"]),
  fallbackReason: z.enum(["provider_unavailable", "provider_timeout", "invalid_response"]).nullable(),
  asOfDate: date,
  assumptions: assumptionsSchema,
  cashFlow: z.object({
    beforeBuffer: signed, monthlyBufferContribution: money, surplus: signed,
    commitmentsTreatment: z.enum(["included_in_expenses", "separate_from_expenses"]),
  }).strict(),
  plans: plansSchema,
  explanations: z.object({
    planA: planExplanation, planB: planExplanation,
    comparison: z.object({
      summary: z.string(), highlights: z.array(highlight),
      goals: z.array(z.object({ goalId: z.string().uuid(), explanation: z.string() }).strict()),
    }).strict(),
  }).strict(),
  recommendation: z.object({
    status: z.literal("pending"), approvalRequired: z.literal(true),
    options: z.array(z.enum(["plan_a", "plan_b"])).min(1).max(2),
    preferredPlan: z.enum(["plan_a", "plan_b"]).nullable(), rationale: z.string(),
  }).strict(),
}).strict();
export type AIPlanningResult = z.infer<typeof AIPlanningResultSchema>;

const selectionSchema = z.object({
  planAHighlights: z.array(z.string()).min(1).max(3),
  planBHighlights: z.array(z.string()).min(1).max(3),
  comparisonHighlights: z.array(z.string()).min(1).max(3),
  preferredPlan: z.enum(["plan_a", "plan_b"]).nullable(),
  reasonId: z.string().nullable(),
}).strict();
type Selection = z.infer<typeof selectionSchema>;

// Completed calendar months, with month-end anniversaries clamped to the
// last day of the destination month. Reject horizons below one whole month.
function horizonMonths(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  const leap = ty % 4 === 0 && (ty % 100 !== 0 || ty % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][tm - 1];
  const months = (ty - fy) * 12 + tm - fm - (td < Math.min(fd, days) ? 1 : 0);
  if (months < 1 || months > 1200) throw new RangeError("Goal date must be 1 to 1200 completed calendar months after asOfDate");
  return months;
}

function paise(value: number): string {
  const v = BigInt(value);
  const abs = v < 0n ? -v : v;
  return (v < 0n ? "-" : "") + "₹" + (abs / 100n).toString() + "." + (abs % 100n).toString().padStart(2, "0");
}

type Plans = z.infer<typeof plansSchema>;
type Fact = ReasoningFact & { favoredPlan?: "plan_a" | "plan_b" };
const modeledRisk = "Actual returns and inflation may differ from the supplied assumptions. These are modeled amounts.";
const strategyA = "Priority-first funds higher-priority goals first, with goal ID breaking ties.";
const strategyB = "Proportional allocation shares available funds according to each goal's required contribution, rounded to whole paise.";
const fallbackSelection: Selection = {
  planAHighlights: ["a.strategy"], planBHighlights: ["b.strategy"],
  comparisonHighlights: ["compare.summary"], preferredPlan: null, reasonId: null,
};

function buildFacts(plans: Plans): Fact[] {
  const facts: Fact[] = [
    { id: "a.strategy", scope: "plan_a", text: strategyA },
    { id: "b.strategy", scope: "plan_b", text: strategyB },
    { id: "compare.summary", scope: "comparison", text: plans.comparisonSummary.explanation },
  ];
  for (const [prefix, scope, plan] of [
    ["a", "plan_a", plans.planA], ["b", "plan_b", plans.planB],
  ] as const) {
    facts.push({ id: prefix + ".total", scope,
      text: "The plan allocates " + paise(plan.totals.allocatedMonthly) + " per month with a shortfall of " + paise(plan.totals.shortfall) + "." });
    plan.goals.forEach((g, i) => facts.push({ id: prefix + ".goal." + i, scope,
      text: "Goal " + (i + 1) + " requires " + paise(g.requiredMonthly) + " per month; the plan allocates " +
        paise(g.allocatedMonthly) + ", leaving " + paise(g.shortfall) + " short." }));
  }
  plans.comparison.forEach((c, i) => {
    facts.push(c.benefitsFrom === "equal" ? {
      id: "compare.goal." + i, scope: "comparison",
      text: "Both plans allocate the same monthly amount to Goal " + (i + 1) + ".",
    } : {
      id: "compare.goal." + i, scope: "comparison", favoredPlan: c.benefitsFrom,
      text: "For Goal " + (i + 1) + ", " + (c.benefitsFrom === "plan_a" ? "Plan A" : "Plan B") +
        " allocates " + paise(Math.abs(c.difference)) + " more per month.",
    });
  });
  return facts;
}

function validSelection(value: unknown, facts: Fact[]): Selection | null {
  const parsed = selectionSchema.safeParse(value);
  if (!parsed.success) return null;
  const s = parsed.data;
  const byId = new Map(facts.map(f => [f.id, f]));
  for (const [ids, scope] of [
    [s.planAHighlights, "plan_a"], [s.planBHighlights, "plan_b"], [s.comparisonHighlights, "comparison"],
  ] as const) {
    if (new Set(ids).size !== ids.length || ids.some(id => byId.get(id)?.scope !== scope)) return null;
  }
  if (s.preferredPlan === null) return s.reasonId === null ? s : null;
  if (!s.reasonId || byId.get(s.reasonId)?.favoredPlan !== s.preferredPlan) return null;
  return s;
}

// Structural parsing alone does not establish financial correctness. Only
// engine-produced plans are trusted as the reference for this validator.
function validatedInput(raw: unknown): AIPlanningInput {
  const input = AIPlanningInputSchema.parse(raw);
  if (new Set(input.goals.map(g => g.id)).size !== input.goals.length) throw new RangeError("Duplicate goal ID");
  return input;
}

function engineGoals(input: AIPlanningInput) {
  return input.goals.map(g => ({
    id: g.id, name: g.name, target: g.target, saved: g.saved,
    months: horizonMonths(input.asOfDate, g.targetDate), priority: g.priority,
  }));
}

function cashFlowFor(input: AIPlanningInput) {
  const beforeBuffer = monthlySurplus({
    income: input.profile.income, expenses: input.profile.expenses,
    commitments: input.profile.commitments, commitmentsTreatment: input.commitmentsTreatment,
  });
  const net = BigInt(beforeBuffer) - BigInt(input.monthlyBufferContribution);
  if (net < -BigInt(Number.MAX_SAFE_INTEGER) || net > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError("Surplus after buffer exceeds the safe integer range");
  }
  return { beforeBuffer, surplus: Number(net), monthlyBufferContribution: input.monthlyBufferContribution,
    commitmentsTreatment: input.commitmentsTreatment };
}

function renderResult(input: AIPlanningInput, cashFlow: ReturnType<typeof cashFlowFor>, plans: Plans,
  selection: Selection, source: AIPlanningResult["source"], fallbackReason: AIPlanningResult["fallbackReason"],
): AIPlanningResult {
  const facts = buildFacts(plans);
  const byId = new Map(facts.map(f => [f.id, f]));
  const highlights = (ids: string[]) => ids.map(id => ({ id, text: byId.get(id)!.text }));
  const explain = (prefix: "a" | "b", plan: Plans["planA"] | Plans["planB"], selected: string[]) => ({
    summary: (prefix === "a" ? strategyA : strategyB) + " " + byId.get(prefix + ".total")!.text,
    risk: modeledRisk,
    highlights: highlights(selected),
    goals: plan.goals.map((g, i) => ({
      goalId: g.id, explanation: byId.get(prefix + ".goal." + i)!.text,
      risk: g.shortfall > 0 ? "The modeled contribution leaves a monthly shortfall." : "No modeled monthly shortfall under this plan.",
    })),
  });
  return AIPlanningResultSchema.parse({
    source, fallbackReason, asOfDate: input.asOfDate, assumptions: input.assumptions, cashFlow, plans,
    explanations: {
      planA: explain("a", plans.planA, selection.planAHighlights),
      planB: explain("b", plans.planB, selection.planBHighlights),
      comparison: {
        summary: plans.comparisonSummary.explanation, highlights: highlights(selection.comparisonHighlights),
        goals: plans.comparison.map((row, i) => ({ goalId: row.goalId, explanation: byId.get("compare.goal." + i)!.text })),
      },
    },
    recommendation: {
      status: "pending", approvalRequired: true,
      options: plans.comparisonSummary.identicalAllocations ? ["plan_a"] : ["plan_a", "plan_b"],
      preferredPlan: selection.preferredPlan,
      rationale: selection.reasonId ? byId.get(selection.reasonId)!.text
        : "Review the modeled trade-offs before choosing a plan. No preference is assumed.",
    },
  });
}

// Configure once at server bootstrap. Authentication and the synchronous live
// session check must be backed by trusted middleware/session state.
declare const planningIdentityBrand: unique symbol;
export type PlanningIdentity = { readonly [planningIdentityBrand]: true };
export type VerifiedPlanningSession = Readonly<{
  tenantId: string; userId: string; sessionId: string; expiresAt: number;
}>;
export type PlanningIdentityBoundary = Readonly<{
  authenticate(evidence: unknown): Promise<PlanningIdentity>;
}>;
export type PlanningAuthenticationVerifier = Readonly<{
  authenticate(evidence: unknown): VerifiedPlanningSession | null | Promise<VerifiedPlanningSession | null>;
  // Must consult authoritative current session state. Unknown/unavailable is false.
  isSessionActive(session: VerifiedPlanningSession): boolean;
}>;

type IdentityRecord = {
  boundary: PlanningIdentityBoundary; session: VerifiedPlanningSession; contextExpiresAt: number;
};
const identities = new WeakMap<object, IdentityRecord>();
let pinnedBoundary: PlanningIdentityBoundary | undefined;
let sessionIsActive: ((session: VerifiedPlanningSession) => boolean) | undefined;
const CONTEXT_TTL_MS = 60_000;
const sessionSchema = z.object({
  tenantId: z.string().min(1).max(256).refine(v => v === v.trim()),
  userId: z.string().min(1).max(256).refine(v => v === v.trim()),
  sessionId: z.string().min(1).max(256).refine(v => v === v.trim()),
  expiresAt: z.number().int().safe().positive(),
}).strict();

// Call once at trusted server startup. No default or replacement authority is
// allowed. The verifier must authenticate evidence and check live revocation.
export function createPlanningIdentityBoundary(verifier: PlanningAuthenticationVerifier): PlanningIdentityBoundary {
  if (pinnedBoundary) throw new RangeError("Planning identity boundary is already pinned");
  if (!verifier || typeof verifier.authenticate !== "function" || typeof verifier.isSessionActive !== "function") {
    throw new TypeError("An authentication and live session verifier is required");
  }
  const authenticate = verifier.authenticate.bind(verifier);
  sessionIsActive = verifier.isSessionActive.bind(verifier);
  const boundary: PlanningIdentityBoundary = Object.freeze({
    async authenticate(evidence: unknown): Promise<PlanningIdentity> {
      if (evidence === null || evidence === undefined) throw new RangeError("Authenticated planning identity is required");
      const parsed = sessionSchema.safeParse(await authenticate(evidence));
      if (!parsed.success) throw new RangeError("Authenticated planning identity is required");
      const session = Object.freeze(parsed.data);
      const identity = Object.freeze({}) as PlanningIdentity;
      identities.set(identity, { boundary, session, contextExpiresAt: Math.min(session.expiresAt, Date.now() + CONTEXT_TTL_MS) });
      try { requireIdentity(identity, boundary); }
      catch (error) { identities.delete(identity); throw error; }
      return identity;
    },
  });
  pinnedBoundary = boundary;
  return boundary;
}

function requireIdentity(identity: unknown, boundary?: PlanningIdentityBoundary): IdentityRecord {
  const record = identity && typeof identity === "object" ? identities.get(identity) : undefined;
  if (!record || record.boundary !== pinnedBoundary || (boundary && boundary !== pinnedBoundary) ||
    Date.now() >= record.contextExpiresAt || Date.now() >= record.session.expiresAt || !sessionIsActive) {
    throw new RangeError("Authenticated planning identity is required or expired");
  }
  let active = false;
  try {
    const status: unknown = sessionIsActive(record.session);
    if (status instanceof Promise) void status.catch(() => {});
    active = status === true;
  } catch { /* fail closed */ }
  if (!active || Date.now() >= record.contextExpiresAt) {
    throw new RangeError("Authenticated planning identity is revoked or unavailable");
  }
  return record;
}

// References are process-local and bound to the exact request identity.
const trustedReferences = new WeakMap<object, IdentityRecord>();
declare const planningReceiptBrand: unique symbol;
export type PlanningResultReceipt = { readonly [planningReceiptBrand]: true };
type ReceiptRecord = { identity: IdentityRecord; reference: TrustedPlanningReference; result: AIPlanningResult; resultHash: string };
const resultReceipts = new WeakMap<object, ReceiptRecord>();

function freezeDeep<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeDeep(child);
    Object.freeze(value);
  }
  return value;
}

function calculationSnapshot(input: AIPlanningInput, identity: IdentityRecord) {
  const p = input.profile;
  const goals = engineGoals(input);
  const snapshot = {
    version: 2 as const,
    principal: { tenantId: identity.session.tenantId, userId: identity.session.userId },
    profile: { age: p.age, income: p.income, expenses: p.expenses, commitments: p.commitments,
      savings: p.savings, buffer: p.buffer, riskComfort: p.riskComfort },
    asOfDate: input.asOfDate,
    goals: goals.map((g, i) => ({
      id: g.id, name: g.name, target: g.target, saved: g.saved, months: g.months,
      priority: g.priority, targetDate: input.goals[i].targetDate,
    })),
    assumptions: { annualReturn: input.assumptions.annualReturn, annualInflation: input.assumptions.annualInflation },
    cashFlow: cashFlowFor(input),
  };
  // Fixed field order above and JSON normalization give stable identities,
  // including for numerically equivalent +0 and -0.
  return freezeDeep(JSON.parse(JSON.stringify(snapshot)) as typeof snapshot);
}

type CalculationSnapshot = ReturnType<typeof calculationSnapshot>;
export type TrustedPlanningReference = Readonly<{
  snapshotId: string;
  snapshot: CalculationSnapshot;
  plans: Plans;
}>;

function snapshotIdentity(snapshot: CalculationSnapshot): string {
  return createHash("sha256").update(JSON.stringify(snapshot), "utf8").digest("hex");
}

function referenceFor(snapshot: CalculationSnapshot, plans: Plans, identity: IdentityRecord): TrustedPlanningReference {
  const reference = freezeDeep({ snapshotId: snapshotIdentity(snapshot), snapshot, plans: plansSchema.parse(plans) });
  trustedReferences.set(reference, identity);
  return reference;
}

function calculationArgs(snapshot: CalculationSnapshot) {
  return {
    goals: snapshot.goals.map(({ id, name, target, saved, months, priority }) =>
      ({ id, name, target, saved, months, priority })),
    surplus: snapshot.cashFlow.surplus,
    assumptions: { ...snapshot.assumptions },
  };
}

// Both entry points bind the reference after the trusted engine completes.
// The synchronous variant is intended for trusted offline work and tests.
export function calculateTrustedPlanningSync(raw: unknown, identity: PlanningIdentity): TrustedPlanningReference {
  const principal = requireIdentity(identity);
  const snapshot = calculationSnapshot(validatedInput(raw), principal);
  const args = calculationArgs(snapshot);
  const plans = generateTwoPlans(args.goals, args.surplus, args.assumptions);
  requireIdentity(identity);
  return referenceFor(snapshot, plans, principal);
}

export async function calculateTrustedPlanning(raw: unknown, identity: PlanningIdentity): Promise<TrustedPlanningReference> {
  const principal = requireIdentity(identity);
  const snapshot = calculationSnapshot(validatedInput(raw), principal);
  const args = calculationArgs(snapshot);
  const plans = await generateTwoPlansAsync(args.goals, args.surplus, args.assumptions);
  requireIdentity(identity);
  return referenceFor(snapshot, plans, principal);
}

// Validate against the original inputs and a reference issued by the trusted
// calculation path. Serialized or AI-supplied references are rejected.
export function validateAIPlanningResult(raw: unknown, originalInput: unknown, reference: TrustedPlanningReference,
  identity: PlanningIdentity): AIPlanningResult {
  const principal = requireIdentity(identity);
  const owner = reference && trustedReferences.get(reference);
  if (!owner) throw new RangeError("A trusted calculation reference is required");
  if (owner !== principal) {
    throw new RangeError("Trusted calculation reference belongs to a different identity");
  }
  const result = AIPlanningResultSchema.parse(raw);
  const input = validatedInput(originalInput);
  const cashFlow = cashFlowFor(input);
  const snapshot = calculationSnapshot(input, principal);
  if (reference.snapshotId !== snapshotIdentity(snapshot) || !isDeepStrictEqual(reference.snapshot, snapshot)) {
    throw new RangeError("Trusted calculation snapshot does not match the current inputs");
  }
  const plans = plansSchema.parse(reference.plans);
  const goals = engineGoals(input);
  if (!isDeepStrictEqual(result.plans, plans) ||
    plans.planA.totals.surplus !== cashFlow.surplus || plans.planB.totals.surplus !== cashFlow.surplus ||
    plans.planA.goals.length !== goals.length || plans.planB.goals.length !== goals.length ||
    plans.comparison.length !== goals.length ||
    goals.some((g, i) => [plans.planA.goals[i], plans.planB.goals[i]].some(row =>
      row.id !== g.id || row.name !== g.name || row.target !== g.target || row.saved !== g.saved ||
      row.months !== g.months || row.priority !== g.priority || row.inputIndex !== i) ||
      plans.comparison[i].goalId !== g.id || plans.comparison[i].inputIndex !== i)) {
    throw new RangeError("AI planning results do not match the trusted engine plans or inputs");
  }
  const facts = buildFacts(plans);
  const preferredPlan = result.recommendation.preferredPlan;
  const reason = preferredPlan === null ? undefined : facts.find(f =>
    f.favoredPlan === preferredPlan && f.text === result.recommendation.rationale);
  const selection = validSelection({
    planAHighlights: result.explanations.planA.highlights.map(h => h.id),
    planBHighlights: result.explanations.planB.highlights.map(h => h.id),
    comparisonHighlights: result.explanations.comparison.highlights.map(h => h.id),
    preferredPlan, reasonId: reason?.id ?? null,
  }, facts);
  if (!selection || (result.source === "ai" ? result.fallbackReason !== null : result.fallbackReason === null)) {
    throw new RangeError("Invalid AI planning selection or source");
  }
  const effective = result.source === "fallback" ? fallbackSelection : selection;
  const expected = renderResult(input, cashFlow, plans, effective, result.source, result.fallbackReason);
  if (!isDeepStrictEqual(result, expected)) {
    throw new RangeError("AI planning claims or values do not match the trusted results");
  }
  requireIdentity(identity);
  return expected;
}

function resultDigest(result: AIPlanningResult): string {
  return createHash("sha256").update(JSON.stringify(AIPlanningResultSchema.parse(result)), "utf8").digest("hex");
}

function issueResultReceipt(result: AIPlanningResult, reference: TrustedPlanningReference, identity: PlanningIdentity): PlanningResultReceipt {
  const owner = requireIdentity(identity);
  if (trustedReferences.get(reference) !== owner) throw new RangeError("Invalid receipt reference");
  const receipt = Object.freeze({}) as PlanningResultReceipt;
  const resultHash = resultDigest(result);
  requireIdentity(identity);
  resultReceipts.set(receipt, { identity: owner, reference, result, resultHash });
  return receipt;
}

// Provenance is separate from financial-content validation. Receipts are
// process-local capabilities and cannot be reconstructed from serialized data.
export function validatePlanningResultReceipt(result: unknown, receipt: PlanningResultReceipt,
  reference: TrustedPlanningReference, identity: PlanningIdentity,
): void {
  const owner = requireIdentity(identity);
  const record = receipt && resultReceipts.get(receipt);
  if (!record || record.identity !== owner || record.reference !== reference || record.result !== result) {
    throw new RangeError("A matching trusted planning result receipt is required");
  }
  const parsed = AIPlanningResultSchema.parse(result);
  if (resultDigest(parsed) !== record.resultHash) throw new RangeError("Planning result receipt does not match the result");
  // Recheck live session state after parsing and hashing.
  requireIdentity(identity);
}

export type AIPlanningServiceOptions = {
  identityBoundary: PlanningIdentityBoundary;
  // null explicitly disables the provider. Undefined uses environment configuration.
  provider?: PlanningReasoner | null;
  timeoutMs?: number;
};

export function createAIPlanningService(options: AIPlanningServiceOptions) {
  if (!pinnedBoundary || options?.identityBoundary !== pinnedBoundary) {
    throw new RangeError("A trusted planning identity boundary is required");
  }
  const identityBoundary = options.identityBoundary;
  const provider = options.provider === undefined ? createOpenRouterPlanningProvider() : options.provider;
  const timeoutMs = options.timeoutMs ?? 10_000;
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2_147_483_647) {
    throw new RangeError("Provider timeout must be a positive supported timer duration");
  }
  async function run(raw: unknown, identity: PlanningIdentity) {
      requireIdentity(identity, identityBoundary);
      const input = validatedInput(raw);
      // Worker failures propagate; only the reasoning provider has a fallback.
      const reference = await calculateTrustedPlanning(input, identity);
      const cashFlow = reference.snapshot.cashFlow;
      const plans = reference.plans;
      const facts = buildFacts(plans);
      let selection = fallbackSelection;
      let source: "ai" | "fallback" = "fallback";
      let fallbackReason: AIPlanningResult["fallbackReason"] = "provider_unavailable";
      if (provider) {
        const controller = new AbortController();
        let timer: ReturnType<typeof setTimeout> | undefined;
        let timedOut = false;
        try {
          const timeout = new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
              timedOut = true;
              controller.abort();
              reject(new Error("Provider timeout"));
            }, timeoutMs);
          });
          const response = await Promise.race([
            provider.reason({
              riskComfort: input.profile.riskComfort,
              identicalAllocations: plans.comparisonSummary.identicalAllocations,
              facts: facts.map(({ id, scope, text }) => ({ id, scope, text })),
            }, controller.signal),
            timeout,
          ]);
          const verified = validSelection(response, facts);
          if (verified) {
            selection = verified;
            source = "ai";
            fallbackReason = null;
          } else fallbackReason = "invalid_response";
        } catch (error) {
          fallbackReason = timedOut ? "provider_timeout" : error instanceof SyntaxError ? "invalid_response" : "provider_unavailable";
        } finally {
          if (timer !== undefined) clearTimeout(timer);
        }
      }
      const result = renderResult(input, cashFlow, plans, selection, source, fallbackReason);
      const validated = validateAIPlanningResult(result, input, reference, identity);
      const receipt = issueResultReceipt(validated, reference, identity);
      return { result: validated, reference, receipt };
  }
  return {
    async plan(raw: unknown, identity: PlanningIdentity): Promise<AIPlanningResult> {
      return (await run(raw, identity)).result;
    },
    planWithReceipt: run,
  };
}
