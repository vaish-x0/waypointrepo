"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { aarav } from "../../../datasets/aarav.ts";
import { asha } from "../../../datasets/asha.ts";
import { FX_SAMPLE_RATES, SAMPLE_DATA_DISCLAIMER } from "../../../datasets/reference_rates.ts";
import {
  analyzeGoalDna,
  buildGoalDigitalTwin,
  compareEmiVsSave,
  compareMultiAsset,
  planMonthlyLife,
  resurrectGoal,
  runCrisisTriage,
  scoutOpportunities,
  simulateAutopilotRules,
  splitSharedGoal,
  substituteGoal,
  visualiseCurrencyImpact,
} from "../../../modules/planner/index.ts";
import { formatINR, rupeesToPaise, STATUS_LABELS } from "../../lib/format.ts";
import { ApprovalNotice, FxBarRow, TraitBar } from "./PlannerWidgets.tsx";

const TABS = [
  { id: "opportunity", label: "40. Opportunity Scout" },
  { id: "monthly", label: "41. Monthly Life" },
  { id: "multi_asset", label: "42. Multi-Asset" },
  { id: "currency", label: "43. Currency Visualiser" },
  { id: "twin", label: "44. Goal Digital Twin" },
  { id: "purchase", label: "45. Purchase Intel" },
  { id: "crisis", label: "46. Crisis Room" },
  { id: "dna", label: "47. Goal DNA" },
  { id: "collab", label: "48. Collaboration" },
  { id: "autopilot", label: "49. Autopilot Sandbox" },
  { id: "resurrect", label: "50. Goal Resurrection" },
  { id: "substitute", label: "51. Goal Substitution" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function PlannerPage() {
  const [personaId, setPersonaId] = useState<"aarav" | "asha">("aarav");
  const [tab, setTab] = useState<TabId>("opportunity");

  const persona = useMemo(() => {
    if (personaId === "aarav") {
      return {
        name: aarav.name,
        incomePaise: aarav.monthlyIncome,
        surplusPaise: aarav.surplus,
        goals: aarav.goals,
        riskComfort: "medium" as const,
      };
    }
    return {
      name: asha.name,
      incomePaise: 45_000_00,
      surplusPaise: asha.surplus,
      goals: asha.goals,
      riskComfort: "medium" as const,
    };
  }, [personaId]);

  const primaryGoal = persona.goals[0];
  const assumptions = { annualReturn: 0.07, annualInflation: 0.05 };

  // 40. Opportunity Scout state
  const [idleCashRs, setIdleCashRs] = useState("40000");
  const [monthlyLeakRs, setMonthlyLeakRs] = useState("1200");

  // 41. Monthly Life Planner state
  const [billsRs, setBillsRs] = useState("15000");
  const [livingRs, setLivingRs] = useState("10000");
  const [bufferRs, setBufferRs] = useState("3000");
  const [festivalsAnnualRs, setFestivalsAnnualRs] = useState("24000");

  // 43. Currency Visualiser state
  const [fxCode, setFxCode] = useState("USD");
  const [fxAmount, setFxAmount] = useState("1500");

  // 45. Purchase Intelligence state
  const [emiRatePct, setEmiRatePct] = useState("15");
  const [emiTenure, setEmiTenure] = useState("18");
  const [emiFeeRs, setEmiFeeRs] = useState("1500");

  // 46. Crisis Room state
  const [emergencyFundRs, setEmergencyFundRs] = useState("60000");
  const [essentialBurnRs, setEssentialBurnRs] = useState("22000");
  const [crisisShockRs, setCrisisShockRs] = useState("20000");
  const [jobDropMonths, setJobDropMonths] = useState("1");
  const [crisisApproved, setCrisisApproved] = useState(false);

  // 48. Collaboration Network state
  const [shareNames, setShareNames] = useState(["You", "Sibling", "Parent"]);
  const [shareWeights, setShareWeights] = useState([50, 30, 20]);

  // 49. Autopilot Sandbox state
  const [stepUpPct, setStepUpPct] = useState("10");
  const [deriskMonths, setDeriskMonths] = useState("6");
  const [autopilotApproved, setAutopilotApproved] = useState(false);

  // Memoized outputs
  const scoutOut = useMemo(
    () =>
      scoutOpportunities({
        goal: primaryGoal,
        currentMonthlyContributionPaise: persona.surplusPaise,
        idleSavingsCashPaise: rupeesToPaise(idleCashRs),
        monthlyLeakPaise: rupeesToPaise(monthlyLeakRs),
        availableSurplusPaise: persona.surplusPaise,
      }),
    [primaryGoal, persona.surplusPaise, idleCashRs, monthlyLeakRs],
  );

  const monthlyLifeOut = useMemo(
    () =>
      planMonthlyLife({
        monthlyIncomePaise: persona.incomePaise,
        fixedBillsPaise: rupeesToPaise(billsRs),
        livingExpensesPaise: rupeesToPaise(livingRs),
        emergencyBufferPaise: rupeesToPaise(bufferRs),
        lifeEvents: [{ id: "festivals", name: "Festivals / Travel / Annual", annualCostPaise: rupeesToPaise(festivalsAnnualRs) }],
        goals: persona.goals,
        assumptions,
      }),
    [persona, billsRs, livingRs, bufferRs, festivalsAnnualRs],
  );

  const multiAssetRows = useMemo(
    () => compareMultiAsset(primaryGoal, persona.surplusPaise, 0.05),
    [primaryGoal, persona.surplusPaise],
  );

  const selectedFx = FX_SAMPLE_RATES.find((x) => x.code === fxCode) ?? FX_SAMPLE_RATES[0];
  const fxPoints = useMemo(
    () =>
      visualiseCurrencyImpact({
        foreignAmount: Math.max(1, Number(fxAmount) || 100),
        baseInrPerUnit: selectedFx.inrPerUnit,
        savedPaise: primaryGoal.saved,
        months: primaryGoal.months,
        assumptions,
      }),
    [fxAmount, selectedFx.inrPerUnit, primaryGoal.saved, primaryGoal.months],
  );

  const twinOut = useMemo(
    () =>
      buildGoalDigitalTwin({
        goal: primaryGoal,
        monthlyContributionPaise: persona.surplusPaise,
        assumptions,
      }),
    [primaryGoal, persona.surplusPaise],
  );

  const purchaseOut = useMemo(
    () =>
      compareEmiVsSave({
        itemPricePaise: primaryGoal.target,
        downPaymentPaise: Math.min(primaryGoal.saved, primaryGoal.target),
        emiAnnualInterest: Math.max(0, Number(emiRatePct) || 0) / 100,
        tenureMonths: Math.max(1, Number(emiTenure) || 12),
        processingFeePaise: rupeesToPaise(emiFeeRs),
        saveAnnualReturn: 0.07,
      }),
    [primaryGoal.target, primaryGoal.saved, emiRatePct, emiTenure, emiFeeRs],
  );

  const crisisOut = useMemo(
    () =>
      runCrisisTriage({
        emergencyFundPaise: rupeesToPaise(emergencyFundRs),
        monthlyEssentialBurnPaise: rupeesToPaise(essentialBurnRs),
        crisisShockCostPaise: rupeesToPaise(crisisShockRs),
        incomeDropMonths: Math.max(0, Math.floor(Number(jobDropMonths) || 0)),
        monthlySurplusPaise: persona.surplusPaise,
        goals: persona.goals,
        assumptions,
      }),
    [emergencyFundRs, essentialBurnRs, crisisShockRs, jobDropMonths, persona.surplusPaise, persona.goals],
  );

  const dnaOut = useMemo(
    () =>
      analyzeGoalDna({
        months: primaryGoal.months,
        savedPaise: primaryGoal.saved,
        targetPaise: primaryGoal.target,
        annualInflation: 0.05,
        riskComfort: persona.riskComfort,
      }),
    [primaryGoal, persona.riskComfort],
  );

  const collabOut = useMemo(
    () =>
      splitSharedGoal({
        goalName: primaryGoal.name,
        totalTargetPaise: primaryGoal.target,
        savedPaise: primaryGoal.saved,
        months: primaryGoal.months,
        assumptions,
        contributors: shareNames.map((name, i) => ({
          id: `c-${i}`,
          name: name.trim() || `Member ${i + 1}`,
          weightPct: Math.max(0, shareWeights[i] ?? 0),
        })),
      }),
    [primaryGoal, shareNames, shareWeights],
  );

  const autopilotOut = useMemo(
    () =>
      simulateAutopilotRules({
        goal: primaryGoal,
        initialMonthlyPaise: persona.surplusPaise,
        annualStepUpPct: Math.max(0, Number(stepUpPct) || 0),
        deriskLastMonths: Math.max(0, Number(deriskMonths) || 0),
        assumptions,
      }),
    [primaryGoal, persona.surplusPaise, stepUpPct, deriskMonths],
  );

  const resurrectOut = useMemo(
    () =>
      resurrectGoal({
        goal: primaryGoal,
        availableSurplusPaise: persona.surplusPaise,
        assumptions,
      }),
    [primaryGoal, persona.surplusPaise],
  );

  const substituteOut = useMemo(
    () =>
      substituteGoal({
        goal: primaryGoal,
        availableSurplusPaise: persona.surplusPaise,
        assumptions,
      }),
    [primaryGoal, persona.surplusPaise],
  );

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Member D · Goal Intelligence &amp; Life Planning</span>
          <h1 className="page-title">Life Planning Workbench</h1>
          <p className="muted">
            12 interactive goal-intelligence tools — login-free, zero database writes, and exact
            whole-paise math powered by <code>finance_engine</code>.
          </p>
        </div>
        <div className="row">
          <button
            type="button"
            className={`btn btn-sm ${personaId === "aarav" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => {
              setPersonaId("aarav");
              setCrisisApproved(false);
              setAutopilotApproved(false);
            }}
          >
            Aarav (23 · Indore · Bike)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${personaId === "asha" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => {
              setPersonaId("asha");
              setCrisisApproved(false);
              setAutopilotApproved(false);
            }}
          >
            Asha (Laptop + Goa Trip)
          </button>
          <Link href="/simulator" className="btn btn-secondary btn-sm">
            What-If Simulator
          </Link>
        </div>
      </div>

      {/* 12-tab switcher */}
      <div className="card" style={{ marginBottom: "1.25rem", padding: "0.9rem" }}>
        <div className="row">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`btn btn-sm ${tab === t.id ? "btn-primary" : "btn-secondary"}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 40. Opportunity Scout */}
      {tab === "opportunity" && (
        <section className="card">
          <h2>40. Opportunity Scout</h2>
          <p className="muted">Spot idle cash yield upgrades and subscription leaks that accelerate {primaryGoal.name}.</p>
          <div className="grid-2" style={{ marginTop: "0.75rem" }}>
            <div className="field">
              <label htmlFor="opp-idle">Idle goal cash in 3% savings account (₹)</label>
              <input id="opp-idle" className="input" type="number" min={0} value={idleCashRs} onChange={(e) => setIdleCashRs(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="opp-leak">Monthly subscription / impulse leak to trim (₹)</label>
              <input id="opp-leak" className="input" type="number" min={0} value={monthlyLeakRs} onChange={(e) => setMonthlyLeakRs(e.target.value)} />
            </div>
          </div>
          <div className="grid-2" style={{ marginBottom: "1rem" }}>
            <div className="card-subtle">
              <div className="stat-label">Total Horizon Gain</div>
              <div className="stat-value" style={{ color: "var(--success)" }}>{formatINR(scoutOut.totalHorizonGainPaise)}</div>
            </div>
            <div className="card-subtle">
              <div className="stat-label">Estimated Time Saved</div>
              <div className="stat-value">{scoutOut.monthsSavedEstimate} month(s)</div>
            </div>
          </div>
          <div className="stack">
            {scoutOut.opportunities.map((op) => (
              <div key={op.id} className="card-subtle row-between">
                <div>
                  <strong>{op.title}</strong>
                  <div className="field-hint">{op.summary}</div>
                </div>
                <span className="badge badge-approved">+{formatINR(op.horizonGainPaise)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 41. Monthly Life Planner */}
      {tab === "monthly" && (
        <section className="card">
          <h2>41. Monthly Life Planner (Salary-Day Allocator)</h2>
          <p className="muted">Connect {persona.name}&apos;s salary ({formatINR(persona.incomePaise)}/mo) to fixed bills, annual festivals, buffer, and goals.</p>
          <div className="grid-4" style={{ marginTop: "0.75rem" }}>
            <div className="field">
              <label htmlFor="ml-bills">Rent &amp; fixed bills (₹)</label>
              <input id="ml-bills" className="input" type="number" min={0} value={billsRs} onChange={(e) => setBillsRs(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="ml-living">Living expenses (₹)</label>
              <input id="ml-living" className="input" type="number" min={0} value={livingRs} onChange={(e) => setLivingRs(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="ml-buf">Emergency buffer/mo (₹)</label>
              <input id="ml-buf" className="input" type="number" min={0} value={bufferRs} onChange={(e) => setBufferRs(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="ml-fest">Festivals &amp; annual events/yr (₹)</label>
              <input id="ml-fest" className="input" type="number" min={0} value={festivalsAnnualRs} onChange={(e) => setFestivalsAnnualRs(e.target.value)} />
            </div>
          </div>
          <div className="grid-2" style={{ marginBottom: "1rem" }}>
            <div className="card-subtle">
              <div className="stat-label">Smoothed Event Reserve</div>
              <div className="stat-value">{formatINR(monthlyLifeOut.monthlyEventsReservePaise)}/mo</div>
            </div>
            <div className="card-subtle">
              <div className="stat-label">True Surplus Left for Goals</div>
              <div className="stat-value" style={{ color: monthlyLifeOut.goalSurplusPaise >= 0 ? "var(--success)" : "var(--danger)" }}>
                {formatINR(monthlyLifeOut.goalSurplusPaise)}/mo
              </div>
            </div>
          </div>
          <div className="stack">
            {monthlyLifeOut.allocations.map((g) => (
              <div key={g.id} className="card-subtle row-between">
                <span><strong>{g.name}</strong> ({g.months}m)</span>
                <div className="row">
                  <strong>{formatINR(g.monthly)}/mo</strong>
                  <span className={`badge badge-${g.status}`}>{STATUS_LABELS[g.status]}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 42. Multi-Asset Comparison */}
      {tab === "multi_asset" && (
        <section className="card">
          <h2>42. Multi-Asset Comparison · {primaryGoal.name}</h2>
          <p className="muted">Compare Savings (3%), Debt (7%), Gold (8% illus.), and Equity (12% illus.) at 5% annual inflation.</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Asset Class</th>
                  <th>Req. Monthly</th>
                  <th>Projected @ {formatINR(persona.surplusPaise)}/mo</th>
                  <th>After Downside Shock</th>
                  <th>Guidance</th>
                </tr>
              </thead>
              <tbody>
                {multiAssetRows.map((row) => (
                  <tr key={row.id}>
                    <td><strong>{row.label}</strong></td>
                    <td>{formatINR(row.requiredMonthlyPaise)}/mo</td>
                    <td>{formatINR(row.projectedAtCurrentPaise)}</td>
                    <td>{formatINR(row.downsideShockValuePaise)}</td>
                    <td className="muted">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 43. Currency Visualiser */}
      {tab === "currency" && (
        <section className="card">
          <h2>43. Currency Visualiser (FX Goal Impact)</h2>
          <p className="muted">See how INR appreciation or depreciation shifts an overseas goal&apos;s INR target and monthly need.</p>
          <div className="grid-2" style={{ marginTop: "0.75rem" }}>
            <div className="field">
              <label htmlFor="cv-code">Foreign Currency</label>
              <select id="cv-code" className="select" value={fxCode} onChange={(e) => setFxCode(e.target.value)}>
                {FX_SAMPLE_RATES.map((r) => (
                  <option key={r.code} value={r.code}>{r.code} — {r.name} (₹{r.inrPerUnit})</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="cv-amt">Overseas Goal Amount ({selectedFx.symbol})</label>
              <input id="cv-amt" className="input" type="number" min={1} value={fxAmount} onChange={(e) => setFxAmount(e.target.value)} />
            </div>
          </div>
          {fxPoints.map((pt) => (
            <FxBarRow
              key={pt.shockPct}
              label={pt.label}
              rate={pt.effectiveRate}
              targetPaise={pt.inrTargetPaise}
              monthlyPaise={pt.requiredMonthlyPaise}
              deltaPaise={pt.deltaMonthlyPaise}
              maxTargetPaise={fxPoints[fxPoints.length - 1].inrTargetPaise}
            />
          ))}
          <p className="field-hint">{SAMPLE_DATA_DISCLAIMER}</p>
        </section>
      )}

      {/* 44. Goal Digital Twin */}
      {tab === "twin" && (
        <section className="card">
          <div className="row-between">
            <div>
              <h2>44. Goal Digital Twin · {twinOut.goalName}</h2>
              <p className="muted">Live mirror of inflated target ({formatINR(twinOut.inflatedTargetPaise)}), glide-path mix, and milestones.</p>
            </div>
            <span className={`badge ${twinOut.healthStatus === "on_track" ? "badge-approved" : twinOut.healthStatus === "watch" ? "badge-pending" : "badge-rejected"}`}>
              {twinOut.healthStatus.replace("_", " ")}
            </span>
          </div>
          <div className="grid-3" style={{ margin: "0.75rem 0 1rem" }}>
            <div className="card-subtle">
              <div className="stat-label">Current Progress</div>
              <div className="stat-value">{twinOut.progressPct}%</div>
            </div>
            <div className="card-subtle">
              <div className="stat-label">Start Debt / Savings Mix</div>
              <div className="stat-value">{twinOut.recommendedMix.savingsOrDebtPct}%</div>
            </div>
            <div className="card-subtle">
              <div className="stat-label">Start Equity Cap</div>
              <div className="stat-value">{twinOut.recommendedMix.equityPct}%</div>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Projected Balance</th>
                  <th>Target Pace</th>
                  <th>Glide Path (Debt / Equity)</th>
                </tr>
              </thead>
              <tbody>
                {twinOut.milestones.map((m) => (
                  <tr key={m.month}>
                    <td><strong>Month {m.month}</strong></td>
                    <td>{formatINR(m.projectedBalancePaise)}</td>
                    <td>{formatINR(m.targetLinePaise)}</td>
                    <td>{m.debtPct}% Debt / {m.equityPct}% Equity</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 45. Purchase Intelligence */}
      {tab === "purchase" && (
        <section className="card">
          <h2>45. Purchase Intelligence (EMI vs Save-First)</h2>
          <p className="muted">Compare buying {primaryGoal.name} ({formatINR(primaryGoal.target)}) on EMI vs saving upfront.</p>
          <div className="grid-3" style={{ marginTop: "0.75rem" }}>
            <div className="field">
              <label htmlFor="pi-rate">EMI Interest (% p.a.)</label>
              <input id="pi-rate" className="input" type="number" min={0} step="0.5" value={emiRatePct} onChange={(e) => setEmiRatePct(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="pi-ten">Tenure (months)</label>
              <input id="pi-ten" className="input" type="number" min={1} max={120} value={emiTenure} onChange={(e) => setEmiTenure(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="pi-fee">Processing Fee (₹)</label>
              <input id="pi-fee" className="input" type="number" min={0} value={emiFeeRs} onChange={(e) => setEmiFeeRs(e.target.value)} />
            </div>
          </div>
          <div className="grid-3">
            <div className="card-subtle">
              <div className="stat-label">Buy Now EMI</div>
              <div className="stat-value">{formatINR(purchaseOut.emiMonthlyPaise)}/mo</div>
              <div className="stat-sub">Interest + fees: {formatINR(purchaseOut.totalInterestAndFeesPaise)}</div>
            </div>
            <div className="card-subtle">
              <div className="stat-label">Save First (7% Debt)</div>
              <div className="stat-value">{formatINR(purchaseOut.saveFirstMonthlyPaise)}/mo</div>
              <div className="stat-sub">Zero loan burden</div>
            </div>
            <div className="card-subtle">
              <div className="stat-label">Net Savings by Waiting</div>
              <div className="stat-value" style={{ color: "var(--success)" }}>{formatINR(purchaseOut.netSavingsBySavingFirstPaise)}</div>
            </div>
          </div>
          <p className="muted" style={{ marginTop: "0.9rem" }}><strong>Verdict:</strong> {purchaseOut.verdict}</p>
        </section>
      )}

      {/* 46. Financial Crisis Room */}
      {tab === "crisis" && (
        <section className="card">
          <h2>46. Financial Crisis Room (Emergency Triage)</h2>
          <p className="muted">Protect your emergency fund first and preview which goals to pause temporarily.</p>
          <div className="grid-4" style={{ marginTop: "0.75rem" }}>
            <div className="field">
              <label htmlFor="cr-ef">Emergency Fund (₹)</label>
              <input id="cr-ef" className="input" type="number" min={0} value={emergencyFundRs} onChange={(e) => setEmergencyFundRs(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="cr-burn">Essential Burn/mo (₹)</label>
              <input id="cr-burn" className="input" type="number" min={0} value={essentialBurnRs} onChange={(e) => setEssentialBurnRs(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="cr-shock">Unexpected Bill (₹)</label>
              <input id="cr-shock" className="input" type="number" min={0} value={crisisShockRs} onChange={(e) => setCrisisShockRs(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="cr-drop">Income Drop (months)</label>
              <input id="cr-drop" className="input" type="number" min={0} max={12} value={jobDropMonths} onChange={(e) => setJobDropMonths(e.target.value)} />
            </div>
          </div>
          <div className="grid-2" style={{ marginBottom: "0.9rem" }}>
            <div className="card-subtle">
              <div className="stat-label">Remaining Emergency Runway</div>
              <div className="stat-value" style={{ color: crisisOut.emergencyBufferProtected ? "var(--success)" : "var(--danger)" }}>
                {crisisOut.runwayMonths} months ({formatINR(crisisOut.emergencyFundAfterShockPaise)})
              </div>
            </div>
            <div className="card-subtle">
              <div className="stat-label">Triage Summary</div>
              <p className="muted" style={{ margin: 0 }}>{crisisOut.summary}</p>
            </div>
          </div>
          <div className="grid-2">
            <div className="card-subtle">
              <strong>Keep Active ({crisisOut.keepActiveGoals.length})</strong>
              {crisisOut.keepActiveGoals.map((g) => (
                <div key={g.id} className="muted">• {g.name} ({formatINR(g.requiredMonthlyPaise)}/mo)</div>
              ))}
            </div>
            <div className="card-subtle">
              <strong>Propose Pausing ({crisisOut.suggestedPauseGoals.length})</strong>
              {crisisOut.suggestedPauseGoals.length === 0 ? (
                <div className="muted">None — surplus covers active goals.</div>
              ) : (
                crisisOut.suggestedPauseGoals.map((g) => (
                  <div key={g.id} className="muted">• {g.name} ({formatINR(g.requiredMonthlyPaise)}/mo)</div>
                ))
              )}
            </div>
          </div>
          <ApprovalNotice prompt={crisisOut.approvalPrompt} approved={crisisApproved} onApprove={() => setCrisisApproved(true)} />
        </section>
      )}

      {/* 47. Goal DNA */}
      {tab === "dna" && (
        <section className="card">
          <div className="row-between" style={{ marginBottom: "0.75rem" }}>
            <div>
              <h2>47. Goal DNA · {primaryGoal.name}</h2>
              <p className="muted" style={{ margin: 0 }}>{dnaOut.guidanceNote}</p>
            </div>
            <span className="badge badge-primary">{dnaOut.archetype}</span>
          </div>
          <TraitBar label="Horizon Rigidity" score={dnaOut.traits.horizonRigidity} hint="Higher score = fixed purchase date; avoid late equity exposure." />
          <TraitBar label="Inflation Sensitivity" score={dnaOut.traits.inflationSensitivity} hint="Measures how quickly rising sticker prices expand the target." />
          <TraitBar label="Liquidity Need" score={dnaOut.traits.liquidityNeed} hint="Near-term goals need instant redemption without exit-load traps." />
          <TraitBar label="Risk Capacity" score={dnaOut.traits.riskCapacity} hint="Combines horizon length, funded progress, and risk comfort." />
        </section>
      )}

      {/* 48. Goal Collaboration Network */}
      {tab === "collab" && (
        <section className="card">
          <h2>48. Goal Collaboration Network · {collabOut.goalName}</h2>
          <p className="muted">{collabOut.privacyNote}</p>
          <div className="grid-3" style={{ marginTop: "0.75rem" }}>
            {shareNames.map((name, i) => (
              <div key={i} className="card-subtle">
                <div className="field">
                  <label htmlFor={`cn-${i}`}>Contributor {i + 1}</label>
                  <input
                    id={`cn-${i}`}
                    className="input"
                    value={name}
                    onChange={(e) => setShareNames((prev) => prev.map((x, idx) => (idx === i ? e.target.value : x)))}
                  />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label htmlFor={`cw-${i}`}>Split Weight (%)</label>
                  <input
                    id={`cw-${i}`}
                    className="input"
                    type="number"
                    min={0}
                    value={shareWeights[i]}
                    onChange={(e) => setShareWeights((prev) => prev.map((x, idx) => (idx === i ? Number(e.target.value) : x)))}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="stack" style={{ marginTop: "1rem" }}>
            {collabOut.contributors.map((c) => (
              <div key={c.id} className="card-subtle row-between">
                <span><strong>{c.name}</strong> ({c.sharePct}% share · {formatINR(c.shareTargetPaise)} remaining)</span>
                <strong>{formatINR(c.monthlyNeededPaise)}/mo</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 49. Autopilot Sandbox */}
      {tab === "autopilot" && (
        <section className="card">
          <h2>49. Autopilot Sandbox (Dry-Run Rules)</h2>
          <p className="muted">Test automatic annual SIP step-ups and final-month de-risking safely before approving.</p>
          <div className="grid-2" style={{ marginTop: "0.75rem" }}>
            <div className="field">
              <label htmlFor="ap-step">Annual SIP Step-Up (%)</label>
              <input id="ap-step" className="input" type="number" min={0} max={50} value={stepUpPct} onChange={(e) => setStepUpPct(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="ap-derisk">De-Risk to 100% Debt in Final (months)</label>
              <input id="ap-derisk" className="input" type="number" min={0} max={24} value={deriskMonths} onChange={(e) => setDeriskMonths(e.target.value)} />
            </div>
          </div>
          <div className="grid-3" style={{ marginBottom: "1rem" }}>
            <div className="card-subtle">
              <div className="stat-label">Simulated Final Balance</div>
              <div className="stat-value" style={{ color: "var(--success)" }}>{formatINR(autopilotOut.finalBalancePaise)}</div>
            </div>
            <div className="card-subtle">
              <div className="stat-label">Inflated Target</div>
              <div className="stat-value">{formatINR(autopilotOut.inflatedTargetPaise)}</div>
            </div>
            <div className="card-subtle">
              <div className="stat-label">Remaining Shortfall</div>
              <div className="stat-value" style={{ color: autopilotOut.shortfallPaise === 0 ? "var(--success)" : "var(--danger)" }}>
                {formatINR(autopilotOut.shortfallPaise)}
              </div>
            </div>
          </div>
          <div className="card-subtle">
            <strong>Rules Triggered in Sandbox:</strong>
            {autopilotOut.rulesTriggered.length === 0 ? (
              <div className="muted">No automated rules triggered with current inputs.</div>
            ) : (
              autopilotOut.rulesTriggered.map((rule, i) => <div key={i} className="muted">• {rule}</div>)
            )}
          </div>
          <ApprovalNotice prompt={autopilotOut.approvalPrompt} approved={autopilotApproved} onApprove={() => setAutopilotApproved(true)} />
        </section>
      )}

      {/* 50. Goal Resurrection */}
      {tab === "resurrect" && (
        <section className="card">
          <h2>50. Goal Resurrection · {primaryGoal.name}</h2>
          <p className="muted">3 guilt-free recovery paths when a goal falls behind schedule.</p>
          <div className="stack">
            {resurrectOut.options.map((opt) => (
              <div key={opt.id} className="card-subtle">
                <div className="row-between">
                  <strong>{opt.label}</strong>
                  <span className="badge badge-primary">{formatINR(opt.monthlyPaise)}/mo · {opt.months}m</span>
                </div>
                <p className="muted" style={{ margin: "0.35rem 0 0" }}>{opt.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 51. Goal Substitution */}
      {tab === "substitute" && (
        <section className="card">
          <h2>51. Goal Substitution · {primaryGoal.name}</h2>
          <p className="muted">Compare swapping or downsizing your target to stay debt-free and on time.</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Alternative Option</th>
                  <th>Target (Today)</th>
                  <th>Required / Mo</th>
                  <th>Monthly Freed</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {substituteOut.map((row) => (
                  <tr key={row.id}>
                    <td><strong>{row.label}</strong></td>
                    <td>{formatINR(row.targetPaise)}</td>
                    <td>{formatINR(row.requiredMonthlyPaise)}/mo</td>
                    <td style={{ color: "var(--success)", fontWeight: 700 }}>{formatINR(row.monthlyFreedPaise)}/mo</td>
                    <td className="muted">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <p className="disclaimer">
        <strong>Educational &amp; Hypothetical Planning Hub:</strong> All calculations run in whole
        paise via <code>finance_engine/engine.ts</code> with zero login and zero database writes.
        Autopilot &amp; Crisis proposals require explicit user approval. Not investment advice or
        guaranteed returns.
      </p>
    </main>
  );
}
