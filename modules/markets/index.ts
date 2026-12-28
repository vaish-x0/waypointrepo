import { FX_SAMPLE_RATES, GOLD_SAMPLE_24K, SAMPLE_DATA_DISCLAIMER } from "../../datasets/reference_rates.ts";
import { monthlyNeeded } from "../../finance_engine/engine.ts";

export { FX_SAMPLE_RATES, GOLD_SAMPLE_24K, SAMPLE_DATA_DISCLAIMER };

function integer(value: number, label: string, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new RangeError(`${label} must be a whole number from ${min} to ${max}`);
  }
  return value;
}

function rate(value: number, label: string, min = 0, max = 1): number {
  if (!Number.isFinite(value) || value < min || value > max) throw new RangeError(`${label} is outside the supported range`);
  return value;
}

function ceilDiv(n: bigint, d: bigint): bigint { return (n + d - 1n) / d; }
function safeNumber(value: bigint, label: string): number {
  if (value < 0n || value > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError(`${label} exceeds the safe integer range`);
  return Number(value);
}

function monthlyInstallmentPaise(targetPaise: number, savedPaise: number, months: number): number {
  return monthlyNeeded({ id: "market-goal", name: "Illustrative market goal", target: targetPaise,
    saved: Math.min(targetPaise, savedPaise), months, priority: 1 }, { annualReturn: 0, annualInflation: 0 });
}

export function estimateGoldGoal(input: {
  targetMilliGrams: number; savedMilliGrams: number; months: number;
  annualInflation: number; makingChargeBps: number; monthlyContributionPaise?: number;
}) {
  const target = integer(input.targetMilliGrams, "Target milligrams", 1, 100_000_000);
  const saved = integer(input.savedMilliGrams, "Saved milligrams", 0, 100_000_000);
  const months = integer(input.months, "Months", 1, 1200);
  const inflation = rate(input.annualInflation, "Inflation", -0.5, 1);
  const making = integer(input.makingChargeBps, "Making charge basis points", 0, 100_000);
  const monthly = integer(input.monthlyContributionPaise ?? 0, "Monthly contribution");
  const unitPaise = GOLD_SAMPLE_24K.pricePerGramPaise;
  const inflator = Math.pow(1 + inflation, months / 12);
  const factor = 1 + making / 10_000;
  const cost = Math.ceil((target / 1000) * unitPaise * inflator * factor);
  const savedCost = Math.floor((Math.min(saved, target) / 1000) * unitPaise * inflator * factor);
  const remainingCost = Math.max(0, cost - savedCost);
  const monthlyNeededPaise = monthlyInstallmentPaise(cost, savedCost, months);
  const fundedGrams = Math.min(target, saved + Math.floor((monthly * months) / (unitPaise * inflator * factor) * 1000));
  return {
    targetMilliGrams: target, savedMilliGrams: saved, remainingMilliGrams: Math.max(0, target - saved),
    estimatedCostPaise: integer(cost, "Estimated gold cost"), savedValuePaise: integer(savedCost, "Saved gold value"),
    monthlyNeededPaise: integer(monthlyNeededPaise, "Monthly gold contribution"),
    progressBps: Math.min(10_000, Math.floor(Math.min(target, saved) * 10_000 / target)),
    projectedGramsWithContribution: fundedGrams / 1000,
  };
}

export function trackGoldGoal(targetMilliGrams: number, accumulatedMilliGrams: number, pricePerGramPaise = GOLD_SAMPLE_24K.pricePerGramPaise) {
  const target = integer(targetMilliGrams, "Target milligrams", 1);
  const accumulated = integer(accumulatedMilliGrams, "Accumulated milligrams");
  const price = integer(pricePerGramPaise, "Illustrative gold price", 1);
  const achieved = Math.min(target, accumulated);
  return {
    targetMilliGrams: target, accumulatedMilliGrams: accumulated, remainingMilliGrams: Math.max(0, target - accumulated),
    targetValuePaise: safeNumber(ceilDiv(BigInt(target) * BigInt(price), 1000n), "Target value"),
    accumulatedValuePaise: safeNumber(ceilDiv(BigInt(accumulated) * BigInt(price), 1000n), "Accumulated value"),
    progressBps: Math.min(10_000, Math.floor(achieved * 10_000 / target)),
  };
}

export const BITCOIN_EDUCATION = {
  volatility: { low: 0.25, medium: 0.55, high: 0.8 },
  drawdownExamples: [20, 40, 60, 80],
  note: "Illustrative stress ranges only. Bitcoin can lose substantial value, including over a goal’s full time horizon.",
} as const;

export function analyzeBitcoin(riskTolerance: "low" | "medium" | "high", goalMonths: number) {
  const months = integer(goalMonths, "Goal months", 1, 1200);
  const suggestedExposureCapBps = riskTolerance === "low" ? 0 : riskTolerance === "medium" ? 500 : 1000;
  return {
    riskTolerance, horizonMonths: months, illustrativeVolatilityBand: BITCOIN_EDUCATION.volatility[riskTolerance],
    horizonWarning: months <= 36 ? "A sharp loss may arrive before a near-term goal can recover." : "A longer horizon does not remove the risk of permanent loss.",
    suggestedExposureCapBps,
    drawdowns: BITCOIN_EDUCATION.drawdownExamples.map((dropPercent) => ({ dropPercent, remainingPercent: 100 - dropPercent })),
  };
}

export function simulateCryptoStress(goalValuePaise: number, shockPercent: number, months: number) {
  const value = integer(goalValuePaise, "Goal value", 1);
  const shock = integer(shockPercent, "Stress change percent", -95, 500);
  const horizon = integer(months, "Goal months", 1, 1200);
  const result = Math.max(0, Math.round(value * (1 + shock / 100)));
  return { startingValuePaise: value, stressChangePercent: shock, stressedValuePaise: result,
    shortfallPaise: Math.max(0, value - result), horizonMonths: horizon,
    warning: horizon <= 36 && shock < 0 ? "A loss of this size can leave little time to rebuild a 6–36 month goal." : "This scenario is hypothetical and does not predict a recovery." };
}

export function monitorCryptoExposure(cryptoPaise: number, portfolioPaise: number, capBps = 500) {
  const crypto = integer(cryptoPaise, "High-risk asset value");
  const portfolio = integer(portfolioPaise, "Portfolio value", 1);
  const cap = integer(capBps, "Exposure cap basis points", 0, 10_000);
  const exposureBps = safeNumber(BigInt(crypto) * 10_000n / BigInt(portfolio), "Exposure basis points");
  return { exposureBps, capBps: cap, overCap: BigInt(crypto) * 10_000n > BigInt(portfolio) * BigInt(cap), highRiskPaise: crypto, portfolioPaise: portfolio };
}

export type ScamSignals = { guaranteedReturns: boolean; pressureOrPump: boolean; suspiciousLink: boolean; asksForSeedPhrase: boolean; impersonation: boolean };
export function checkScamRedFlags(signals: ScamSignals) {
  const flags = [
    signals.guaranteedReturns && "Promises of guaranteed or unusually high returns",
    signals.pressureOrPump && "Urgency, coordinated hype, or pressure to join a pump",
    signals.suspiciousLink && "Unexpected link, wallet connection, or download",
    signals.asksForSeedPhrase && "Request for a seed phrase or private key",
    signals.impersonation && "Impersonation of a known person, company, or support team",
  ].filter((x): x is string => Boolean(x));
  return { flags, risk: flags.length >= 2 ? "high" as const : flags.length === 1 ? "caution" as const : "no_flags_selected" as const,
    action: flags.length ? "Stop. Do not send money, connect a wallet, or share credentials; verify through an independently found official channel." : "No listed flags selected. This check cannot establish that an offer is safe." };
}

function fxRatePaise(code: string): number {
  const row = FX_SAMPLE_RATES.find((x) => x.code === code);
  if (!row) throw new RangeError("Choose a supported illustrative currency");
  return Math.round(row.inrPerUnit * 100);
}

export function convertIllustrativeCurrency(amountMinorUnits: number, code: string, rateShiftBps = 0) {
  const amount = integer(amountMinorUnits, "Foreign currency minor units");
  const shift = integer(rateShiftBps, "FX shift basis points", -9000, 100_000);
  const ratePaise = fxRatePaise(code);
  const shiftedRatePaise = Math.max(1, Math.round(ratePaise * (1 + shift / 10_000)));
  return { code, amountMinorUnits: amount, baseInrPaise: safeNumber(ceilDiv(BigInt(amount) * BigInt(ratePaise), 100n), "Converted amount"),
    shiftedInrPaise: safeNumber(ceilDiv(BigInt(amount) * BigInt(shiftedRatePaise), 100n), "Shifted amount"),
    illustrativeRatePaisePerUnit: ratePaise, shiftedRatePaisePerUnit: shiftedRatePaise };
}

export const ILLUSTRATIVE_HISTORY = {
  gold: GOLD_SAMPLE_24K.history,
  fx: [
    { year: "2022", usdInr: 78.6, eurInr: 82.8 }, { year: "2023", usdInr: 82.0, eurInr: 88.7 },
    { year: "2024", usdInr: 83.4, eurInr: 90.3 }, { year: "2025", usdInr: 84.0, eurInr: 91.0 },
    { year: "2026*", usdInr: 84.5, eurInr: 91.2 },
  ],
  disclaimer: "Illustrative educational series, not audited historical quotes or a live feed.",
} as const;

export function simulateCurrencyGoal(amountMinorUnits: number, code: string, rateShiftBps: number) {
  const base = convertIllustrativeCurrency(amountMinorUnits, code, 0);
  const moved = convertIllustrativeCurrency(amountMinorUnits, code, rateShiftBps);
  return { ...base, rateShiftBps, shiftedInrPaise: moved.shiftedInrPaise, changePaise: moved.shiftedInrPaise - base.baseInrPaise };
}

export function planInternationalPurchase(input: { amountMinorUnits: number; code: string; months: number; bufferBps: number; savedPaise: number; rateShiftBps?: number }) {
  const months = integer(input.months, "Months", 1, 1200);
  const buffer = integer(input.bufferBps, "Buffer basis points", 0, 100_000);
  const saved = integer(input.savedPaise, "Saved amount");
  const conversion = convertIllustrativeCurrency(input.amountMinorUnits, input.code, input.rateShiftBps ?? 0);
  const bufferedCostPaise = safeNumber(ceilDiv(BigInt(conversion.shiftedInrPaise) * BigInt(10_000 + buffer), 10_000n), "Buffered cost");
  const remainingPaise = Math.max(0, bufferedCostPaise - saved);
  return { ...conversion, bufferedCostPaise, savedPaise: saved, remainingPaise,
    monthlyNeededPaise: monthlyInstallmentPaise(bufferedCostPaise, saved, months), months, bufferBps: buffer };
}

export function monitorCurrencyExposure(foreignGoalPaise: number, totalGoalPaise: number, capBps = 3000) {
  const foreign = integer(foreignGoalPaise, "Foreign currency goals");
  const total = integer(totalGoalPaise, "Total goals", 1);
  const cap = integer(capBps, "Exposure cap basis points", 0, 10_000);
  const exposureBps = safeNumber(BigInt(foreign) * 10_000n / BigInt(total), "Currency exposure");
  return { foreignGoalPaise: foreign, totalGoalPaise: total, exposureBps, capBps: cap, overCap: BigInt(foreign) * 10_000n > BigInt(total) * BigInt(cap) };
}

export function currencyGoalImpact(amountMinorUnits: number, code: string, months: number, originalRateShiftBps: number, shiftedRateBps: number) {
  const monthsChecked = integer(months, "Months", 1, 1200);
  const before = planInternationalPurchase({ amountMinorUnits, code, months: monthsChecked, bufferBps: 0, savedPaise: 0, rateShiftBps: originalRateShiftBps });
  const after = planInternationalPurchase({ amountMinorUnits, code, months: monthsChecked, bufferBps: 0, savedPaise: 0, rateShiftBps: shiftedRateBps });
  const extraTotalPaise = Math.max(0, after.bufferedCostPaise - before.bufferedCostPaise);
  const extraMonthlyPaise = Math.ceil(extraTotalPaise / monthsChecked);
  return { originalCostPaise: before.bufferedCostPaise, shiftedCostPaise: after.bufferedCostPaise,
    extraTotalPaise, originalMonthlyPaise: before.monthlyNeededPaise, shiftedMonthlyPaise: after.monthlyNeededPaise,
    extraMonthlyPaise: Math.max(0, after.monthlyNeededPaise - before.monthlyNeededPaise), months: monthsChecked };
}
