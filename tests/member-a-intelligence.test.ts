import { test } from "node:test";
import assert from "node:assert/strict";
import {
  adjustedSurplus, assistant, butterfly, confidence, dailyHabitToMonthly, earlyWarning, eventImpact, goalConflict,
  goalNegotiator, lifeChange, newsExplainer, opportunityCost, regret, shockwave, timeMachine,
  type Context,
} from "../modules/intelligence/calculators.ts";
import { formatPaise, parseRupees, safeMoney } from "../modules/intelligence/money.ts";
import { findExtension, projectBalance } from "../modules/intelligence/projection.ts";
import { samples } from "../modules/intelligence/samples.ts";
import { generateTwoPlans, monthlyNeeded } from "../finance_engine/engine.ts";
import { assistantTopic, defaultNotes } from "../modules/intelligence/assistant-notes.ts";
import { POST } from "../frontend/app/api/intelligence/assistant/route.ts";

const goal = { id: "a", name: "Goal A", target: 1200, saved: 600, months: 6, priority: 1 };
const ctx: Context = { goals: [goal, { ...goal, id: "b", name: "Goal B", saved: 0, priority: 2 }],
  surplus: 100, assumptions: { annualReturn: 0, annualInflation: 0 } };

test("paise parsing and formatting preserve decimal boundaries", () => {
  assert.equal(parseRupees("123.04"), 12304);
  assert.equal(parseRupees("0.01"), 1);
  assert.equal(formatPaise(-12304), "−₹123.04");
  for (const bad of ["", "-1", "1.001", "NaN", "1e3", "9007199254740991"]) assert.throws(() => parseRupees(bad));
  assert.throws(() => safeMoney(BigInt(Number.MAX_SAFE_INTEGER) + 1n));
});
test("signed cash-flow adjustments reject overflow", () => {
  assert.equal(adjustedSurplus(100, -150), -50);
  assert.throws(() => adjustedSurplus(Number.MAX_SAFE_INTEGER, 1));
  assert.throws(() => adjustedSurplus(0, 0.5));
});
test("sample profiles have valid engine inputs", () => {
  for (const sample of Object.values(samples)) {
    assert.ok(generateTwoPlans(sample.goals, sample.surplus, sample.assumptions).planA.goals.length);
  }
});
test("projection uses exact end-of-month contributions and floors paise", () => {
  assert.deepEqual(projectBalance(100, 20, 3, 0), { balance: 160, capped: false });
  assert.equal(projectBalance(100, 0, 1, 0.12).balance, 101);
  assert.equal(projectBalance(100, 0, 1, -0.12).balance, 99);
  assert.equal(projectBalance(123, 10, 0, 0).balance, 123);
  assert.equal(projectBalance(Number.MAX_SAFE_INTEGER, 1, 1, 1).capped, true);
  assert.throws(() => projectBalance(0, 1, 1, NaN));
});
test("assistant answers grounded questions and declines unsupported ones", () => {
  assert.equal(assistant(ctx, "a", "What is my shortfall?").metrics[2].value, "₹0.00");
  assert.match(assistant(ctx, "a", "Tell me a joke").summary, /can explain/);
  assert.throws(() => assistant(ctx, "missing", "goal"));
});
test("regret compares a pause against the same deadline and a specified loss", () => {
  const c = { ...ctx, goals: [{ ...goal, target: 12000, saved: 0, months: 24 }] };
  const r = regret(c, "a", 0);
  assert.equal(r.metrics[0].value, "₹5.00");
  assert.match(r.rows[1].detail, /₹10.00/);
  assert.throws(() => regret(c, "a", 1));
});
test("waiting preserves the original inflation horizon", () => {
  const c = { goals: [{ ...goal, target: 10000, saved: 0, months: 24 }], surplus: 0,
    assumptions: { annualReturn: 0, annualInflation: 0.1 } };
  assert.match(regret(c, "a", 0).rows[1].detail, /₹10.09/);
});
test("event impact changes only the selected savings and monthly budget", () => {
  const r = eventImpact(ctx, -20, 100, "a");
  assert.equal(r.metrics[1].value, "₹0.80");
  assert.equal(r.rows.length, 2);
  assert.throws(() => eventImpact(ctx, 0, -601, "a"));
  assert.equal(ctx.goals[0].saved, 600);
});
test("news is conditional and links to an official information source", () => {
  const r = newsExplainer(ctx, "a", "inflation", "down");
  assert.match(r.summary, /more slowly/);
  assert.match(r.notes.join(" "), /mospi.gov.in/);
  assert.match(r.notes.join(" "), /not a live/);
});
test("confidence reports coverage and signed margin", () => {
  const r = confidence(ctx);
  assert.equal(r.metrics[2].value, "33%");
  assert.equal(r.metrics[1].value, "−₹2.00");
  assert.equal(confidence({ ...ctx, goals: [{ ...goal, target: 0 }] }).metrics[2].value, "100%");
});
test("life changes distinguish recurring and one-time amounts", () => {
  assert.match(lifeChange(ctx, "bonus", 0, 100, "a").summary, /bonus/);
  assert.match(lifeChange(ctx, "rent_hike", -20, 0, "a").notes[0], /not treated as recurring/);
});
test("time machine returns month zero and each subsequent month", () => {
  const r = timeMachine(ctx, "a", 3);
  assert.equal(r.rows.length, 4);
  assert.equal(r.rows[0].detail, "₹6.00");
  assert.equal(r.rows[3].detail, "₹9.00");
  assert.throws(() => timeMachine(ctx, "a", 37));
});
test("early warning and conflicts agree with engine allocations", () => {
  const p = generateTwoPlans(ctx.goals, ctx.surplus, ctx.assumptions);
  assert.equal(earlyWarning(ctx).rows.length, 1);
  assert.equal(goalConflict(ctx).rows.length, 2);
  assert.equal(earlyWarning(ctx).metrics[0].value, formatPaise(p.planA.totals.shortfall));
});
test("negotiation finds the first affordable extension", () => {
  assert.deepEqual(findExtension(goal, 50, ctx.assumptions), { extraMonths: 6, requiredMonthly: 50 });
  const r = goalNegotiator({ ...ctx, surplus: 50 }, "a");
  assert.equal(r.metrics[0].value, "₹0.50");
  assert.match(r.rows[0].detail, /6 additional/);
  assert.equal(findExtension(goal, 0, ctx.assumptions, 2), null);
});
test("butterfly separates total deposits from projected balance", () => {
  const r = butterfly(100, 6, 0);
  assert.equal(r.metrics[0].value, "₹6.00");
  assert.equal(r.metrics[1].value, "₹6.00");
  assert.throws(() => butterfly(1, 0, 0));
  assert.equal(dailyHabitToMonthly(50), 1500);
  assert.throws(() => dailyHabitToMonthly(Number.MAX_SAFE_INTEGER));
});
test("shockwave handles a deficit across all goals", () => {
  const r = shockwave(ctx, 100, 50);
  assert.equal(r.metrics[0].value, "−₹0.50");
  assert.equal(r.rows.length, 2);
  assert.match(r.rows[0].detail, /₹0.00 allocated/);
});
test("opportunity cost compares earliest affordable horizons", () => {
  const r = opportunityCost(ctx, "a", 300);
  assert.match(r.rows[0].detail, /3 months/);
  assert.throws(() => opportunityCost(ctx, "a", 601));
});
test("negative surplus and invalid assumptions are handled by engine rules", () => {
  assert.equal(confidence({ ...ctx, surplus: -100 }).metrics[2].value, "0%");
  assert.throws(() => assistant({ ...ctx, assumptions: { annualReturn: NaN, annualInflation: 0 } }, "a", "goal"));
  assert.equal(monthlyNeeded(goal, ctx.assumptions), 100);
});
test("assistant topic routing and endpoint reject cross-origin and unknown topics", async () => {
  assert.equal(assistantTopic("What is my shortfall?"), "gap");
  assert.equal(assistantTopic("Tell me a joke"), "help");
  const request = (query: string, origin: string) => new Request("http://localhost/api/intelligence/assistant?" + query, {
    method: "POST", headers: { origin, "content-type": "application/json" },
  });
  assert.equal((await POST(request("topic=gap&comfort=medium", "https://other.example"))).status, 403);
  assert.equal((await POST(request("topic=unknown&comfort=medium", "http://localhost"))).status, 400);
  assert.equal((await POST(request("topic=gap&comfort=medium&amount=10", "http://localhost"))).status, 400);
});
test("optional provider returns grounded notes and falls back for invented IDs", async () => {
  const oldKey = process.env.OPENROUTER_API_KEY, oldModel = process.env.OPENROUTER_MODEL;
  const originalFetch = globalThis.fetch;
  const oldLimit = process.env.OPENROUTER_MAX_RESPONSE_BYTES;
  const request = () => new Request("http://localhost/api/intelligence/assistant?topic=gap&comfort=medium", {
    method: "POST", headers: { origin: "http://localhost", "content-type": "application/json" },
  });
  try {
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.OPENROUTER_MODEL;
    const fallback = await (await POST(request())).json() as { source: string; tips: string[] };
    assert.equal(fallback.source, "fallback");
    assert.deepEqual(fallback.tips, defaultNotes("gap"));
    process.env.OPENROUTER_API_KEY = "test-only-placeholder";
    process.env.OPENROUTER_MODEL = "test-only-model";
    delete process.env.OPENROUTER_MAX_RESPONSE_BYTES;
    let selection = { planAHighlights: ["g.gap"], planBHighlights: ["g.buffer"],
      comparisonHighlights: ["g.compare"], preferredPlan: null, reasonId: null };
    globalThis.fetch = async (_url, options) => {
      assert.equal(options?.redirect, "error");
      assert.ok(!String(options?.body).includes("₹"));
      return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(selection) } }] });
    };
    const ai = await (await POST(request())).json() as { source: string; tips: string[] };
    assert.equal(ai.source, "ai");
    assert.equal(ai.tips.length, 3);
    selection = { ...selection, planAHighlights: ["fabricated"] };
    const invalid = await (await POST(request())).json() as { source: string; tips: string[] };
    assert.equal(invalid.source, "fallback");
    assert.deepEqual(invalid.tips, defaultNotes("gap"));
  } finally {
    globalThis.fetch = originalFetch;
    if (oldKey === undefined) delete process.env.OPENROUTER_API_KEY; else process.env.OPENROUTER_API_KEY = oldKey;
    if (oldModel === undefined) delete process.env.OPENROUTER_MODEL; else process.env.OPENROUTER_MODEL = oldModel;
    if (oldLimit === undefined) delete process.env.OPENROUTER_MAX_RESPONSE_BYTES; else process.env.OPENROUTER_MAX_RESPONSE_BYTES = oldLimit;
  }
});
