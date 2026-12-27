"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { generateTwoPlans, monthlyNeeded, reversePlanGoal } from "../../../finance_engine/engine.ts";
import { aarav } from "../../../datasets/aarav.ts";
import { asha } from "../../../datasets/asha.ts";
import { SCENARIO_PRESETS } from "../../../datasets/scenarios.ts";
import {
  FX_SAMPLE_RATES,
  GOLD_SAMPLE_24K,
  SAMPLE_DATA_DISCLAIMER,
} from "../../../datasets/reference_rates.ts";
import GoalTimeline from "../../components/GoalTimeline.tsx";
import { formatINR, rupeesToPaise } from "../../lib/format.ts";

const BASELINE = { annualReturn: 0.07, annualInflation: 0.05 };

const REVERSE_STATUS_LABEL = {
  already_funded: { text: "Already funded", cls: "badge-comfortable" },
  achievable_within_horizon: { text: "Achievable on time", cls: "badge-comfortable" },
  partially_affordable: { text: "Shortfall — needs tweak", cls: "badge-tight" },
  currently_unaffordable: { text: "Currently unaffordable", cls: "badge-not_feasible" },
} as const;

export default function SimulatorPage() {
  const [personaId, setPersonaId] = useState<"aarav" | "asha" | "custom">("aarav");
  const [presetId, setPresetId] = useState<string>("market_dip_15");

  // Custom editable fields (rupees in UI -> whole paise in engine)
  const [customName, setCustomName] = useState("Camera");
  const [customTargetRs, setCustomTargetRs] = useState("80000");
  const [customSavedRs, setCustomSavedRs] = useState("60000");
  const [customMonths, setCustomMonths] = useState("24");
  const [customSurplusRs, setCustomSurplusRs] = useState("2500");

  // Interactive sliders (initialized from preset)
  const [annualReturnPct, setAnnualReturnPct] = useState(4.0);
  const [annualInflationPct, setAnnualInflationPct] = useState(5.0);
  const [priceShockPct, setPriceShockPct] = useState(5);
  const [monthlyDeltaRs, setMonthlyDeltaRs] = useState(0);
  const [delayMonths, setDelayMonths] = useState(0);

  // FX / Gold quick estimator
  const [fxCode, setFxCode] = useState("USD");
  const [fxAmount, setFxAmount] = useState("500");
  const [goldGrams, setGoldGrams] = useState("10");

  function applyPreset(id: string) {
    setPresetId(id);
    const p = SCENARIO_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setAnnualReturnPct(Number((p.annualReturn * 100).toFixed(1)));
    setAnnualInflationPct(Number((p.annualInflation * 100).toFixed(1)));
    setPriceShockPct(Math.round(p.targetPriceShockPct * 100));
    setMonthlyDeltaRs(Math.round(p.monthlyTopUpDeltaPaise / 100));
    setDelayMonths(p.delayMonths);
  }

  const activePreset = SCENARIO_PRESETS.find((x) => x.id === presetId);

  const baselineData = useMemo(() => {
    if (personaId === "aarav") {
      return { label: "Aarav (Indore · 23)", surplus: aarav.surplus, goals: aarav.goals };
    }
    if (personaId === "asha") {
      return { label: "Asha (Laptop + Goa Trip)", surplus: asha.surplus, goals: asha.goals };
    }
    return {
      label: "Custom scenario",
      surplus: rupeesToPaise(customSurplusRs),
      goals: [
        {
          id: "custom-1",
          name: customName.trim() || "My Goal",
          target: Math.max(100, rupeesToPaise(customTargetRs)),
          saved: Math.max(0, rupeesToPaise(customSavedRs)),
          months: Math.max(1, Math.min(1200, Math.floor(Number(customMonths) || 12))),
          priority: 1,
        },
      ],
    };
  }, [personaId, customName, customTargetRs, customSavedRs, customMonths, customSurplusRs]);

  const primaryGoal = baselineData.goals[0];

  const simGoals = useMemo(
    () =>
      baselineData.goals.map((g) => ({
        ...g,
        target: Math.max(100, Math.round(g.target * (1 + priceShockPct / 100))),
        months: Math.max(1, Math.min(1200, g.months + delayMonths)),
      })),
    [baselineData.goals, priceShockPct, delayMonths],
  );

  const simSurplus = baselineData.surplus + rupeesToPaise(Math.max(0, monthlyDeltaRs)) - (monthlyDeltaRs < 0 ? rupeesToPaise(Math.abs(monthlyDeltaRs)) : 0);

  const simAssumptions = useMemo(
    () => ({
      annualReturn: Math.max(-0.99, Math.min(1, annualReturnPct / 100)),
      annualInflation: Math.max(-0.99, Math.min(1, annualInflationPct / 100)),
    }),
    [annualReturnPct, annualInflationPct],
  );

  const baselinePrimaryMonthly = monthlyNeeded(primaryGoal, BASELINE);
  const simReverse = reversePlanGoal(simGoals[0], simSurplus, simAssumptions);
  const monthlyDiff = simReverse.requiredMonthly - baselinePrimaryMonthly;

  const twoPlans = useMemo(
    () => generateTwoPlans(simGoals, simSurplus, simAssumptions),
    [simGoals, simSurplus, simAssumptions],
  );

  const selectedFx = FX_SAMPLE_RATES.find((r) => r.code === fxCode) ?? FX_SAMPLE_RATES[0];
  const fxInrPaise = Math.round(Math.max(0, Number(fxAmount) || 0) * selectedFx.inrPerUnit * 100);
  const goldCostPaise = Math.round(Math.max(0, Number(goldGrams) || 0) * GOLD_SAMPLE_24K.pricePerGramPaise);

  const statusMeta = REVERSE_STATUS_LABEL[simReverse.status];

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Hypothetical What-If Simulator</span>
          <h1 className="page-title">Stress-test your goals safely</h1>
          <p className="muted">
            Preview market dips, inflation spikes, repo cuts, or salary raises — powered by{" "}
            <code>finance_engine</code> with zero changes saved to your account.
          </p>
        </div>
        <div className="row">
          <Link href="/inbox" className="btn btn-secondary">
            Decision Inbox
          </Link>
          <Link href="/dashboard" className="btn btn-secondary">
            Dashboard
          </Link>
        </div>
      </div>

      {/* Persona + Scenario Selector */}
      <section className="card" style={{ marginBottom: "1.25rem" }}>
        <div className="row-between" style={{ marginBottom: "0.9rem" }}>
          <div>
            <div className="stat-label" style={{ marginBottom: "0.4rem" }}>
              1. Choose persona
            </div>
            <div className="row">
              {(
                [
                  { id: "aarav", label: "Aarav (PMx 2027 · Bike)" },
                  { id: "asha", label: "Asha (Laptop + Trip)" },
                  { id: "custom", label: "Custom Goal" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`btn btn-sm ${personaId === p.id ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setPersonaId(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <span className="badge badge-pending">HYPOTHETICAL · No DB writes</span>
        </div>

        {personaId === "custom" && (
          <div className="grid-4" style={{ marginBottom: "1rem" }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="sim-cname">Goal name</label>
              <input id="sim-cname" className="input" value={customName} onChange={(e) => setCustomName(e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="sim-ctarget">Target today (₹)</label>
              <input id="sim-ctarget" className="input" type="number" min={100} value={customTargetRs} onChange={(e) => setCustomTargetRs(e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="sim-csaved">Saved (₹)</label>
              <input id="sim-csaved" className="input" type="number" min={0} value={customSavedRs} onChange={(e) => setCustomSavedRs(e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="sim-cmonths">Horizon (months)</label>
              <input id="sim-cmonths" className="input" type="number" min={1} max={1200} value={customMonths} onChange={(e) => setCustomMonths(e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="sim-csurplus">Monthly surplus (₹)</label>
              <input id="sim-csurplus" className="input" type="number" min={0} value={customSurplusRs} onChange={(e) => setCustomSurplusRs(e.target.value)} />
            </div>
          </div>
        )}

        <hr className="divider" />
        <div className="stat-label" style={{ marginBottom: "0.45rem" }}>
          2. Pick a shock preset (or fine-tune sliders below)
        </div>
        <div className="row">
          {SCENARIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`btn btn-sm ${presetId === preset.id ? "btn-primary" : "btn-secondary"}`}
              onClick={() => applyPreset(preset.id)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        {activePreset && (
          <p className="muted" style={{ margin: "0.75rem 0 0" }}>
            <strong>{activePreset.summary}</strong> — {activePreset.whyItMatters}
          </p>
        )}
      </section>

      {/* Sliders + Results */}
      <section className="grid-2" style={{ marginBottom: "1.25rem", alignItems: "start" }}>
        <div className="card">
          <h2>Fine-tune assumptions</h2>
          <div className="field">
            <label htmlFor="sl-ret">
              Annual return: <strong>{annualReturnPct.toFixed(1)}%</strong>
            </label>
            <input
              id="sl-ret"
              type="range"
              min={0}
              max={15}
              step={0.5}
              value={annualReturnPct}
              onChange={(e) => setAnnualReturnPct(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="sl-inf">
              Annual goal inflation: <strong>{annualInflationPct.toFixed(1)}%</strong>
            </label>
            <input
              id="sl-inf"
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={annualInflationPct}
              onChange={(e) => setAnnualInflationPct(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="sl-shock">
              Target price shock / extra gap: <strong>{priceShockPct >= 0 ? `+${priceShockPct}` : priceShockPct}%</strong>
            </label>
            <input
              id="sl-shock"
              type="range"
              min={-20}
              max={30}
              step={1}
              value={priceShockPct}
              onChange={(e) => setPriceShockPct(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="sl-topup">
              Monthly surplus change:{" "}
              <strong>{monthlyDeltaRs >= 0 ? `+₹${monthlyDeltaRs}` : `−₹${Math.abs(monthlyDeltaRs)}`}</strong>
            </label>
            <input
              id="sl-topup"
              type="range"
              min={-3000}
              max={10000}
              step={500}
              value={monthlyDeltaRs}
              onChange={(e) => setMonthlyDeltaRs(Number(e.target.value))}
            />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="sl-delay">
              Extend deadline: <strong>+{delayMonths} months</strong>
            </label>
            <input
              id="sl-delay"
              type="range"
              min={0}
              max={12}
              step={1}
              value={delayMonths}
              onChange={(e) => setDelayMonths(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="row-between">
              <h2 style={{ margin: 0 }}>Simulated outcome · {simGoals[0].name}</h2>
              <span className={`badge ${statusMeta.cls}`}>{statusMeta.text}</span>
            </div>

            <div className="grid-2" style={{ marginTop: "1rem" }}>
              <div className="card-subtle">
                <div className="stat-label">Baseline (7% / 5% inf.)</div>
                <div className="stat-value">{formatINR(baselinePrimaryMonthly)}/mo</div>
                <div className="stat-sub">{primaryGoal.months} months</div>
              </div>
              <div className="card-subtle">
                <div className="stat-label">Simulated scenario</div>
                <div
                  className="stat-value"
                  style={{ color: monthlyDiff > 0 ? "var(--danger)" : "var(--accent)" }}
                >
                  {formatINR(simReverse.requiredMonthly)}/mo
                </div>
                <div className="stat-sub">
                  {monthlyDiff === 0
                    ? "Same as baseline"
                    : monthlyDiff > 0
                      ? `+${formatINR(monthlyDiff)}/mo harder`
                      : `${formatINR(Math.abs(monthlyDiff))}/mo easier`}
                </div>
              </div>
            </div>

            <div className="muted" style={{ marginTop: "0.9rem" }}>
              Available surplus: <strong>{formatINR(simReverse.availableSurplus)}/mo</strong> ·
              Monthly gap: <strong>{formatINR(simReverse.monthlyGap)}/mo</strong>
            </div>

            <GoalTimeline
              name={simGoals[0].name}
              months={simGoals[0].months}
              saved={simGoals[0].saved}
              target={simGoals[0].target}
            />
          </div>

          <div className="card">
            <h3 style={{ marginBottom: "0.35rem" }}>Two-Plan comparison (exact engine)</h3>
            <p className="field-hint" style={{ marginTop: 0 }}>
              {twoPlans.comparisonSummary.explanation}
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Goal</th>
                    <th>Required</th>
                    <th>Plan A (Priority)</th>
                    <th>Plan B (Balanced)</th>
                  </tr>
                </thead>
                <tbody>
                  {twoPlans.planA.goals.map((g, idx) => (
                    <tr key={g.id}>
                      <td><strong>{g.name}</strong></td>
                      <td>{formatINR(g.requiredMonthly)}</td>
                      <td>{formatINR(g.allocatedMonthly)}</td>
                      <td>{formatINR(twoPlans.planB.goals[idx].allocatedMonthly)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Gold & Currency quick reference preview */}
      <section className="card">
        <div className="row-between" style={{ marginBottom: "0.65rem" }}>
          <h2 style={{ margin: 0 }}>Gold & Currency quick estimator (sample data)</h2>
          <span className="badge badge-neutral">Illustrative static rates</span>
        </div>
        <div className="grid-2">
          <div className="card-subtle">
            <h3>Gold Goal Estimator (24K)</h3>
            <p className="field-hint" style={{ marginTop: 0 }}>
              Sample price: {formatINR(GOLD_SAMPLE_24K.pricePerGramPaise)} / gram ({GOLD_SAMPLE_24K.referenceDate})
            </p>
            <div className="field" style={{ marginBottom: "0.5rem" }}>
              <label htmlFor="gold-g">Target grams</label>
              <input id="gold-g" className="input" type="number" min={0} step="0.5" value={goldGrams} onChange={(e) => setGoldGrams(e.target.value)} />
            </div>
            <strong>Estimated cost: {formatINR(goldCostPaise)}</strong>
          </div>

          <div className="card-subtle">
            <h3>Currency Impact Estimator</h3>
            <p className="field-hint" style={{ marginTop: 0 }}>
              Estimate overseas goals in INR using sample reference rates.
            </p>
            <div className="grid-2">
              <div className="field" style={{ marginBottom: "0.5rem" }}>
                <label htmlFor="fx-code">Currency</label>
                <select id="fx-code" className="select" value={fxCode} onChange={(e) => setFxCode(e.target.value)}>
                  {FX_SAMPLE_RATES.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.code} — {r.name} (₹{r.inrPerUnit})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field" style={{ marginBottom: "0.5rem" }}>
                <label htmlFor="fx-amt">Amount ({selectedFx.symbol})</label>
                <input id="fx-amt" className="input" type="number" min={0} value={fxAmount} onChange={(e) => setFxAmount(e.target.value)} />
              </div>
            </div>
            <strong>Estimated INR cost: {formatINR(fxInrPaise)}</strong>
          </div>
        </div>
        <p className="field-hint" style={{ marginTop: "0.75rem", marginBottom: 0 }}>
          {SAMPLE_DATA_DISCLAIMER}
        </p>
      </section>

      <p className="disclaimer">
        <strong>Hypothetical Simulation:</strong> All numbers here use exact whole-paise math from{" "}
        <code>finance_engine/engine.ts</code> with nominal annual return ÷ 12 (monthly compounding)
        and effective annual inflation. Nothing here is a forecast, guaranteed return, or
        SEBI-regulated investment advice.
      </p>
    </main>
  );
}
