"use client";

import { useId, useMemo, useState } from "react";
import {
  BITCOIN_EDUCATION, FX_SAMPLE_RATES, GOLD_SAMPLE_24K, ILLUSTRATIVE_HISTORY, SAMPLE_DATA_DISCLAIMER,
  analyzeBitcoin, checkScamRedFlags, convertIllustrativeCurrency, currencyGoalImpact, estimateGoldGoal,
  monitorCryptoExposure, monitorCurrencyExposure, planInternationalPurchase, simulateCryptoStress,
  simulateCurrencyGoal, trackGoldGoal,
} from "../../../modules/markets/index.ts";
import { formatINR, rupeesToPaise } from "../../lib/format.ts";

const TABS = [
  { id: "gold", label: "Gold" },
  { id: "crypto", label: "Crypto Safety & Sim" },
  { id: "currency", label: "Currency & Global Goals" },
] as const;
type Tab = (typeof TABS)[number]["id"];
const asNumber = (value: string, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const minorUnits = (value: string) => Math.max(0, Math.round(asNumber(value) * 100));
const pctLabel = (bps: number) => `${(bps / 100).toFixed(1)}%`;

function Field({ label, value, onChange, min = 0, max, step = "1", suffix }: {
  label: string; value: string; onChange: (value: string) => void; min?: number; max?: number; step?: string; suffix?: string;
}) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label><div className="row">
    <input id={id} className="input" type="number" min={min} max={max} step={step} value={value} onChange={(event) => onChange(event.target.value)} />
    {suffix && <span className="muted">{suffix}</span>}
  </div></div>;
}

