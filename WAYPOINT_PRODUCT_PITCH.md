# WAYPOINT — Product Pitch & PMx 2027 Strategy Pack

> **Single Source of Truth:** [WAYPOINT_MASTER_CONTEXT.md](WAYPOINT_MASTER_CONTEXT.md)  
> **Related Docs:** [Feature Catalog](WAYPOINT_FEATURE_CATALOG.md) · [Architecture](WAYPOINT_TECHNICAL_ARCHITECTURE.md) · [Team Coordination](WAYPOINT_TEAM_COORDINATION.md) · [Decision Log](WAYPOINT_DECISION_LOG.md)

> **Disclaimer:** All financial scenarios, sample personas (Aarav, Asha), and projections in this document are **illustrative and educational only** — they are not forecasts, guaranteed returns, or SEBI-regulated investment advice. External facts cited below come strictly from the attached **UDGAM 27 PMx — Round 1 Problem Statement (Groww)** PDF (pages 14–15, 18).

---

## 1. Core Product Pitch

### Tagline
> **"Money should not just be tracked. It should be planned around the life a person wants to live."**

### The Problem
India's next wave of investors — young, first-time earners aged 21–28 across Tier-1, Tier-2, and Tier-3 cities — don't wake up wanting "diversified wealth creation." They save for concrete, near-term goals **6 to 36 months away**: a bike, a camera for a side business, a laptop, a certification course, a trip, a sibling's wedding contribution, or a flat deposit.

Yet existing apps are **product-first** ("which stock, which fund, which SIP?"), leaving young earners alone when real life tests their plan:
- Prices rise faster than expected (inflation quietly breaks static savings).
- Markets drop 15–20% months before purchase day.
- Markets rally early and peers say *"stay invested for more upside!"*
- RBI repo cuts lower fixed/debt yields, or income shifts via a raise or temporary job loss.
- Without a trusted, plain-language system, users fall back on **WhatsApp forwards, finfluencers, and panic decisions**.

### The Solution: WAYPOINT
WAYPOINT is an **AI-powered Financial Life Planner** that turns life goals into **living, inflation-adjusted, explainable, and user-controlled plans**:
1. **Goal-First Onboarding & Tracking** — captures true monthly surplus (income, expenses, commitments without double-counting, emergency buffer, risk comfort).
2. **Deterministic Two-Plan Engine** — exact BigInt paise math (zero LLM arithmetic!) compares *Priority-First* vs *Balanced Proportional* funding and shows shortfalls honestly.
3. **Fact-Grounded AI Explanations** — AI translates engine-verified trade-offs, risks, and assumptions into plain language (without seeing PII or inventing a single rupee figure).
4. **What-If Simulator** — safely previews hypothetical shocks (market dips, rallies, inflation spikes, rate cuts, income changes) before real money is affected.
5. **Decision Inbox & Explicit Approval** — AI assists, **never decides**. Every plan change sits `pending` until the user explicitly approves or rejects it, leaving an immutable, auditable `plan_versions` trail.
6. **Phased Life-Intelligence Ecosystem** — roadmap extends into Reverse Planning, Regret Simulator, Gold & Currency Intelligence, Opportunity Scout, Monthly Life Planner, Mission Mode, Choose Your Story, Financial Escape Challenge, and Goal Circles.

---

## 2. Competitive Landscape & Honest Differentiation

> **Transparency Note:** The competitors listed in our brief are **Groww GR-1**, **Groww MF Prime**, **ET Money Genius**, **INDmoney**, **Jar**, **Angel One**, and **Dhan**. Below we cite **only verified facts from the PMx 2027 PDF** for Groww/GR-1/MF Prime and general category positioning — we do **not** fabricate competitor pricing, user counts, or internal features not verified in this workspace.

