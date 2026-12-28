"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  adjustedSurplus, assistant, butterfly, confidence, dailyHabitToMonthly, DISCLAIMER, earlyWarning, eventImpact,
  goalConflict, goalNegotiator, lifeChange, newsExplainer, opportunityCost, regret,
  shockwave, timeMachine, type Context, type Insight, type LifeEvent, type NewsTopic,
} from "../../../modules/intelligence/calculators.ts";
import { parseRupees } from "../../../modules/intelligence/money.ts";
import { samples } from "../../../modules/intelligence/samples.ts";
import { monthlyNeeded, portfolioAffordability } from "../../../finance_engine/engine.ts";
import { AssistantExplanation } from "./assistant-explanation.tsx";
import { BalanceChart, PortfolioHero, ToolIcon } from "./visuals";
import styles from "./hub.module.css";

const tools = [
  ["assistant", "AI Assistant", "Ask about a goal using calculated facts."],
  ["regret", "Regret Simulator", "Compare acting now, waiting and a specified exit loss."],
  ["event", "Event Impact", "Model a recurring change and a one-time savings change."],
  ["news", "News Explainer", "Explore a conditional interpretation of a news topic."],
  ["confidence", "Confidence Indicator", "Inspect funding coverage and cash-flow margin."],
  ["life", "Life Change", "Explore a job switch, rent hike, bonus or relocation."],
  ["time", "Financial Time Machine", "Explore nominal balances month by month."],
  ["warning", "Early Warning", "Find goals with modeled monthly shortfalls."],
  ["conflict", "Goal Conflict Resolver", "Compare priority-first and balanced allocations."],
  ["negotiator", "Goal Negotiator", "Compare a monthly top-up with a deadline extension."],
  ["butterfly", "Financial Butterfly Effect", "Project a small recurring habit change."],
  ["shock", "Financial Shockwave", "See how a cash-flow shock affects every goal."],
  ["opportunity", "Opportunity Cost", "Estimate a purchase’s effect on a goal deadline."],
] as const;
type Tool = typeof tools[number][0];
type Sample = keyof typeof samples;
const guides: Record<Tool, string> = {
  assistant: "Choose a question to see the required contribution and the amount available. The optional notes only select from reviewed educational explanations.",
  regret: "A pause leaves fewer contribution months before the original deadline. An exit loss reduces the opening savings used in the model.",
  event: "A recurring change affects each month’s budget. A one-time savings change affects only the selected goal.",
  news: "Select the topic and reported direction. The explanation is conditional and does not verify a headline or change your assumptions.",
  confidence: "Coverage compares available cash flow with required contributions. The score does not predict success or market performance.",
  life: "Enter the recurring change separately from a one-time bonus or relocation cost. Both are applied only to the scenario.",
  time: "Move the month slider to inspect the nominal balance. The chart assumes the shown monthly contribution is made at each month’s end.",
  warning: "Shortfalls reflect the priority-first allocation of the available surplus. A warning does not imply a guaranteed future shortfall.",
  conflict: "Compare each goal’s allocation under priority-first and proportional funding. The plans can produce the same allocation.",
  negotiator: "The extension search checks later deadlines within the displayed search window. A monthly top-up keeps the original deadline.",
  butterfly: "A daily habit uses an illustrative 30-day month. The projection assumes the same monthly contribution throughout.",
  shock: "The income drop and expense increase reduce available cash flow. Review how each goal’s allocation changes.",
  opportunity: "The purchase is modeled as coming from the selected goal’s savings. The delay compares the earliest affordable deadlines in the search window.",
};
const tone = (id: Tool) => ["regret", "event", "life", "shock", "opportunity"].includes(id) ? "scenario"
  : ["time", "butterfly"].includes(id) ? "journey" : "insight";
