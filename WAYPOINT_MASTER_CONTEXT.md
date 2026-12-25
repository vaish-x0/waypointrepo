# WAYPOINT — Master Context & Single Source of Truth

> **Central Philosophy:**  
> **Money should not just be tracked. It should be planned around the life a person wants to live.**

---

## Documentation Hub (Read This First)

Every human team member and every AI coding assistant working on WAYPOINT must start here and consult the linked companion documents before modifying code or proposing architecture changes:

| Document | Purpose |
|---|---|
| **[WAYPOINT_MASTER_CONTEXT.md](WAYPOINT_MASTER_CONTEXT.md)** | *(This file)* Complete product vision, identity, UX journey, AI principles, strategy, roadmap, and missing-information register. |
| **[WAYPOINT_FEATURE_CATALOG.md](WAYPOINT_FEATURE_CATALOG.md)** | All **63 features** preserved verbatim with full metadata, complexity, dependencies, classification, and verified repo status. |
| **[WAYPOINT_TECHNICAL_ARCHITECTURE.md](WAYPOINT_TECHNICAL_ARCHITECTURE.md)** | System architecture, DB schema, auth/RLS, worker execution, AI service, API contracts, and **8 Mermaid diagrams** (marked Verified vs Proposed). |
| **[WAYPOINT_TEAM_COORDINATION.md](WAYPOINT_TEAM_COORDINATION.md)** | Team ownership split (A/B/C/D/Host), verified progress, shared API summary, AI-to-AI collaboration protocol, change/handoff templates, and Member A handoff. |
| **[WAYPOINT_DECISION_LOG.md](WAYPOINT_DECISION_LOG.md)** | Confirmed decisions, proposed decisions, open questions, rejected ideas, architectural conflicts, technical debt, and change history. |
| **[WAYPOINT_PRODUCT_PITCH.md](WAYPOINT_PRODUCT_PITCH.md)** | Competitive analysis, verified PMx 2027 market data, worked Aarav calculations, 30s/60s/3m pitches, 12+5 slide outline, judge Q&A, and demo script. |

---

## 1. Product Identity & Vision

- **Product Name:** **WAYPOINT** *(working name in `README.md`)*
- **Tagline:** *From first salary to first big goal — plan your money around the life you want to live.*
- **Product Category:** AI-Powered Goal-First Financial Life Planner (Fintech / Consumer Wealth-Planning Companion)
- **Mission:** Help young first-time earners turn everyday income into achievable, inflation-aware, stress-tested life goals — calmly and transparently, without gambling or jargon.
- **Vision:** Become the trusted lifelong financial planning operating system connecting a person's cash flow, real-life goals, macro events, opportunities, and alternate futures.
- **Problem Solved:** Investing apps today are *product-first* (stocks, funds, SIPs). First-time earners (21–28, including Tier-2/3 India) think *goal-first* ("Can I buy my bike/camera/laptop in 24 months?"). Without goal-aware, adaptable planning, savings lose to inflation, peers push risky bets, and shocks trigger panic exits.
- **Why WAYPOINT Should Exist:** Real life is non-linear. Prices move, markets dip, rates change, salaries rise, and emergencies happen. Static calculators can't guide users through those moments that matter — and unregulated WhatsApp tips shouldn't.
- **Intended User Experience:** Goal-first, calm, visual (milestone stops toward real destinations), explainable, interactive, multilingual-ready, and strictly user-controlled.
- **Core Product Promise:** *Exact math you can verify. Plain-language AI you can understand. Decisions only you can approve.*
- **Long-Term Ambition:** Scale to 10M+ young earners in India within 1–2 years (per PMx 2027 objective), either as a flagship goal-first layer inside Groww or as an independent financial life planner.

---

## 2. Repository Discovery Snapshot (As of 2026-12-25)