| Category / Player | Verified Focus / Positioning | Gap WAYPOINT Targets |
|---|---|---|
| **Groww GR-1** *(verified from PMx PDF p.15)* | In-house AI investing assistant (introduced Feb 2026, rolled out 23 Oct 2026); answers questions on markets/stocks/portfolios; 20+ Indian languages & voice (~15% regional, ~20% voice); acts with explicit consent. | Reactive Q&A centered on markets/portfolios rather than a continuous, multi-goal life-planning + What-If + Decision Inbox lifecycle. |
| **Groww MF Prime** *(verified from PMx PDF p.15)* | Widely launched July 2026; combines AI engine with Groww research review to guide which mutual funds to buy/hold/rebalance/exit. | Product/fund-selection centric; doesn't connect everyday cash-flow trade-offs, reverse planning, opportunity discovery, or non-MF life goals. |
| **Brokerage / Trading Apps** *(Angel One, Dhan — category positioning)* | Active equities, F&O, market analytics, execution-focused workflows. | Built for traders/investors, not 21–28 first-time earners saving for a 18–24 month bike or laptop. |
| **Wealth / Portfolio Platforms** *(ET Money Genius, INDmoney — category positioning)* | Broad portfolio tracking, net-worth aggregation, curated investment portfolios. | Heavy on tracking existing wealth; less focused on first-salary micro-goals, interactive shock rehearsal, and behavioral life planning. |
| **Micro-Savings Apps** *(Jar — category positioning)* | Automated spare-change / digital gold saving habits. | Great habit starter, but single-asset focused without holistic multi-goal surplus allocation, inflation/rate simulation, or life trade-off guidance. |

### Actual MVP USP vs Aspirational USP
- **Actual MVP USP (verifiable in repo today):** Deterministic exact-paise Two-Plan Engine + Zero-hallucination fact-grounded AI reasoner + Explicit Decision Inbox approval + Immutable audit trail (`plan_versions`) + Hypothetical shock simulations.
- **Aspirational Long-Term USP (roadmap):** Full 63-feature Financial Life OS combining Gold/Currency Intelligence, Opportunity Scout, Gamified Escape/Story simulations, and privacy-preserving Goal Circles.

### Key Verified Market Context (PMx 2027 PDF, pp. 14–15, 18)
- **India Demat Base:** 25.7 crore demat accounts as of end of June 2026 (SEBI data via Anand Rathi).
- **Groww Reach:** ~2.2 crore (22M) transacting users and ~1.7 crore (17M) active users as of 30 June 2026; ₹3.6 lakh crore customer assets; **84% of transacting users live outside India's top 6 cities** across **97% of PIN codes** (FY26 Annual Report via Business Today).
- **SIP Habit:** ~10 million active MF users in FY26; **43% of all new SIPs in India** registered through Groww.
- **Inclusion:** Nearly **64.7% of women investing through Groww are first-time investors**; nearly 7 in 10 active users use >1 product.
- **Voice & Vernacular:** ~15% of GR-1 daily queries are regional-language; ~20% are by voice.

---

## 3. Worked Sample User Benchmark: Aarav (PMx 2027 PDF, pp. 12–13)

**Profile:** Aarav, 23, Indore, sales executive, **₹35,000/month** income.  
**Goal:** Bike costing **₹1,20,000 today**, deadline **24 months**, inflation **5%/year** → **₹1,32,300** target at purchase.  
**Starting resources:** **₹40,000** saved + **₹3,000/month** contribution (separate emergency fund kept intact).  
**Given options:** Savings account **3%** | Debt mutual fund **7%** | Equity mutual fund *market-dependent (hypothetical 12% illustrated below, non-guaranteed)*.

### 3.1 Starting Plan — *Can Aarav reach ₹1,32,300 without equity risk?*
**Honest Answer: NO — not at ₹3,000/month.** Both compounding conventions confirm a shortfall:

| Option & Convention | Projected Value (Month 24) | Gap vs ₹1,32,300 | Required Monthly to Hit Target |
|---|---|---|---|
| **Savings 3%** (monthly comp., matches `finance_engine`) | **₹1,16,578.73** | **−₹15,721.27** | **₹3,636.42** (+₹636.42/mo) |
| **Debt 7%** (monthly comp., matches `finance_engine`) | **₹1,23,035.34** | **−₹9,264.66** | **₹3,360.76** (+₹360.76/mo) |
| **Savings 3%** (annual comp., EOY ₹36k — PMx literal note) | ₹1,15,516.00 | −₹16,784.00 | — |
| **Debt 7%** (annual comp., EOY ₹36k — PMx literal note) | ₹1,20,316.00 | −₹11,984.00 | — |
| **Illustrative 70% Debt (7%) / 30% Equity (12% hyp.)** *(blended 8.5%, monthly comp.)* | ₹1,25,650* *(approx.)* | ~−₹6,650 | **₹3,258.43** (+₹258.43/mo) |