type Form = {
  sample: Sample; goal: string; surplus: string; buffer: string; returnPct: string; inflationPct: string;
  goalTarget: string; goalSaved: string; goalMonths: string;
  overrides: Record<string, { target: string; saved: string; months: string }>;
  amount: string; second: string; direction: "up" | "down" | "unchanged"; savingsDirection: "up" | "down";
  event: LifeEvent; topic: NewsTopic; question: string; headline: string; months: number;
  habitPeriod: "daily" | "monthly";
};
const initial = (sample: Sample): Form => ({
  sample, goal: samples[sample].goals[0].id,
  goalTarget: String(samples[sample].goals[0].target / 100),
  goalSaved: String(samples[sample].goals[0].saved / 100),
  goalMonths: String(samples[sample].goals[0].months),
  overrides: {},
  surplus: String(samples[sample].surplus / 100), buffer: "0",
  returnPct: String(samples[sample].assumptions.annualReturn * 100),
  inflationPct: String(samples[sample].assumptions.annualInflation * 100),
  amount: "1000", second: "500", direction: "down", savingsDirection: "up",
  event: "job_switch", topic: "inflation", question: "How much do I need monthly?", headline: "", months: 12,
  habitPeriod: "monthly",
});
function rate(text: string): number {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text.trim());
  if (!match) throw new RangeError("Enter a valid percentage.");
  // Shift the decimal point as text to avoid introducing division artifacts.
  const digits = match[2] + (match[3] ?? "");
  const split = match[2].length - 2;
  const n = Number(match[1] + (split > 0 ? digits.slice(0, split) : "0")
    + "." + (split > 0 ? digits.slice(split) : "0".repeat(-split) + digits));
  if (!Number.isFinite(n)) throw new RangeError("Enter a finite percentage.");
  return n;
}
function context(f: Form): Context {
  const sample = samples[f.sample];
  if (!/^\d+$/.test(f.goalMonths) || Number(f.goalMonths) < 1 || Number(f.goalMonths) > 1200) {
    throw new RangeError("Goal horizon must be 1–1,200 whole months.");
  }
  const overrides = { ...f.overrides, [f.goal]: { target: f.goalTarget, saved: f.goalSaved, months: f.goalMonths } };
  const goals = sample.goals.map(g => {
    const change = overrides[g.id];
    if (!change) return g;
    if (!/^\d+$/.test(change.months) || Number(change.months) < 1 || Number(change.months) > 1200) {
      throw new RangeError("Goal horizon must be 1–1,200 whole months.");
    }
    return { ...g, target: parseRupees(change.target), saved: parseRupees(change.saved), months: Number(change.months) };
  });
  const assumptions = { annualReturn: rate(f.returnPct), annualInflation: rate(f.inflationPct) };
  monthlyNeeded({ ...goals[0], target: 0 }, assumptions);
  return { goals, surplus: adjustedSurplus(parseRupees(f.surplus), -parseRupees(f.buffer)), assumptions };
}
function calculate(tool: Tool, f: Form): Insight {
  const ctx = context(f);
  const amount = () => parseRupees(f.amount);
  const second = () => parseRupees(f.second);
  const delta = () => f.direction === "unchanged" ? 0 : amount() * (f.direction === "up" ? 1 : -1);
  const savings = () => second() * (f.savingsDirection === "up" ? 1 : -1);
  switch (tool) {
    case "assistant": return assistant(ctx, f.goal, f.question);
    case "regret": return regret(ctx, f.goal, amount());
    case "event": return eventImpact(ctx, delta(), savings(), f.goal);
    case "news": return newsExplainer(ctx, f.goal, f.topic, f.direction);
    case "confidence": return confidence(ctx);
    case "life": return lifeChange(ctx, f.event, delta(), savings(), f.goal);
    case "time": return timeMachine(ctx, f.goal, f.months);
    case "warning": return earlyWarning(ctx);
    case "conflict": return goalConflict(ctx);
    case "negotiator": return goalNegotiator(ctx, f.goal);
    case "butterfly": {
      const result = butterfly(f.habitPeriod === "daily" ? dailyHabitToMonthly(amount()) : amount(), f.months, ctx.assumptions.annualReturn);
      return f.habitPeriod === "daily" ? { ...result, notes: [...result.notes, "Daily amounts use an illustrative 30-day month."] } : result;
    }
    case "shock": return shockwave(ctx, amount(), second());
    case "opportunity": return opportunityCost(ctx, f.goal, amount());
  }
}
export default function IntelligencePage() {
  const [tool, setTool] = useState<Tool>("assistant");
  const [form, setForm] = useState<Form>(() => initial("asha"));
  const [applied, setApplied] = useState<Form>(() => initial("asha"));
  const [error, setError] = useState("");
  const update = <K extends keyof Form>(key: K, value: Form[K]) => setForm(f => ({ ...f, [key]: value }));
  const result = useMemo(() => {
    try { return { data: calculate(tool, tool === "time" ? { ...applied, months: 36 } : applied), error: "" }; }
    catch (e) { return { data: null, error: e instanceof Error ? e.message : "Calculation failed." }; }
  }, [tool, applied]);
  const snapshot = useMemo(() => {
    try {
      const ctx = context(applied);
      const total = portfolioAffordability(ctx.goals, Math.max(0, ctx.surplus), ctx.assumptions).requiredMonthly;
      const coverage = total === 0 ? 100 : Number(BigInt(Math.min(Math.max(0, ctx.surplus), total)) * 100n / BigInt(total));
      return { surplus: ctx.surplus, required: total, coverage, goalCount: ctx.goals.length };
    } catch { return null; }
  }, [applied]);
  const current = tools.find(t => t[0] === tool)!;
  function selectTool(id: Tool, move = false) {
    setTool(id); setError(""); setApplied({ ...form });
    if (move) requestAnimationFrame(() => {
      document.getElementById("tool-workspace-title")?.focus({ preventScroll: true });
      document.getElementById("tool-workspace")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start",
      });
    });
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try { calculate(tool, form); setApplied({ ...form }); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Calculation failed."); }
  }
  function changeSample(sample: Sample) {
    const next = initial(sample); setForm(next); setApplied(next); setError("");
  }
  function changeGoal(id: string) {
    const goal = samples[form.sample].goals.find(g => g.id === id);
    if (!goal) return;
    setForm(f => {
      const overrides = { ...f.overrides, [f.goal]: { target: f.goalTarget, saved: f.goalSaved, months: f.goalMonths } };
      const change = overrides[id] ?? { target: String(goal.target / 100), saved: String(goal.saved / 100), months: String(goal.months) };
      return { ...f, overrides, goal: id, goalTarget: change.target, goalSaved: change.saved, goalMonths: change.months };
    });
  }
  const amountLabel = tool === "regret" ? "One-time exit loss (₹)"
    : tool === "butterfly" ? "Habit savings (₹)"
    : tool === "shock" ? "Monthly income drop (₹)"
    : tool === "opportunity" ? "Purchase from goal savings (₹)" : "Monthly change amount (₹)";
  const showAmount = ["regret", "event", "life", "butterfly", "shock", "opportunity"].includes(tool);
  const showChange = tool === "event" || tool === "life";
  return (
    <main className={styles.hub}>
      <PortfolioHero snapshot={snapshot} />
      <section className={styles.catalog} aria-labelledby="tool-catalog-title">
        <div className={styles.catalogHeading}><div><p className={styles.eyebrow}>Tool library</p>
          <h2 id="tool-catalog-title">Explore intelligence</h2></div><span>Choose a tool to open its workspace</span></div>
        <div className={styles.cards} aria-label="Choose a planning tool">
          {tools.map(([id, label, description], i) => <button type="button" key={id} aria-pressed={tool === id}
            aria-controls="tool-workspace" data-tone={tone(id)} className={`${styles.toolCard} ${tool === id ? styles.active : ""}`}
            onPointerMove={e => {
              if (e.pointerType !== "mouse") return;
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--light-x", `${(e.clientX - rect.left) / rect.width * 100}%`);
              e.currentTarget.style.setProperty("--light-y", `${(e.clientY - rect.top) / rect.height * 100}%`);
            }}
            onClick={() => selectTool(id, true)}>
            <span className={styles.cardTop}><span className={styles.icon}><ToolIcon name={id} /></span>
              <span className={styles.number}>{String(i + 1).padStart(2, "0")}</span></span>
            <strong>{label}</strong><span className={styles.cardDescription}>{description}</span>
          </button>)}
        </div>
        <label className={styles.mobilePicker}>Planning tool<select value={tool} onChange={e => selectTool(e.target.value as Tool, true)}>
          {tools.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        <div className={styles.mobileCurrent} data-tone={tone(tool)}>
          <span className={styles.icon}><ToolIcon name={tool} /></span><div><strong>{current[1]}</strong><p>{current[2]}</p></div>
        </div>
      </section>
      <div id="tool-workspace" className={styles.workspace}>
      <section className={styles.panel}>
        <div className={styles.heading}><div><p className={styles.eyebrow}>Planning tool</p>
          <h2 id="tool-workspace-title" tabIndex={-1}>{current[1]}</h2><p>{current[2]}</p></div><span className={styles.badge}>Sample mode</span></div>
        <form onSubmit={submit}>
          <div className={styles.fields}>
            <label>Sample profile<select value={form.sample} onChange={e => changeSample(e.target.value as Sample)}>
              <option value="asha">Asha</option><option value="aarav">Aarav</option></select></label>
            {tool !== "butterfly" && <><label>Goal<select value={form.goal} onChange={e => changeGoal(e.target.value)}>
              {samples[form.sample].goals.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
              <label>Goal target (₹)<input inputMode="decimal" value={form.goalTarget} onChange={e => update("goalTarget", e.target.value)} /></label>
              <label>Goal savings (₹)<input inputMode="decimal" value={form.goalSaved} onChange={e => update("goalSaved", e.target.value)} /></label>
              <label>Goal horizon (months)<input inputMode="numeric" value={form.goalMonths} onChange={e => update("goalMonths", e.target.value)} /></label></>}
            <label>Monthly surplus before extra buffer (₹)<input inputMode="decimal" value={form.surplus} onChange={e => update("surplus", e.target.value)} /></label>
            <label>Extra monthly buffer (₹)<input inputMode="decimal" value={form.buffer} onChange={e => update("buffer", e.target.value)} /></label>
            <label>Annual return (%)<input inputMode="decimal" value={form.returnPct} onChange={e => update("returnPct", e.target.value)} /></label>
            <label>Annual inflation (%)<input inputMode="decimal" value={form.inflationPct} onChange={e => update("inflationPct", e.target.value)} /></label>
            {tool === "assistant" && <label className={styles.wide}>Question<input value={form.question} list="questions" onChange={e => update("question", e.target.value)} />
              <datalist id="questions"><option>How much do I need monthly?</option><option>What is my shortfall?</option><option>What is my confidence?</option><option>Compare goal priorities</option></datalist></label>}
            {tool === "news" && <>
              <label>News topic<select value={form.topic} onChange={e => update("topic", e.target.value as NewsTopic)}>
                <option value="rates">RBI policy rates</option><option value="inflation">Inflation</option><option value="markets">Markets</option></select></label>
              <label>Reported direction<select value={form.direction} onChange={e => update("direction", e.target.value as Form["direction"])}>
                <option value="up">Up</option><option value="down">Down</option><option value="unchanged">Unchanged</option></select></label>
              <label className={styles.wide}>Headline for your reference (optional, unverified)<input value={form.headline} onChange={e => update("headline", e.target.value)} /></label>
            </>}
            {tool === "life" && <label>Life event<select value={form.event} onChange={e => update("event", e.target.value as LifeEvent)}>
              <option value="job_switch">Job switch</option><option value="rent_hike">Rent hike</option>
              <option value="bonus">Bonus</option><option value="relocation">Relocation</option></select></label>}
            {showChange && <label>Recurring change direction<select value={form.direction} onChange={e => update("direction", e.target.value as Form["direction"])}>
              <option value="up">Increase surplus</option><option value="down">Decrease surplus</option><option value="unchanged">No change</option></select></label>}
            {showAmount && <label>{amountLabel}<input inputMode="decimal" value={form.amount} onChange={e => update("amount", e.target.value)} /></label>}
            {(showChange || tool === "shock") && <label>{tool === "shock" ? "Monthly expense increase (₹)" : "One-time goal savings change (₹)"}
              <input inputMode="decimal" value={form.second} onChange={e => update("second", e.target.value)} /></label>}
            {showChange && <label>Goal savings direction<select value={form.savingsDirection} onChange={e => update("savingsDirection", e.target.value as Form["savingsDirection"])}>
              <option value="up">Add savings</option><option value="down">Use savings</option></select></label>}
            {tool === "butterfly" && <label>Habit frequency<select value={form.habitPeriod} onChange={e => update("habitPeriod", e.target.value as Form["habitPeriod"])}>
              <option value="monthly">Monthly</option><option value="daily">Daily (30-day month)</option></select></label>}
            {(tool === "time" || tool === "butterfly") && <label>Projection months · {form.months}
              <input type="range" min={tool === "butterfly" ? 6 : 1} max="36" value={form.months}
                onChange={e => update("months", Number(e.target.value))} /></label>}
          </div>
          <button className={styles.primary} type="submit">Calculate scenario</button>
          {error && <p role="alert" className={styles.error}>{error}</p>}
        </form>
      </section>
      <section className={`${styles.panel} ${styles.resultPanel}`} aria-live="polite">
        <p className={styles.eyebrow}><span className={styles.resultDot} /> Calculated result</p>
        {result.error && <p role="alert" className={styles.error}>{result.error}</p>}
        {result.data && <>
          {tool === "news" && applied.headline && <p><strong>Unverified headline</strong> · {applied.headline}</p>}
          <h2>{result.data.summary}</h2>
          {tool === "time" && result.data.rows[form.months] && <div className={styles.metric}>
            <span>{result.data.rows[form.months].label}</span><strong>{result.data.rows[form.months].detail}</strong>
          </div>}
          <div className={styles.metrics}>{result.data.metrics.map(m => <div key={m.label} className={styles.metric}>
            <span>{m.label}</span><strong>{m.value}</strong></div>)}</div>
          {tool === "time" && <BalanceChart rows={result.data.rows} selected={form.months} />}
          {tool === "time" && <details className={styles.book}><summary>Monthly projection values</summary>
            <div className={styles.rows}>{result.data.rows.map((r, i) => <div key={i}><strong>{r.label}</strong><span>{r.detail}</span></div>)}</div>
          </details>}
          {tool !== "time" && result.data.rows.length > 0 && <div className={styles.rows}>{result.data.rows.map((r, i) =>
            <div key={i}><strong>{r.label}</strong><span>{r.detail}</span></div>)}</div>}
          {result.data.notes.map(n => <p className={styles.note} key={n}>{n}</p>)}
          {tool === "assistant" && <AssistantExplanation key={applied.question} question={applied.question} />}
        </>}
      </section>
      </div>
      <details className={styles.book}>
        <summary><span className={styles.bookIcon} aria-hidden="true">▤</span> How to read this tool</summary>
        <div><p>{guides[tool]}</p><p>All figures use the applied inputs. Actual returns and prices may differ.</p></div>
      </details>
      <footer className={styles.disclaimer}>{DISCLAIMER}</footer>
    </main>
  );
}