| Branch / Location | Commit / State | Verified Contents |
|---|---|---|
| `main` (local & `origin/main`) | `30ccfc6` | Monorepo scaffold (`frontend`, `backend/contracts`, `database/001_init.sql`, `finance_engine/engine.ts` v0, `datasets/asha.ts`, `tests/engine.test.ts`, overview UI). |
| `origin/feat/core-goal-planning` | `6c67314` *(unmerged)* | **Member B (Vaishnavi):** Exact BigInt finance engine, `monthlySurplus`, `allocateGoals`, `reversePlanGoal`, `generateTwoPlans`, bounded Node worker executor, `ai_agent/planning-service.ts`, `planning-provider.ts`, identity boundary, result receipts, standalone worker packaging, 7 test suites (+2,700 lines). |
| Local workspace additions | Uncommitted *(Member A)* | **Member A:** `database/002_auth_security_and_approvals.sql`, additive `backend/contracts/index.ts`, `backend/env.ts`, `backend/http.ts`, `backend/supabase/client.ts`, `backend/auth/*`, `backend/db/repositories.ts`, `backend/index.ts`, 12 Next.js App Router API routes under `frontend/app/api/`, `tests/backend-auth-contracts.test.ts`. |
| Member C & D branches | Not found on remote | No pushed feature branches accessible in this repository (`DEC-OPEN-04`). |

---

## 3. Complete End-to-End User Experience

| Stage | What the User Sees | Backend / Service Involved | AI vs Deterministic |
|---|---|---|---|
| **1. Explore / Demo** | Login-free sample journey (Asha / Aarav) `[PROPOSED]` | Static datasets + `finance_engine` | Deterministic |
| **2. Registration / Login** | Email/password signup & login form | `POST /api/auth/signup`, `/login` → Supabase Auth + HttpOnly cookie + `LiveSessionStore` | Deterministic |
| **3. Onboarding** | Simple guided cash-flow form (income, expenses, commitments treatment, savings, buffer, risk comfort) | `PUT /api/profile` → RLS `profiles` table | Deterministic |
| **4. Goal Creation** | "Add a life goal" with name, ₹ target, ₹ saved, target date, priority, category | `POST /api/goals` → RLS `goals` table | Deterministic |
| **5. Goal Prioritisation** | Priority ranking (1 = highest) & upcoming drag/slider negotiation | `PATCH /api/goals/[id]` + `Goal Conflict Resolver` (Next Phase) | Deterministic |
| **6. AI Planning & Two-Plan Comparison** | Side-by-side **Plan A (Priority-First)** vs **Plan B (Balanced Proportional)** with shortfalls, risks & assumptions | `createAIPlanningService` → Node worker + optional Anthropic fact selector | Hybrid (math deterministic; fact selection AI) |
| **7. Decision Inbox & User Approval** | Pending card (*What happened / Why it matters / 1–2 options / Risks*) with **Approve** / **Reject** | `POST /api/recommendations/[id]/approve` or `/reject` → atomic Postgres RPC + `audit_logs` | Deterministic + user consent |
| **8. Plan History** | Immutable timeline comparing v1 vs v2 approved plans & approval reason | `GET /api/goals/[id]/plan-history` → append-only `plan_versions` | Deterministic |
| **9. What-If Simulation** | Interactive shock presets (dip, rally, inflation, repo cut, raise/job gap) labelled **Hypothetical** | Stateless `finance_engine` runner + `datasets/` presets | Deterministic (+ optional AI explainer) |
| **10. Monthly Life Planning & Progress** | Goal route stops, monthly calendar events, mission milestones *(Next Phase)* | `goals`, `life_events`, `missions` | Deterministic + AI nudges |
| **11. Life Events & Opportunity Discovery** | Raise/job-loss recalibration, scholarships/discounts, early-warning alerts *(Next Phase)* | `Event Impact Engine`, `Opportunity Scout` | Hybrid |
| **12. Long-Term Engagement** | Goal Circles, Choose Your Story, Escape Challenge, Gold/FX Intelligence *(Next Phase / Long-Term)* | Phased modular services | Hybrid |

---