> **Key Product Insight:** Chasing equity risk only lowers Aarav's required monthly saving by **~₹102/month** vs 100% Debt (₹3,258.43 vs ₹3,360.76), while introducing downside drawdown risk right before Month 24! WAYPOINT surfaces this honestly and recommends **either +₹361/mo into Debt (zero equity risk)** OR a capped **70D/30E** glide-path only if Aarav accepts downside risk. *(Calculated with Python in this workspace; note 70D/30E exact projected value at ₹3,000/mo can be verified on `engine.ts` once Node is available.)*

### 3.2 Scenario Stress Tests (Illustrative, Monthly Compounding)

1. **Market Dip (−15% Equity at Month 18, starting from ₹3,200/mo in 70D/30E @ 7%/12% hyp.):**
   - At Month 18 before dip: Debt ≈ **₹73,473**, Equity ≈ **₹33,184**.
   - After −15% equity shock: Equity falls to **₹28,206** (**−₹4,978 loss**).
   - Compare to 100% Equity on a friend's tip: **−₹16,592 loss** (more than 3.3× worse!).
   - **What WAYPOINT tells Aarav (Decision Inbox):** *"Markets dropped 15%. Because 70% of your money was protected in Debt, your goal only slipped by ₹4,978 — not ₹16,592. With 6 months left, we suggest moving remaining balance to 100% Debt to protect your purchase date."*
   - **Options offered for explicit approval:** (A) Shift to Debt + top up to **₹4,436/mo** for Months 19–24 to hit ₹1,32,300 on time; (B) Shift to Debt, keep ₹3,200/mo, reach ≈**₹1,24,773** (adjust budget/delay ~2 months).

2. **Inflation Shock (10% in Year 1 + 5% in Year 2):**
   - Target bike price jumps from ₹1,32,300 to **₹1,38,600** (+₹6,300).
   - Under 100% Debt (7%), required monthly rises from ₹3,360.76 to **₹3,606.08/month** (+₹245/mo above the baseline debt plan).
   - **Decision Inbox Ask:** Approve **₹3,606/mo** target, extend timeline slightly, or explore lower-cost/discount alternatives (*Opportunity Scout / Purchase Intelligence* roadmap).

3. **RBI Repo Rate Cut (−0.5% at Month 6, Debt drops 7% → 6.5% for Months 7–24):**
   - Month-24 projected balance slips from **₹1,23,035.34** to **₹1,22,339.81** (−₹695.53 impact).
   - Required monthly for Months 7–24 rises to **₹3,528.30/month**.
   - **Decision Inbox Ask:** *"A 0.5% repo cut only nudged your bike goal by ₹696. Holding steady costs you very little — or approve a +₹168/mo adjustment over baseline Debt plan to stay exact."* Demonstrates **when doing nothing / small tweak is the right call**.

4. **Income Change (Raise +20% or 2-Month Job Gap at Month 12):**
   - *+20% Raise (₹35k → ₹42k):* WAYPOINT asks whether to allocate part of the ₹7,000 raise to close the shortfall, top up emergency buffer, or finish early.
   - *2-Month Job Gap:* Keeps separate emergency buffer first, recommends **pausing** contributions for 2 months (*never* raiding emergency money silently), and recalculates a calm recovery path (*Goal Resurrection*).

> **Product Demo Companion (`datasets/asha.ts`):** Asha (₹45k income, ₹12k surplus, Laptop ₹1L/18m needs **₹5,000/mo** at 0% or **₹5,099.62/mo** at 7% debt / 5% inflation; Goa trip ₹30k/10m needs **₹2,500/mo** at 0% or **₹2,582.60/mo** at 3% savings / 5% inflation).

---

## 4. Pitch Scripts

### 30-Second Elevator Pitch
> "Young Indians don't save for 'wealth creation' — they save for a bike, a camera, or a flat deposit 6 to 36 months away. Yet investing apps are built around products, not goals, so users guess and panic when prices or markets shift. **WAYPOINT** is an AI Financial Life Planner built on a simple rule: deterministic math computes the numbers, AI explains the trade-offs without inventing figures, and the user approves every change in a Decision Inbox. We help first-time earners plan, stress-test, and actually reach their real-life goals."

### 60-Second Pitch
> "Every year, millions of first-time earners aged 21–28 across Tier-2 and Tier-3 India start saving for concrete goals — a ₹1.2 lakh bike, an ₹80,000 camera, a laptop. When inflation pushes prices up or markets fall 15% before purchase day, static SIP calculators and WhatsApp forwards fail them.
> **WAYPOINT** flips investing from product-first to goal-first. Users enter their real cash flow and life goals. Our exact whole-paise financial engine generates two comparable plans — Priority-First vs Balanced — and stress-tests shocks like market dips, inflation spikes, and repo cuts in a What-If Simulator. Our AI layer never does arithmetic or touches money; it explains verified trade-offs in plain language and sends every suggested change to a Decision Inbox where the user explicitly approves or rejects it, backed by an immutable plan history.
> Built on Next.js, Supabase RLS, exact BigInt math, and fact-grounded AI, WAYPOINT gives young India a calm, SEBI-aligned co-pilot from their first salary to their first big goal."

