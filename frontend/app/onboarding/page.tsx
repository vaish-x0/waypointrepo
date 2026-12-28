"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiClientError, computeMonthlySurplus } from "../../lib/api.ts";
import type { CommitmentsTreatmentDTO, RiskComfortDTO } from "../../lib/api.ts";
import { formatINR, paiseToRupeesInput, rupeesToPaise } from "../../lib/format.ts";

const STEPS = [
  { num: 1, title: "1. About you" },
  { num: 2, title: "2. Monthly cash flow" },
  { num: 3, title: "3. Savings & risk" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [unauth, setUnauth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Form state (rupees in UI; converted to whole paise on save/calculation)
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("23");
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [incomeRs, setIncomeRs] = useState("35000");
  const [expensesRs, setExpensesRs] = useState("20000");
  const [commitmentsRs, setCommitmentsRs] = useState("5000");
  const [commitmentsTreatment, setCommitmentsTreatment] =
    useState<CommitmentsTreatmentDTO>("separate_from_expenses");
  const [monthlyBufferRs, setMonthlyBufferRs] = useState("2000");
  const [savingsRs, setSavingsRs] = useState("40000");
  const [bufferRs, setBufferRs] = useState("15000");
  const [riskComfort, setRiskComfort] = useState<RiskComfortDTO>("medium");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [{ user }, { profile }] = await Promise.all([api.me(), api.getProfile()]);
        if (!active) return;
        setFullName(profile?.fullName ?? user.fullName ?? "");
        if (profile) {
          setAge(String(profile.age));
          setPreferredLanguage(profile.preferredLanguage || "en");
          setIncomeRs(paiseToRupeesInput(profile.income));
          setExpensesRs(paiseToRupeesInput(profile.expenses));
          setCommitmentsRs(paiseToRupeesInput(profile.commitments));
          setCommitmentsTreatment(profile.commitmentsTreatment);
          setMonthlyBufferRs(paiseToRupeesInput(profile.monthlyBufferContribution));
          setSavingsRs(paiseToRupeesInput(profile.savings));
          setBufferRs(paiseToRupeesInput(profile.buffer));
          setRiskComfort(profile.riskComfort);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 401) {
          setUnauth(true);
        } else {
          setError("Could not load your profile right now.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const previewSurplusPaise = computeMonthlySurplus({
    income: rupeesToPaise(incomeRs),
    expenses: rupeesToPaise(expensesRs),
    commitments: rupeesToPaise(commitmentsRs),
    commitmentsTreatment,
    monthlyBufferContribution: rupeesToPaise(monthlyBufferRs),
  });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);
    setSaving(true);
    try {
      await api.saveProfile({
        fullName: fullName.trim() || null,
        preferredLanguage,
        age: Math.min(100, Math.max(18, Math.floor(Number(age) || 23))),
        income: rupeesToPaise(incomeRs),
        expenses: rupeesToPaise(expensesRs),
        commitments: rupeesToPaise(commitmentsRs),
        savings: rupeesToPaise(savingsRs),
        buffer: rupeesToPaise(bufferRs),
        riskComfort,
        commitmentsTreatment,
        monthlyBufferContribution: rupeesToPaise(monthlyBufferRs),
        onboardingCompleted: true,
      });
      setSavedMsg("Profile saved! Redirecting to your dashboard…");
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 650);
    } catch (err) {
      if (err instanceof ApiClientError) {
        const detail = err.details?.[0]?.message;
        setError(detail ? `${err.message}: ${detail}` : err.message);
      } else {
        setError("Failed to save profile.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="container-narrow">
        <p className="muted">Loading your financial profile…</p>
      </main>
    );
  }

  if (unauth) {
    return (
      <main className="container-narrow">
        <div className="card">
          <h2>Sign in to set up your profile</h2>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            Your income, expenses, and savings are private and saved under your account.
          </p>
          <div className="row">
            <Link href="/auth" className="btn btn-primary">
              Log in or sign up
            </Link>
            <Link href="/demo" className="btn btn-secondary">
              Try login-free demo
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container-narrow">
      <div className="page-header">
        <div>
          <span className="eyebrow">Onboarding & Profile</span>
          <h1 className="page-title">Understand your real cash flow</h1>
          <p className="muted">
            Enter amounts in ₹ — Waypoint stores everything in exact whole paise so rounding never
            drifts.
          </p>
        </div>
      </div>

      <div className="steps" role="tablist" aria-label="Onboarding steps">
        {STEPS.map((s) => (
          <button
            key={s.num}
            type="button"
            className={`step-pill${step === s.num ? " active" : step > s.num ? " done" : ""}`}
            onClick={() => setStep(s.num)}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div className="card-subtle row-between" style={{ marginBottom: "1.25rem" }}>
        <div>
          <div className="stat-label" style={{ margin: 0 }}>
            Estimated monthly surplus for goals
          </div>
          <div className="field-hint">
            After expenses,{" "}
            {commitmentsTreatment === "included_in_expenses"
              ? "commitments (already in expenses)"
              : "separate commitments"}
            , and monthly buffer contribution
          </div>
        </div>
        <div
          className="stat-value"
          style={{ color: previewSurplusPaise > 0 ? "var(--success)" : "var(--danger)" }}
        >
          {formatINR(previewSurplusPaise)}/mo
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {savedMsg && <div className="alert alert-success">{savedMsg}</div>}

      <form className="card" onSubmit={handleSave}>
        {step === 1 && (
          <>
            <h2>About you</h2>
            <p className="muted" style={{ marginBottom: "1rem" }}>
              Helps personalise explanations and timelines.
            </p>
            <div className="field">
              <label htmlFor="onb-name">Display name</label>
              <input
                id="onb-name"
                className="input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav"
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="onb-age">Age (18–100)</label>
                <input
                  id="onb-age"
                  className="input"
                  type="number"
                  min={18}
                  max={100}
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="onb-lang">Preferred language</label>
                <select
                  id="onb-lang"
                  className="select"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi (roadmap)</option>
                  <option value="bn">Bengali (roadmap)</option>
                  <option value="ta">Tamil (roadmap)</option>
                  <option value="te">Telugu (roadmap)</option>
                  <option value="mr">Marathi (roadmap)</option>
                </select>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2>Monthly cash flow</h2>
            <p className="muted" style={{ marginBottom: "1rem" }}>
              Tell us explicitly whether EMIs/rent are already inside expenses so we never
              double-count them.
            </p>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="onb-income">Monthly take-home income (₹)</label>
                <input
                  id="onb-income"
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={incomeRs}
                  onChange={(e) => setIncomeRs(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="onb-expenses">Monthly living expenses (₹)</label>
                <input
                  id="onb-expenses"
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={expensesRs}
                  onChange={(e) => setExpensesRs(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="onb-commitments">Fixed commitments / EMIs (₹)</label>
                <input
                  id="onb-commitments"
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={commitmentsRs}
                  onChange={(e) => setCommitmentsRs(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="onb-mbuf">Monthly emergency buffer earmark (₹)</label>
                <input
                  id="onb-mbuf"
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={monthlyBufferRs}
                  onChange={(e) => setMonthlyBufferRs(e.target.value)}
                />
                <span className="field-hint">Kept separate from goal allocations.</span>
              </div>
            </div>

            <div className="field">
              <label>Are those fixed commitments already included in your expenses above?</label>
              <div className="choice-grid">
                <button
                  type="button"
                  className={`choice-card${commitmentsTreatment === "separate_from_expenses" ? " selected" : ""}`}
                  onClick={() => setCommitmentsTreatment("separate_from_expenses")}
                >
                  <strong>Separate</strong>
                  <span className="field-hint">Subtract both expenses and commitments</span>
                </button>
                <button
                  type="button"
                  className={`choice-card${commitmentsTreatment === "included_in_expenses" ? " selected" : ""}`}
                  onClick={() => setCommitmentsTreatment("included_in_expenses")}
                >
                  <strong>Already included</strong>
                  <span className="field-hint">Do not subtract commitments twice</span>
                </button>
              </div>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2>Savings & risk comfort</h2>
            <p className="muted" style={{ marginBottom: "1rem" }}>
              Your existing savings and emergency buffer are tracked separately — each goal tracks
              its own saved balance explicitly.
            </p>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="onb-savings">Total current savings (₹)</label>
                <input
                  id="onb-savings"
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={savingsRs}
                  onChange={(e) => setSavingsRs(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="onb-buffer">Current emergency buffer (₹)</label>
                <input
                  id="onb-buffer"
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={bufferRs}
                  onChange={(e) => setBufferRs(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Comfort with market ups & downs (risk comfort)</label>
              <div className="choice-grid">
                {(
                  [
                    { id: "low", title: "Low", desc: "Prefer safety & predictable savings/debt" },
                    { id: "medium", title: "Medium", desc: "Balanced growth with deadline protection" },
                    { id: "high", title: "High", desc: "Can tolerate temporary dips for longer goals" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`choice-card${riskComfort === opt.id ? " selected" : ""}`}
                    onClick={() => setRiskComfort(opt.id)}
                  >
                    <strong>{opt.title}</strong>
                    <span className="field-hint">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <hr className="divider" />
        <div className="row-between">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            ← Back
          </button>
          <div className="row">
            {step < 3 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep((s) => Math.min(3, s + 1))}
              >
                Continue →
              </button>
            ) : (
              <button type="submit" className="btn btn-accent" disabled={saving}>
                {saving ? "Saving…" : "Save profile & open dashboard"}
              </button>
            )}
          </div>
        </div>
      </form>
    </main>
  );
}