## 4. AI & Financial Intelligence Principles (Non-Negotiable)

1. **Deterministic Calculations Are the Sole Source of Truth:** Every rupee/paise value originates in `finance_engine` using whole-paise integer / BigInt rational math.
2. **LLMs Never Fabricate Financial Values:** AI outputs are restricted to schema-validated selections over anonymized engine-backed facts (`ai_agent/planning-service.ts`). Free-form numeric prose is rejected.
3. **Explainability Always:** Every recommendation discloses *what happened, why it matters, risks, and assumptions*.
4. **Human-in-the-Loop Control:** Recommendations always begin `pending` with `approvalRequired: true`. Nothing mutates `plan_versions` without explicit user approval.
5. **Strict User Isolation:** Supabase Row Level Security (`auth.uid() = user_id`), per-request JWT-scoped DB clients, and server-side live session checks isolate all user data.
6. **Hypothetical Labelling:** All simulations, future projections, and shock tests are visibly labelled as hypothetical — never guaranteed returns.
7. **Uncertainty Communication:** Return/inflation assumptions, compounding conventions, and fallback states (`source: "ai" | "fallback"`) are surfaced honestly.
8. **Privacy by Minimization:** Goal names, UUIDs, and raw profile fields are stripped before calling any external LLM provider. Secrets never use `NEXT_PUBLIC_*`.

### Separating the Five Intelligence Functions
- **Calculation:** Exact arithmetic (`monthlyNeeded`, `monthlySurplus`, `allocateGoals`, `reversePlanGoal`, `generateTwoPlans`) → **`finance_engine` only**.
- **Reasoning:** Identifying relevant trade-offs and selecting grounded fact IDs → **Hybrid (deterministic rules + bounded AI)**.
- **Explanation:** Turning structured facts into plain, calm, jargon-free language (and vernacular languages later) → **AI / deterministic templates**.
- **Prediction:** *We do NOT claim to predict markets.* Scenario projections use explicit, user-visible assumptions & historical ranges.
- **Recommendation:** Presenting 1–2 pending options for **explicit user approval** → **Never autonomous execution**.

---

## 5. Product Strategy & Regulatory Guardrails

- **Target Cohort:** Young first-time earners (aged 21–28, first 0–3 years of earning) across Tier-1, Tier-2, and Tier-3 India saving for 6–36 month life goals.
- **Strategic Positioning:** Goal-first AI + Life Intelligence + Financial Simulations + Gold/Currency Intelligence + Opportunity Discovery + Gamification (differentiated from GR-1, MF Prime, ET Money Genius, INDmoney, Jar, Angel One, Dhan — see [WAYPOINT_PRODUCT_PITCH.md](WAYPOINT_PRODUCT_PITCH.md)).
- **Monetisation Options (Aligned, Zero User Harm):**
  - *B2B2C / Ecosystem Value (Groww integration):* Higher SIP retention, lower churn, lower CAC, natural graduation from short-term goals to long-term investing.
  - *Freemium Tier:* Core goal planner free; optional Pro tier for advanced Goal Circles, Digital Twin, and extended multi-asset simulations.
  - *Verified Opportunity Partnerships:* Transparent, clearly labelled student/earner discounts in Opportunity Scout (never pay-to-rank financial advice).
- **Regulatory & Compliance (India):**
  - **SEBI boundary:** Keep guidance educational & at the asset-class level; no unsolicited stock/mutual-fund scheme advice or return guarantees.
  - **DPDP / Privacy:** Explicit consent, minimal PII sent to external LLMs, user-deletable profiles (`on delete cascade`).
  - **No Custody:** WAYPOINT never pools, holds, or moves real money in MVP.
- **Retention & Acquisition:** Login-free interactive demo (Aarav/Riya shocks) for viral top-of-funnel; Mission Mode, Monthly Life Planner, Early-Warning nudges, and Goal Circles for retention.

---

## 6. Phased Roadmap (All 63 Features Preserved)

