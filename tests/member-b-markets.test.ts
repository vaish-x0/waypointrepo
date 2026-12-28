import test from "node:test";
import assert from "node:assert/strict";
import {
  BITCOIN_EDUCATION, FX_SAMPLE_RATES, GOLD_SAMPLE_24K, checkScamRedFlags, convertIllustrativeCurrency,
  currencyGoalImpact, estimateGoldGoal, monitorCryptoExposure, monitorCurrencyExposure,
  planInternationalPurchase, simulateCryptoStress, simulateCurrencyGoal, trackGoldGoal,
} from "../modules/markets/index.ts";

test("gold planner includes inflation and making-charge sensitivity in whole paise", () => {
  const base = estimateGoldGoal({ targetMilliGrams: 10_000, savedMilliGrams: 2_000, months: 12, annualInflation: 0, makingChargeBps: 0 });
  const sensitive = estimateGoldGoal({ targetMilliGrams: 10_000, savedMilliGrams: 2_000, months: 12, annualInflation: 0.1, makingChargeBps: 1000 });
  assert.equal(base.estimatedCostPaise, 7_800_000);
  assert.ok(sensitive.estimatedCostPaise > base.estimatedCostPaise);
  assert.equal(base.monthlyNeededPaise, Math.ceil((base.estimatedCostPaise - base.savedValuePaise) / 12));
  assert.throws(() => estimateGoldGoal({ targetMilliGrams: -1, savedMilliGrams: 0, months: 12, annualInflation: 0, makingChargeBps: 0 }), RangeError);
});

test("gold tracker reports capped progress and paise values", () => {
  const out = trackGoldGoal(10_000, 12_000);
  assert.equal(out.progressBps, 10_000);
  assert.equal(out.remainingMilliGrams, 0);
  assert.equal(out.accumulatedValuePaise, 9_360_000);
});

test("Bitcoin education and crypto simulator are risk-focused and handle losses", () => {
  assert.equal(BITCOIN_EDUCATION.drawdownExamples.includes(80), true);
  const out = simulateCryptoStress(10_000_00, -40, 18);
  assert.equal(out.stressedValuePaise, 6_000_00);
  assert.equal(out.shortfallPaise, 4_000_00);
  assert.match(out.warning, /little time/);
});

test("crypto exposure monitor flags values above the selected cap", () => {
  assert.equal(monitorCryptoExposure(20_000, 100_000, 1000).overCap, true);
  assert.equal(monitorCryptoExposure(10_000, 100_000, 1000).overCap, false);
});

test("scam checker names selected red flags and does not certify a clean result", () => {
  const risky = checkScamRedFlags({ guaranteedReturns: true, pressureOrPump: true, suspiciousLink: false, asksForSeedPhrase: false, impersonation: false });
  assert.equal(risky.risk, "high");
  assert.equal(risky.flags.length, 2);
  const clear = checkScamRedFlags({ guaranteedReturns: false, pressureOrPump: false, suspiciousLink: false, asksForSeedPhrase: false, impersonation: false });
  assert.match(clear.action, /cannot establish/);
});

test("currency conversion uses supported illustrative reference rates", () => {
  const usd = convertIllustrativeCurrency(100_00, "USD");
  assert.equal(usd.baseInrPaise, 845_000);
  assert.equal(usd.illustrativeRatePaisePerUnit, 8450);
  assert.equal(FX_SAMPLE_RATES.length >= 5, true);
  assert.throws(() => convertIllustrativeCurrency(100, "JPY"), RangeError);
});

test("currency historical comparison is paired by year with the reference gold series", () => {
  const fxYears = ["2022", "2023", "2024", "2025", "2026*"];
  assert.deepEqual(GOLD_SAMPLE_24K.history.map((row) => row.year), fxYears);
});

test("currency simulator shows depreciating INR raises the INR goal cost", () => {
  const out = simulateCurrencyGoal(100_00, "USD", 1000);
  assert.ok(out.changePaise > 0);
  assert.equal(out.shiftedInrPaise, 929_500);
});

test("international purchase planner adds buffer and subtracts savings", () => {
  const out = planInternationalPurchase({ amountMinorUnits: 100_00, code: "USD", months: 10, bufferBps: 1000, savedPaise: 100_000 });
  assert.equal(out.bufferedCostPaise, 929_500);
  assert.equal(out.remainingPaise, 829_500);
  assert.equal(out.monthlyNeededPaise, 82_950);
});

test("currency exposure monitor compares foreign goals against a cap", () => {
  assert.equal(monitorCurrencyExposure(40_000, 100_000, 3000).overCap, true);
  assert.equal(monitorCurrencyExposure(20_000, 100_000, 3000).exposureBps, 2000);
});

test("currency goal impact returns the incremental monthly rupees for a rate shift", () => {
  const out = currencyGoalImpact(100_00, "USD", 10, 0, 1000);
  assert.equal(out.extraTotalPaise, 84_500);
  assert.equal(out.extraMonthlyPaise, 8_450);
  assert.equal(out.shiftedMonthlyPaise - out.originalMonthlyPaise, out.extraMonthlyPaise);
});