function Output({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return <div className="card-subtle"><div className="stat-label">{label}</div><div className="stat-value">{value}</div>{hint && <div className="stat-sub">{hint}</div>}</div>;
}

export default function MarketsPage() {
  const [tab, setTab] = useState<Tab>("gold");
  const [goldTarget, setGoldTarget] = useState("20");
  const [goldSaved, setGoldSaved] = useState("5");
  const [goldMonths, setGoldMonths] = useState("24");
  const [goldInflation, setGoldInflation] = useState("5");
  const [making, setMaking] = useState("8");
  const [goldMonthly, setGoldMonthly] = useState("5000");
  const [risk, setRisk] = useState<"low" | "medium" | "high">("medium");
  const [cryptoGoal, setCryptoGoal] = useState("100000");
  const [cryptoMonths, setCryptoMonths] = useState("18");
  const [cryptoShock, setCryptoShock] = useState("-40");
  const [cryptoValue, setCryptoValue] = useState("12000");
  const [portfolioValue, setPortfolioValue] = useState("200000");
  const [currency, setCurrency] = useState("USD");
  const [foreignAmount, setForeignAmount] = useState("1500");
  const [fxShift, setFxShift] = useState("10");
  const [purchaseMonths, setPurchaseMonths] = useState("18");
  const [buffer, setBuffer] = useState("10");
  const [goalSaved, setGoalSaved] = useState("50000");
  const [foreignGoalValue, setForeignGoalValue] = useState("400000");
  const [allGoalValue, setAllGoalValue] = useState("1000000");
  const [scam, setScam] = useState({ guaranteedReturns: false, pressureOrPump: false, suspiciousLink: false, asksForSeedPhrase: false, impersonation: false });

  const gold = useMemo(() => estimateGoldGoal({
    targetMilliGrams: Math.max(1, Math.round(asNumber(goldTarget) * 1000)),
    savedMilliGrams: Math.max(0, Math.round(asNumber(goldSaved) * 1000)), months: Math.max(1, Math.min(1200, Math.floor(asNumber(goldMonths, 24)))),
    annualInflation: Math.max(-0.5, Math.min(1, asNumber(goldInflation) / 100)),
    makingChargeBps: Math.max(0, Math.min(100_000, Math.round(asNumber(making) * 100))),
    monthlyContributionPaise: rupeesToPaise(goldMonthly),
  }), [goldTarget, goldSaved, goldMonths, goldInflation, making, goldMonthly]);
  const goldTracker = useMemo(() => trackGoldGoal(Math.max(1, Math.round(asNumber(goldTarget) * 1000)), Math.max(0, Math.round(asNumber(goldSaved) * 1000))), [goldTarget, goldSaved]);
  const bitcoin = useMemo(() => analyzeBitcoin(risk, Math.max(1, Math.floor(asNumber(cryptoMonths, 18)))), [risk, cryptoMonths]);
  const cryptoStress = useMemo(() => simulateCryptoStress(rupeesToPaise(cryptoGoal), Math.max(-95, Math.min(500, Math.round(asNumber(cryptoShock)))), Math.max(1, Math.floor(asNumber(cryptoMonths, 18)))), [cryptoGoal, cryptoShock, cryptoMonths]);
  const cryptoExposure = useMemo(() => monitorCryptoExposure(rupeesToPaise(cryptoValue), Math.max(100, rupeesToPaise(portfolioValue)), bitcoin.suggestedExposureCapBps), [cryptoValue, portfolioValue, bitcoin.suggestedExposureCapBps]);
  const currencyResult = useMemo(() => convertIllustrativeCurrency(minorUnits(foreignAmount), currency), [foreignAmount, currency]);
  const fxSimulation = useMemo(() => simulateCurrencyGoal(minorUnits(foreignAmount), currency, Math.round(asNumber(fxShift) * 100)), [foreignAmount, currency, fxShift]);
  const purchase = useMemo(() => planInternationalPurchase({ amountMinorUnits: minorUnits(foreignAmount), code: currency,
    months: Math.max(1, Math.floor(asNumber(purchaseMonths, 18))), bufferBps: Math.max(0, Math.round(asNumber(buffer) * 100)),
    savedPaise: rupeesToPaise(goalSaved), rateShiftBps: Math.round(asNumber(fxShift) * 100) }), [foreignAmount, currency, purchaseMonths, buffer, goalSaved, fxShift]);
  const exposure = useMemo(() => monitorCurrencyExposure(rupeesToPaise(foreignGoalValue), Math.max(100, rupeesToPaise(allGoalValue))), [foreignGoalValue, allGoalValue]);
  const impact = useMemo(() => currencyGoalImpact(minorUnits(foreignAmount), currency, Math.max(1, Math.floor(asNumber(purchaseMonths, 18))), 0, Math.round(asNumber(fxShift) * 100)), [foreignAmount, currency, purchaseMonths, fxShift]);
  const scamResult = useMemo(() => checkScamRedFlags(scam), [scam]);
  const currencyRow = FX_SAMPLE_RATES.find((row) => row.code === currency) ?? FX_SAMPLE_RATES[0];

  return <main className="container">
    <header className="page-header"><div><span className="eyebrow">Waypoint · Market literacy</span><h1 className="page-title">Gold, crypto &amp; currency intelligence</h1>
      <p className="lead">Explore goal costs and risk scenarios with transparent, educational sample data. No account or saved data needed.</p></div>
      <span className="badge badge-neutral">No login · Runs in your browser</span></header>

    <div className="steps" role="tablist" aria-label="Market tools">
      {TABS.map((item) => <button key={item.id} type="button" role="tab" aria-selected={tab === item.id}
        className={`step-pill${tab === item.id ? " active" : ""}`} onClick={() => setTab(item.id)}>{item.label}</button>)}
    </div>

    {tab === "gold" && <section className="stack" aria-label="Gold planning tools">
      <article className="card"><h2>14. Gold Planner</h2><p className="muted">Estimate a weight goal in grams and rupees, with inflation and making-charge sensitivity.</p>
        <p className="field-hint">Illustrative 24K reference: {formatINR(GOLD_SAMPLE_24K.pricePerGramPaise)} per gram · {GOLD_SAMPLE_24K.referenceDate}</p>
        <div className="grid-3"><Field label="Target weight" value={goldTarget} onChange={setGoldTarget} step="0.1" suffix="grams" />
          <Field label="Already accumulated" value={goldSaved} onChange={setGoldSaved} step="0.1" suffix="grams" />
          <Field label="Time to goal" value={goldMonths} onChange={setGoldMonths} min={1} max={1200} suffix="months" />
          <Field label="Annual price sensitivity" value={goldInflation} onChange={setGoldInflation} min={-50} max={100} step="0.1" suffix="%" />
          <Field label="Making charges" value={making} onChange={setMaking} max={1000} step="0.1" suffix="%" />
          <Field label="Monthly saving" value={goldMonthly} onChange={setGoldMonthly} suffix="INR" /></div>
        <div className="grid-3"><Output label="Illustrative target cost" value={formatINR(gold.estimatedCostPaise)} />
          <Output label="Approx. monthly amount" value={`${formatINR(gold.monthlyNeededPaise)}/mo`} />
          <Output label="Current weight progress" value={pctLabel(goldTracker.progressBps)} hint={`${(goldTracker.remainingMilliGrams / 1000).toFixed(1)} g remaining`} /></div>
      </article>
      <article className="card"><h2>15. Gold Goal Tracker</h2><p className="muted">Track weight first; the INR equivalent is an estimate using the illustrative 24K sample rate.</p>
        <div className="grid-3"><Output label="Accumulated weight" value={`${(goldTracker.accumulatedMilliGrams / 1000).toFixed(1)} g`} />
          <Output label="Target weight" value={`${(goldTracker.targetMilliGrams / 1000).toFixed(1)} g`} />
          <Output label="Illustrative accumulated value" value={formatINR(goldTracker.accumulatedValuePaise)} /></div>
        <div className="line" aria-label={`${pctLabel(goldTracker.progressBps)} complete`}><span className="line-fill" style={{ "--c": "var(--signal)", width: `${goldTracker.progressBps / 100}%` } as React.CSSProperties} /><span className="stop done" /><span className="stop" /><span className="stop" /></div>
      </article>
    </section>}

    {tab === "crypto" && <section className="stack" aria-label="Crypto education and safety tools">
      <article className="card"><h2>16. Bitcoin Analysis · Educational risk view</h2><p className="muted">Bitcoin prices can move sharply in either direction. This is a risk explainer, not a buy or sell recommendation.</p>
        <div className="grid-2"><div className="field"><label htmlFor="risk-profile">Risk comfort for this learning example</label><select id="risk-profile" className="select" value={risk} onChange={(event) => setRisk(event.target.value as typeof risk)}>
          <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
          <Output label="Illustrative volatility band" value={`±${Math.round(bitcoin.illustrativeVolatilityBand * 100)}%`} hint={bitcoin.horizonWarning} /></div>
        <div className="table-wrap"><table><thead><tr><th>Illustrative drawdown</th><th>Value left from ₹100</th><th>Recovery needed to return</th></tr></thead><tbody>
          {bitcoin.drawdowns.map((row) => <tr key={row.dropPercent}><td>−{row.dropPercent}%</td><td>₹{row.remainingPercent}</td><td>{Math.round(row.dropPercent / row.remainingPercent * 100)}%</td></tr>)}</tbody></table></div>
        <p className="field-hint">Risk profile guide cap for the exposure monitor: {pctLabel(bitcoin.suggestedExposureCapBps)}. {BITCOIN_EDUCATION.note}</p>
      </article>
      <article className="card"><h2>17. Crypto Simulator · Goal stress test</h2><p className="muted">Compare a hypothetical rally or drawdown against a short or medium-term goal value.</p>
        <div className="grid-3"><Field label="Goal value at risk" value={cryptoGoal} onChange={setCryptoGoal} suffix="INR" /><Field label="Price shock" value={cryptoShock} onChange={setCryptoShock} min={-95} max={500} suffix="%" /><Field label="Goal horizon" value={cryptoMonths} onChange={setCryptoMonths} min={1} max={1200} suffix="months" /></div>
        <div className="grid-3"><Output label="Stressed value" value={formatINR(cryptoStress.stressedValuePaise)} /><Output label="Shortfall in this scenario" value={formatINR(cryptoStress.shortfallPaise)} /><Output label="Read-through" value={cryptoStress.warning} /></div>
      </article>
      <article className="card"><h2>18. Crypto Explainer</h2><p className="muted">Plain-language guide for first-time learners.</p><div className="grid-3">
        <div className="card-subtle"><strong>Volatility</strong><p className="muted">Crypto prices can drop fast, recover unevenly, or never return to a previous level. A goal date does not move when a market does.</p></div>
        <div className="card-subtle"><strong>Custody</strong><p className="muted">An exchange account and a self-custody wallet have different risks. A seed phrase or private key controls access; never share it or store it in a chat.</p></div>
        <div className="card-subtle"><strong>India tax basics</strong><p className="muted">The Income Tax Department describes a 30% special tax rate on VDA transfer income and 1% TDS on covered transfers, subject to applicable conditions and thresholds. Check current rules or a qualified tax professional before acting.</p><p className="field-hint"><a href="https://www.incometax.gov.in/iec/foportal/help/FileITR-2Online-FAQ" target="_blank" rel="noreferrer">Income Tax Department: VDA tax FAQ</a> · <a href="https://wm.incometaxindia.gov.in/w/section-194s-1" target="_blank" rel="noreferrer">Section 194S</a></p></div>
      </div></article>
      <article className="card"><h2>19. Crypto Exposure Monitor</h2><p className="muted">Compare high-risk asset value with a self-selected total portfolio value and the risk profile cap.</p>
        <div className="grid-2"><Field label="High-risk crypto assets" value={cryptoValue} onChange={setCryptoValue} suffix="INR" /><Field label="Total portfolio" value={portfolioValue} onChange={setPortfolioValue} suffix="INR" /></div>
        <div className={`alert ${cryptoExposure.overCap ? "alert-error" : "alert-info"}`}>Exposure: <strong>{pctLabel(cryptoExposure.exposureBps)}</strong> · Guide cap: {pctLabel(cryptoExposure.capBps)}. {cryptoExposure.overCap ? "Above this educational cap; consider whether the risk fits the goal." : "Within this educational cap; this is not a safety guarantee."}</div>
      </article>
      <article className="card"><h2>20. Scam Awareness · Red-flag checker</h2><p className="muted">Select the signals you see. This checklist cannot verify an offer or wallet.</p>
        <div className="grid-3">{([ ["guaranteedReturns", "Guaranteed or unusually high returns"], ["pressureOrPump", "Urgency, pressure, or pump group"], ["suspiciousLink", "Unexpected link or wallet connection"], ["asksForSeedPhrase", "Asked for seed phrase/private key"], ["impersonation", "Possible impersonation"] ] as const).map(([key, label]) =>
          <label className="card-subtle row" key={key}><input type="checkbox" checked={scam[key]} onChange={(event) => setScam({ ...scam, [key]: event.target.checked })} />{label}</label>)}</div>
        <div className={`alert ${scamResult.flags.length ? "alert-error" : "alert-info"}`}><strong>{scamResult.risk.replaceAll("_", " ")}:</strong> {scamResult.action}{scamResult.flags.map((flag) => <div key={flag}>• {flag}</div>)}</div>
      </article>
    </section>}

    {tab === "currency" && <section className="stack" aria-label="Currency and global goal tools">
      <article className="card"><h2>21. Currency Converter</h2><p className="muted">Multi-currency conversion using a fixed illustrative reference rate. No live quotes.</p>
        <div className="grid-2"><div className="field"><label htmlFor="currency-code">Currency</label><select id="currency-code" className="select" value={currency} onChange={(event) => setCurrency(event.target.value)}>{FX_SAMPLE_RATES.map((row) => <option key={row.code} value={row.code}>{row.code} — {row.name}</option>)}</select></div>
          <Field label={`Amount (${currencyRow.code})`} value={foreignAmount} onChange={setForeignAmount} step="0.01" /></div>
        <Output label="Illustrative INR equivalent" value={formatINR(currencyResult.baseInrPaise)} hint={`Reference: ₹${currencyRow.inrPerUnit} per ${currencyRow.code}`} />
      </article>
      <article className="card"><h2>22. Historical Analysis · Illustrative comparison</h2><p className="muted">A compact static sample to compare directions across gold and FX. Values are not live or audited observations.</p>
        <div className="table-wrap"><table><thead><tr><th>Year</th><th>24K gold · INR/g</th><th>USD/INR</th><th>EUR/INR</th></tr></thead><tbody>{ILLUSTRATIVE_HISTORY.gold.map((row, index) => <tr key={row.year}>
          <td>{row.year}</td><td>{(row.pricePerGramPaise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</td><td>{ILLUSTRATIVE_HISTORY.fx[index].usdInr.toFixed(1)}</td><td>{ILLUSTRATIVE_HISTORY.fx[index].eurInr.toFixed(1)}</td></tr>)}</tbody></table></div>
      </article>
      <article className="card"><h2>23. Currency Simulator</h2><p className="muted">Try an INR appreciation or depreciation and see the illustrative rupee effect on the selected foreign goal.</p>
        <Field label="INR depreciation (+) / appreciation (−)" value={fxShift} onChange={setFxShift} min={-90} max={1000} step="0.1" suffix="%" />
        <div className="grid-3"><Output label="Before shift" value={formatINR(fxSimulation.baseInrPaise)} /><Output label="After shift" value={formatINR(fxSimulation.shiftedInrPaise)} /><Output label="Change" value={`${fxSimulation.changePaise >= 0 ? "+" : "−"}${formatINR(Math.abs(fxSimulation.changePaise))}`} /></div>
      </article>
      <article className="card"><h2>24. International Purchase Planner</h2><p className="muted">Plan tuition, travel, or a gadget in its target currency, add a rupee buffer, and estimate monthly saving.</p>
        <div className="grid-3"><Field label="Goal amount" value={foreignAmount} onChange={setForeignAmount} step="0.01" suffix={currency} /><Field label="Months to goal" value={purchaseMonths} onChange={setPurchaseMonths} min={1} max={1200} suffix="months" /><Field label="INR buffer" value={buffer} onChange={setBuffer} max={1000} step="0.1" suffix="%" /><Field label="Already saved" value={goalSaved} onChange={setGoalSaved} suffix="INR" /></div>
        <div className="grid-3"><Output label="Buffered illustrative cost" value={formatINR(purchase.bufferedCostPaise)} /><Output label="Remaining after savings" value={formatINR(purchase.remainingPaise)} /><Output label="Approx. monthly saving" value={`${formatINR(purchase.monthlyNeededPaise)}/mo`} /></div>
      </article>
      <article className="card"><h2>25. Currency Exposure Monitor</h2><p className="muted">Estimate the share of your planned goals whose cost moves with a foreign currency.</p>
        <div className="grid-2"><Field label="Foreign-currency goals (INR equivalent)" value={foreignGoalValue} onChange={setForeignGoalValue} /><Field label="All goals (INR equivalent)" value={allGoalValue} onChange={setAllGoalValue} /></div>
        <div className={`alert ${exposure.overCap ? "alert-error" : "alert-info"}`}>Foreign currency exposure is <strong>{pctLabel(exposure.exposureBps)}</strong> of entered goals. {exposure.overCap ? "Above the 30% guide cap; review how much currency movement your plan can absorb." : "At or below the 30% guide cap; FX movement can still change the rupee cost."}</div>
      </article>
      <article className="card"><h2>26. Currency Goal Impact</h2><p className="muted">See the exact extra monthly INR needed in this illustrative model when the sample exchange rate shifts.</p>
        <div className="grid-3"><Output label="Monthly at current sample rate" value={`${formatINR(impact.originalMonthlyPaise)}/mo`} /><Output label="Monthly after shift" value={`${formatINR(impact.shiftedMonthlyPaise)}/mo`} /><Output label="Extra monthly INR needed" value={`${formatINR(impact.extraMonthlyPaise)}/mo`} /></div>
      </article>
    </section>}

    <p className="disclaimer"><strong>Educational sample data:</strong> {SAMPLE_DATA_DISCLAIMER} Rates and history below are illustrative, not live quotes, forecasts, or advice. Crypto can lose value rapidly and permanently. No login, API call, or database write is used. For current Indian tax treatment, consult official guidance.</p>
  </main>;
}