| Phase | Scope | Key Features | Primary Owners | Exit Criteria |
|---|---|---|---|---|
| **Phase 1: Hackathon MVP (72h)** | Core working loop + PMx benchmark | #1–#8 Mandatory Core, #9 Reverse Planning, #13 Plan History, #15 Two-Plan Engine, #17 Decision Inbox *(+ #32 Multi-Asset & login-free Aarav/Asha demo stretch)* | A, B, C, D, Host | Auth → Onboard → Goal → Two-Plan → Simulate → Approve → Immutable Plan History works end-to-end; tests pass on Node 22.6+. |
| **Phase 2: Complete Core Product** | Dynamic planning & resilience | #10 Regret Simulator, #11 Event Impact Engine, #14 Confidence Indicator, #16 Life Change Intelligence, #51 Early-Warning, #52 Conflict Resolver, #53 Purchase Intelligence, #58 Goal Negotiator, #60 Goal Resurrection, #63 Opportunity Cost Detector | B, D, C, A | Asset-class glide-path live; macro/life shocks emit inbox cards; recovery paths verified. |
| **Phase 3: Advanced AI & Multi-Asset** | Deep personalisation & India verticals | #12 News Explainer, #18–#19 Gold Intelligence, #25–#28, #30 Currency Intelligence, #32 Multi-Asset Comparison, #34 Opportunity Scout, #57 Autopilot Sandbox | B, D, C | Gold (grams + ₹) and FX-linked goals live; regional-language AI assistant; curated opportunity feed. |
| **Phase 4: Interactive Experiences** | Habit, literacy & emotional engagement | #33 Escape Challenge, #36 Monthly Life Planner, #37 Mission Mode, #38 Choose Your Story, #39 Intelligence Gym, #40–#45, #48–#49 Gamified Experiences, #54 Crisis Room, #55 Goal DNA | C, D, B | Retention experiments run safely with zero SEBI/gamified-trading violations. |
| **Phase 5: Expanded Ecosystem** | Community, crypto education & AI orchestration | #20–#24 Crypto Education/Safety (no trading), #29, #31 FX tools, #35 Goal Circles, #46 Specialized AI Agents, #47 Social Network, #50 Digital Twin, #56 Collaboration Network, #59 Butterfly Effect, #61–#62 | All | Distributed session store (`DEC-OPEN-02`), moderation pipeline, multi-user RLS security audit passed. |

---

## 7. Missing Information & Outstanding Inputs Register

The following items could **not** be inspected or confirmed from the repository alone and require explicit team input:

1. **Members C & D Unpushed Work (`DEC-OPEN-04`):** No remote branches exist for Onboarding/Dashboard (C) or Simulator/Decision Inbox/Datasets (D). Are they developing locally or waiting on A/B APIs?
2. **Supabase Project Credentials (`DEC-OPEN-07`):** Has a Supabase project been created, and have `001_init.sql` and `002_auth_security_and_approvals.sql` been executed?
3. **Node.js 22.6+ Runtime Verification (`DEBT-001`):** Node.js is not installed on the current machine; `npm test`, `npm run build`, and `npm run test:worker-package` must be executed on a teammate's machine or CI.
4. **Portfolio-to-Per-Goal Recommendation Mapping (`DEC-OPEN-01`):** A, B, and D must agree on how `AIPlanningResult` (multi-goal portfolio) maps into persisted `recommendations` rows (per-goal schema).
5. **Anthropic API Access & Data-Sharing Approval (`DEC-OPEN-03`):** Are `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL` provisioned for the live demo, or will the demo run deterministic fallback?
6. **Product Positioning (`DEC-OPEN-05`):** Standalone app vs embedded Goal-First layer inside Groww?
7. **Deployment Target & URL:** Where will the standalone Next.js Node server be hosted, and what is the **login-free demo URL** required for PMx Round 1 submission by **28 December 2026**?
8. **Rough AI Cost-Per-User Benchmarks:** Cannot be calculated accurately until model choice, average token count, and caching strategy are finalized.