### 3-Minute Hackathon Pitch
- **0:00–0:30 — Hook & Problem (Riya/Aarav):** Paint Aarav (23, Indore, ₹35k salary, ₹1.2L bike in 24m). Show why a static calculator or a friend's equity tip fails him.
- **0:30–1:00 — Product Thesis:** *"Money should not just be tracked. It should be planned around the life a person wants to live."* Contrast product-first apps (brokerages, generic calculators) with goal-first WAYPOINT.
- **1:00–1:50 — Live Walkthrough:**
  1. Onboarding cash flow (no double-counting commitments!).
  2. Two-Plan Engine comparing Priority-First vs Balanced side-by-side.
  3. Aarav's honest math: ₹3,000/mo doesn't hit ₹1,32,300 even in Debt — +₹361/mo does safely!
  4. What-If Simulator: trigger −15% market dip at Month 18 → show ₹4,978 vs ₹16,592 loss!
  5. Decision Inbox: user clicks Approve → atomic immutable `plan_versions` + audit trail logged.
- **1:50–2:25 — AI Trust & Regulatory Architecture:** Exact BigInt engine (zero LLM math), anonymized fact-ID grounding (zero PII sent to model), explicit consent, asset-class guidance separate from SEBI-regulated advice, Supabase RLS user isolation.
- **2:25–2:50 — Market & Differentiation:** Groww's 84% non-metro base & 25.7 cr demat accounts show massive demand. Our 9 priority pillars (Reverse Planning, Regret Simulator, Opportunity Scout, Mission Mode, Choose Your Story, Escape Challenge, Goal Circles, Monthly Life Planner) turn a planner into a lifelong habit.
- **2:50–3:00 — Close:** *"With WAYPOINT, young earners don't gamble on their goals — they navigate them."*

---

## 5. Slide-by-Slide Deck Outline (PMx 2027 Round 1: 12 Main + 5 Appendix)

### Main Deck (12 Slides)
1. **Title:** WAYPOINT — AI Financial Life Planner (*From first salary to first big goal*)
2. **User Cohort & Problem:** Young earners 21–28 (Tier-2/3 focus), 6–36 month concrete goals, product-first gap.
3. **Use Cases & Moments That Matter:** Aarav & Riya walkthrough — inflation surprise, −15% dip, early rally, finfluencer tip.
4. **Market Potential (TAM / SAM / SOM):** Bottom-up assumptions anchored on 25.7 cr demat accounts & Groww's 22M transacting / 10M active MF users (state every assumption explicitly!).
5. **Proposed Solution:** End-to-end WAYPOINT workflow (*Plan → Test → Decide → Act → Learn*).
6. **The Allocation Engine (Core):** Inputs, cross-goal Two-Plan Engine (verified today) + planned asset-class glide-path (Savings/Debt/Equity/Gold %), shock responses, and *"when holding steady is right."*
7. **Aarav Benchmark Case:** Exact starting plan + Dip / Inflation / Repo Cut / Income Change table (verified math!).
8. **AI Product Design:** Deterministic engine vs bounded fact-grounded LLM, hallucination defense, privacy (zero PII), rough cost-per-user estimate *(to be benchmarked once live LLM calls are enabled)*.
9. **Differentiation & Moat:** Honest comparison vs GR-1, MF Prime, ET Money Genius, INDmoney, Jar, Angel One, Dhan + 9 flagship experiences.
10. **MVP Definition & PRD:** Core 72-hour build vs phased 63-feature roadmap + first-1,000-user testing plan.
11. **GTM, Business Model & Metrics:** Growth channels leveraging Groww ecosystem (zero user-harm incentives), North Star (*% of active goals funded on time*), AI safety guardrails.
12. **Risks, Wireframes & Live Demo Link:** SEBI/DPDP/trust/AI-safety mitigations + **login-free demo link** (PMx requirement!).

### Appendix (5 Slides)
- **A1:** Complete 63-Feature Phased Roadmap Summary
- **A2:** Technical Architecture & Security (RLS, Atomic RPCs, Bounded Worker)
- **A3:** Detailed Compounding Assumptions (Monthly vs Annual Comparison for Aarav)
- **A4:** Key User Flow Wireframes & Decision Inbox Consent Screen
- **A5:** Citations & Data Sources (matching PMx PDF p.18 + repo references)

---

## 6. Tough Judge Questions & Honest Answers

1. **"How is this different from Groww's GR-1 and MF Prime?"**
   *Answer:* GR-1 answers reactive questions on markets/portfolios; MF Prime guides fund selection. WAYPOINT owns the **upstream life-goal loop**: cash-flow surplus modeling, multi-goal trade-offs (Two-Plan Engine), proactive shock simulation, Reverse Planning, Opportunity Scout, and an explicit approval Decision Inbox — feeding into Groww execution rather than competing with it.
2. **"Does your AI actually do anything, or is it just a calculator?"**
   *Answer:* That separation is intentional and a strength! **Exact BigInt math** runs in `finance_engine` so no rupee figure is ever hallucinated. **AI** interprets context, selects the most relevant verified facts and trade-off highlights, personalizes plain-language explanations (and regional languages on the roadmap), and powers natural-language scenario/opportunity matching — without inventing returns or bypassing user consent.
3. **"Your engine allocates across goals — what about asset classes (Savings/Debt/Equity/Gold)?"**
   *Answer:* Honest gap flagged in our own architecture audit (`PROP-002`): the implemented engine allocates *monthly surplus across competing goals*. The *asset-class glide-path* layer (shifting Equity → Debt as deadline approaches) is designed in our strategy and queued as the top immediate engine addition.
4. **"What stops you from crossing into SEBI-regulated investment advice?"**
   *Answer:* We stay strictly at educational **asset-class planning** (no stock/fund tips), label every projection and simulation as hypothetical and non-guaranteed, never execute trades or mutate plans without explicit logged consent (`audit_logs`), and separate general guidance from regulated advice.
5. **"Why show 63 features if you only have 4 people and 72 hours?"**
   *Answer:* The 63 features preserve the full long-term vision so nothing gets lost across collaborators or AI sessions. Our MVP ruthlessly ships only the 8 mandatory core capabilities + Two-Plan Engine, Reverse Planning, Plan History, and Decision Inbox. Everything else is sequenced realistically across Next Phase and Long-Term.
6. **"How do you monetize without hurting first-time earners?"**
   *Answer:* Never via high-frequency trading nudges or pushing risky equity for short-term goals. Aligned options: B2B2C integration inside Groww (higher SIP stickiness, lower churn, lower CAC, organic cross-sell as goals graduate to long-term wealth), transparent optional premium planning/family Goal Circles tier, and verified non-predatory partner discounts inside Opportunity Scout.
7. **"Is your backend actually live and tested today?"**
   *Answer:* Member B's planning engine & AI service are implemented on `origin/feat/core-goal-planning` with 7 test files; Member A's DB migration, RLS, auth service, atomic RPCs, 12 API routes, and contract tests are implemented locally in this workspace. **Honesty note:** Node.js isn't installed on this specific machine and Supabase keys aren't provisioned yet, so live end-to-end tests are our immediate next action before final merge.

---

## 7. 2-Minute Product Demonstration Script

1. **Overview / Demo Mode (login-free):** Show Asha's goal timeline (Laptop & Goa trip) — crisp visual stops, whole-rupee display, clear disclaimer (*no return/inflation assumed in sample overview*).
2. **Switch to Authenticated Flow (once Supabase + UI wired):**
   - Sign up → Onboarding (enter income ₹35k, expenses, commitments separate, emergency buffer intact, medium risk).
   - Create Aarav's Bike Goal (₹1,20,000 today, 24 months, priority 1).
   - Generate AI Two-Plan recommendation → show **honest shortfall** at ₹3,000/mo and **+₹361/mo** debt-only path.
3. **What-If Simulator:** Slide **−15% Market Dip at Month 18** → highlight *Hypothetical* badge and ₹4,978 vs ₹16,592 loss comparison.
4. **Decision Inbox:** Open pending recommendation → inspect *What happened / Why it matters / Risks / Assumptions* → click **Approve** → refresh **Plan History** to show immutable `v1` recorded with timestamp & reason.
5. **Security Close:** Briefly mention that every query runs under Supabase RLS (`auth.uid() = user_id`), money is stored as whole paise, and zero PII leaves to the LLM.
