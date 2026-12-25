# WAYPOINT — Complete 63-Feature Catalog

> **Single Source of Truth:** [WAYPOINT_MASTER_CONTEXT.md](WAYPOINT_MASTER_CONTEXT.md)  
> **Related Docs:** [Architecture](WAYPOINT_TECHNICAL_ARCHITECTURE.md) · [Team Coordination](WAYPOINT_TEAM_COORDINATION.md) · [Decision Log](WAYPOINT_DECISION_LOG.md) · [Product Pitch](WAYPOINT_PRODUCT_PITCH.md)  
> **Constraint:** 4 members | 72 hours. Build the mandatory core first, select standout extras for the MVP, and preserve every remaining concept for phased development.

---

## Status Legend

- **Implemented (`main`):** Present and working on `main` branch.
- **Implemented (`feat/core-goal-planning`):** Built by Member B on remote branch `origin/feat/core-goal-planning` (commit `6c67314`); not yet merged into `main`.
- **Implemented (Member A — Local):** Created in this workspace inside `backend/`, `database/002_auth_security_and_approvals.sql`, `frontend/app/api/`, and `tests/backend-auth-contracts.test.ts` (unverified at runtime here because Node.js is not installed in this environment).
- **Partial / Prototype:** Minimal foundation exists (e.g., sample-data UI or schema stub), not complete end-to-end.
- **Planned:** Not yet implemented in any inspected branch.

## Classification Legend

- **MVP (Hackathon Core):** Required to deliver a credible, end-to-end demo within 72 hours.
- **Next Phase (v1.1–v1.5):** High-value standout features immediately following the MVP.
- **Long-Term (v2+):** Expanded ecosystem, advanced simulations, and gamified experiences.

---

## How the 9 Selected Priority Concepts Form One Coherent Product

WAYPOINT unites nine flagship concepts into a single **Plan → Test → Decide → Act → Learn** loop:

1. **Goal-first AI Financial Planning** (#3) establishes the deterministic, inflation-adjusted baseline plan for every goal.
2. **Reverse Financial Planning** (#9) turns the question around for first-time earners: *"Given what I can actually save each month, what can I afford and by when?"*
3. **Monthly Life Planner** (#36) grounds numbers in real life (festivals, rent deposits, trips, exams) rather than sterile spreadsheets.
4. **Financial Regret Simulator** (#10) quantifies the cost of impulsive choices *before* the user commits money.
5. **Financial Future — Choose Your Story** (#38) turns abstract risk/return trade-offs into interactive branching futures.
6. **Personal Opportunity Scout** (#34) reduces the goal gap from the *income/savings side* (scholarships, discounts, grants) rather than forcing risky investments.
7. **Goal Circles** (#35) brings real-world accountability to shared goals (family weddings, group trips, flat deposits).
8. **Real-Life Mission Mode** (#37) translates long 6–36 month plans into motivating monthly milestones.
9. **Financial Escape Challenge** (#33) safely rehearses market dips, job losses, and inflation shocks before they happen in real life.

Together, they move a user from *"I want a bike/camera/laptop"* to *"I have a living, stress-tested plan that adapts to my life."*

---

## Master Summary Index (All 63 Features)

| # | Feature Name | Category | Phase | Complexity | Repo Status | Primary Owner |
|---|---|---|---|---|---|---|
| 1 | Onboarding | Mandatory Core | MVP | Medium | Partial (backend API ready; UI pending) | C (UI) / A (API) |
| 2 | Goal Creation | Mandatory Core | MVP | Low–Medium | Partial (backend API ready; UI pending) | C (UI) / A (API) |
| 3 | AI Financial Planning | Mandatory Core | MVP | High | Implemented (`feat/core-goal-planning`) | B |
| 4 | Goal Dashboard | Mandatory Core | MVP | Medium | Partial (overview prototype on `main`) | C |
| 5 | Smart Allocation | Mandatory Core | MVP | High | Implemented (`feat/core-goal-planning`) | B |
| 6 | What-If Simulator | Mandatory Core | MVP | Medium | Planned | D |
| 7 | AI Assistant | Mandatory Core | MVP | Medium–High | Partial (fact-grounded reasoner on Member B branch; chat UI pending) | B (service) / C (UI) |
| 8 | User Approval | Mandatory Core | MVP | Medium | Partial (DB RPC + API ready; UI pending) | A (DB/API) / D (UI) |
| 9 | Reverse Planning | Financial Intelligence | MVP / Next | Medium | Implemented (`feat/core-goal-planning` engine fn) | B |
| 10 | Regret Simulator | Financial Intelligence | Next Phase | Medium | Planned | D / B |
| 11 | Event Impact Engine | Financial Intelligence | Next Phase | High | Planned | B / D |
| 12 | News Explainer | Financial Intelligence | Next Phase | Medium | Planned | B |
| 13 | Plan History | Financial Intelligence | MVP | Low–Medium | Partial (DB + API ready; UI pending) | A (DB/API) / C (UI) |
| 14 | Confidence Indicator | Financial Intelligence | Next Phase | Medium | Planned | B |
| 15 | Two-Plan Engine | Financial Intelligence | MVP | Medium | Implemented (`feat/core-goal-planning`) | B |
| 16 | Life Change Intelligence | Financial Intelligence | Next Phase | High | Planned | B / D |
| 17 | Decision Inbox | Financial Intelligence | MVP | Medium | Partial (DB + API ready; UI pending) | D (UI) / A (DB/API) |
| 18 | Gold Planner | Gold Intelligence | Next Phase | Medium | Planned | B / D |
| 19 | Gold Goal Tracker | Gold Intelligence | Next Phase | Low–Medium | Planned | C / B / D |
| 20 | Bitcoin Analysis | Crypto Intelligence | Long-Term | Medium | Planned | D / B |
| 21 | Crypto Simulator | Crypto Intelligence | Long-Term | Medium | Planned | D |
| 22 | Crypto Explainer | Crypto Intelligence | Long-Term | Low | Planned | B / C |
| 23 | Crypto Exposure Monitor | Crypto Intelligence | Long-Term | Medium | Planned | B |
| 24 | Scam Awareness | Crypto Intelligence | Long-Term | Low–Medium | Planned | B / C |
| 25 | Currency Converter | Currency Intelligence | Next Phase | Low | Planned | D / C |
| 26 | Historical Analysis | Currency Intelligence | Next Phase | Medium | Planned | D |
| 27 | Currency Simulator | Currency Intelligence | Next Phase | Medium | Planned | D / B |
| 28 | International Purchase Planner | Currency Intelligence | Next Phase | Medium | Planned | B / D |
| 29 | Currency Exposure Monitor | Currency Intelligence | Long-Term | Medium | Planned | B |
| 30 | Currency Goal Impact | Currency Intelligence | Next Phase | Medium | Planned | B |
| 31 | Currency Visualiser | Currency Intelligence | Long-Term | Medium | Planned | C / D |
| 32 | Multi-Asset Comparison | Multi-Asset Intelligence | Next Phase | Medium | Planned | B / D |
| 33 | Financial Escape Challenge | Gamification & Experiences | Next Phase | Medium | Planned | D / C |
| 34 | Opportunity Scout | Gamification & Experiences | Next Phase | Medium–High | Planned | B / D |
| 35 | Goal Circles | Gamification & Experiences | Long-Term | High | Planned | A / C |
| 36 | Monthly Life Planner | Gamification & Experiences | Next Phase | Medium | Planned | C / B |
| 37 | Mission Mode | Gamification & Experiences | Next Phase | Medium | Planned | C / D |
| 38 | Choose Your Story | Gamification & Experiences | Next Phase | Medium | Planned | D / C |
| 39 | Financial Intelligence Gym | Gamification & Experiences | Long-Term | Medium | Planned | C / B |
| 40 | Money World | Other Innovative Ideas | Long-Term | High | Planned | C |
| 41 | Money Detective | Other Innovative Ideas | Long-Term | Medium–High | Planned | D / C |
| 42 | Financial Multiverse | Other Innovative Ideas | Long-Term | High | Planned | D / B |
| 43 | Finance Characters | Other Innovative Ideas | Long-Term | Low–Medium | Planned | C |
| 44 | Finance x Netflix | Other Innovative Ideas | Long-Term | High | Planned | C / B |
| 45 | Finance x Escape Rooms | Other Innovative Ideas | Long-Term | High | Planned | D / C |
| 46 | AI Agents | Other Innovative Ideas | Long-Term | Very High | Planned | B |
| 47 | Finance Social Network | Other Innovative Ideas | Long-Term | Very High | Planned | A / C |
| 48 | Finance x Gaming | Other Innovative Ideas | Long-Term | High | Planned | C |
| 49 | Financial Time Machine | Other Innovative Ideas | Long-Term | Medium | Planned | D / B |
| 50 | Goal Digital Twin | Other Innovative Ideas | Long-Term | High | Planned | B / C |
| 51 | Early-Warning System | Other Innovative Ideas | Next Phase | Medium | Planned | B / A |
| 52 | Goal Conflict Resolver | Other Innovative Ideas | Next Phase | Medium–High | Planned | B |
| 53 | Purchase Intelligence | Other Innovative Ideas | Next Phase | Medium | Planned | B / D |
| 54 | Financial Crisis Room | Other Innovative Ideas | Long-Term | High | Planned | D / B |
| 55 | Goal DNA | Other Innovative Ideas | Long-Term | Medium | Planned | B |
| 56 | Goal Collaboration Network | Other Innovative Ideas | Long-Term | Very High | Planned | A / C |
| 57 | Autopilot Sandbox | Other Innovative Ideas | Next Phase | Medium–High | Planned | D / B |
| 58 | Goal Negotiator | Other Innovative Ideas | Next Phase | Medium | Planned | B / C |
| 59 | Financial Butterfly Effect | Other Innovative Ideas | Long-Term | Medium–High | Planned | D / B |
| 60 | Goal Resurrection | Other Innovative Ideas | Next Phase | Medium | Planned | B |
| 61 | Goal Substitution | Other Innovative Ideas | Long-Term | Medium | Planned | B / C |
| 62 | Financial Shockwave | Other Innovative Ideas | Long-Term | High | Planned | D / B |
| 63 | Opportunity Cost Detector | Other Innovative Ideas | Next Phase | Low–Medium | Planned | B / D |

---

## Detailed Feature Specifications (1–63)

### Section 1: Mandatory Core

#### 1. Onboarding
- **Description:** Understand user's income, expenses, commitments, savings, emergency buffer, age, language preference, and risk comfort.
- **Problem Solved:** Generic calculators start without knowing real cash-flow capacity or whether commitments are already inside expenses.
- **Intended User:** First-time earners (aged 21–28) setting up WAYPOINT for the first time.
- **User Journey:** Sign up → Enter age, monthly income, expenses, commitments (with explicit `commitmentsTreatment`), savings, emergency buffer, risk comfort → Submit → Backend validates & persists profile → Dashboard unlocks.
- **Expected Inputs:** `age`, `income`, `expenses`, `commitments`, `savings`, `buffer`, `riskComfort`, `commitmentsTreatment`, `monthlyBufferContribution`, `preferredLanguage` (money in whole paise).
- **Expected Outputs:** Saved `ProfileRecord`; unlocked planning eligibility.
- **AI Involvement:** None required for MVP (optional natural-language parsing in Next Phase).
- **Deterministic Calculation Requirements:** Strict Zod validation of integer paise; explicit `commitmentsTreatment` prevents double-counting EMIs/rent.
- **Dependencies:** Auth (`/api/auth/*`), Profile API (`/api/profile`), Supabase `profiles` table.
- **Related Features:** #2 Goal Creation, #3 AI Financial Planning, #55 Goal DNA.
- **Potential Technical Architecture:** Next.js form UI (Member C) → `PUT /api/profile` (Member A) → RLS-protected `profiles` table.
- **User Value:** Critical (foundation for personalisation). **Complexity:** Medium.
- **Risks:** User confusion between `expenses` vs `commitments`, or rupee vs paise conversion bugs on client.
- **Classification:** MVP. **Implementation Status:** Partial — backend contract, migration, and `GET/PUT /api/profile` implemented by Member A; onboarding UI screens pending (Member C).

#### 2. Goal Creation
- **Description:** Set concrete life goals with target amounts (today's cost), saved amounts, deadlines, priority, and category.
- **Problem Solved:** Product-first apps ask "Which SIP?" instead of "Camera by March 2029 for ₹80,000."
- **Intended User:** All WAYPOINT users.
- **User Journey:** Click "Add Goal" → Enter name, target (₹ converted to paise), current saved, target date, priority, category → Save → Appears on dashboard sorted by priority.
- **Expected Inputs:** `name`, `target`, `saved`, `targetDate`, `priority`, `category`, `status`.
- **Expected Outputs:** Persisted `GoalRecord` with UUID.
- **AI Involvement:** Optional later (natural-language goal extraction); MVP uses structured forms.
- **Deterministic Calculation Requirements:** Target > 0 paise, saved ≥ 0 paise, valid ISO date, priority ≥ 1.
- **Dependencies:** Auth, `goals` table, `/api/goals` and `/api/goals/[id]`.
- **Related Features:** #3 AI Financial Planning, #4 Goal Dashboard, #52 Goal Conflict Resolver.
- **Potential Technical Architecture:** Member C modal/form → Member A REST API → Supabase RLS `goals` table.
- **User Value:** Critical. **Complexity:** Low–Medium.
- **Risks:** Unrealistic deadlines (<1 month or >1,200 months rejected by planning engine).
- **Classification:** MVP. **Implementation Status:** Partial — Member A DB + CRUD APIs built; UI form pending (Member C).

#### 3. AI Financial Planning
- **Description:** Generate personalised, inflation-adjusted goal-based plans with grounded explanations and risk statements.
- **Problem Solved:** Users don't know how much to save monthly or how to trade off multiple goals safely.
- **Intended User:** Authenticated users with a profile and ≥1 goal.
- **User Journey:** Request plan → Server authenticates via Member A verifier → Bounded Node worker runs exact BigInt finance math → Optional Anthropic provider selects fact IDs → Validated result + receipt returned → Pending recommendation created.
- **Expected Inputs:** `AIPlanningInput` (`profile`, `goals[]`, `asOfDate`, `assumptions`, `commitmentsTreatment`, `monthlyBufferContribution`).
- **Expected Outputs:** `AIPlanningResult` (`cashFlow`, `plans`, `explanations`, `recommendation` always `pending`, `approvalRequired: true`).
- **AI Involvement:** Fact selection & structured preference suggestion only; zero arithmetic or free-form prose accepted. Deterministic fallback when provider absent/fails.
- **Deterministic Calculation Requirements:** Exact rational BigInt arithmetic in `finance_engine/engine.ts` (nominal annual return / 12 monthly compounding; effective annual inflation).
- **Dependencies:** Member A `PlanningAuthenticationVerifier`, Member B `planning-service.ts`, `planning-executor.ts`, `planning.worker.mjs`, `ANTHROPIC_API_KEY` + `ANTHROPIC_MODEL` (optional).
- **Related Features:** #5 Smart Allocation, #15 Two-Plan Engine, #8 User Approval, #17 Decision Inbox.
- **Potential Technical Architecture:** Next.js server route → `createAIPlanningService` → Node worker thread → Anthropic Messages API (optional, bounded 65 KB response).
- **User Value:** Critical (core differentiator). **Complexity:** High.
- **Risks:** Unmerged branch (`feat/core-goal-planning`); Node 22.6+ required; provider data-sharing review needed.
- **Classification:** MVP. **Implementation Status:** Implemented on `origin/feat/core-goal-planning` (`6c67314`); API route wiring and merge to `main` pending.

#### 4. Goal Dashboard
- **Description:** Visual tracking of goals, required monthly savings, progress timeline, and affordability status (`comfortable`, `tight`, `not_feasible`).
- **Problem Solved:** Spreadsheets and brokerage holdings don't show whether a real-life goal is on track.
- **Intended User:** All users returning to check progress.
- **User Journey:** Log in → Dashboard loads profile, goals, active plan, and pending inbox count → Shows timeline bars, monthly total, status tags.
- **Expected Inputs:** `ProfileRecord`, `GoalRecord[]`, latest `PlanVersionRecord` / live `AIPlanningResult`.
- **Expected Outputs:** Interactive visual dashboard with rupee-formatted displays.
- **AI Involvement:** Surfaces grounded AI summaries when plans exist.
- **Deterministic Calculation Requirements:** Calls `planGoals` / `generateTwoPlans` (or displays persisted approved `plan_versions`).
- **Dependencies:** Member A APIs, Member B engine, Member C UI.
- **Related Features:** #2 Goal Creation, #13 Plan History, #51 Early-Warning System.
- **Potential Technical Architecture:** Next.js App Router page + responsive CSS.
- **User Value:** Critical. **Complexity:** Medium.
- **Risks:** `frontend/app/page.tsx` currently uses hardcoded `datasets/asha.ts` sample data with 0% return/inflation.
- **Classification:** MVP. **Implementation Status:** Partial — sample-data overview screen exists on `main`.

#### 5. Smart Allocation
- **Description:** Allocate available monthly surplus across goals (priority-first and balanced-proportional) and adapt allocations when conditions change.
- **Problem Solved:** Users with multiple goals either starve urgent goals or fail to adjust when surplus or prices shift.
- **Intended User:** Users with 2+ competing goals or changing conditions.
- **User Journey:** Engine computes `monthlySurplus`, required monthly per goal, applies policy (`priority_first` or `balanced_proportional`), reports funded/partially funded/unfunded status and shortfall.
- **Expected Inputs:** `GoalInput[]`, signed `surplus`, `Assumptions`, `AllocationPolicy`.
- **Expected Outputs:** `GoalAllocation[]` and portfolio `totals`.
- **AI Involvement:** None in calculation; AI only explains trade-offs from fact catalog.
- **Deterministic Calculation Requirements:** Largest-remainder rounding to exact whole paise; never allocates negative surplus.
- **Dependencies:** `finance_engine/engine.ts`.
- **Related Features:** #15 Two-Plan Engine, #52 Goal Conflict Resolver, #6 What-If Simulator.
- **Potential Technical Architecture:** Pure functions in `finance_engine/engine.ts` + worker executor.
- **User Value:** Critical. **Complexity:** High.
- **Risks:** Asset-class glide-path allocation (Savings/Debt/Equity/Gold %) described in PMx PDF is NOT yet coded in `engine.ts` (currently allocates *monthly surplus across goals*, not *across asset classes*).
- **Classification:** MVP. **Implementation Status:** Implemented on `origin/feat/core-goal-planning` for *cross-goal surplus allocation*. Asset-class split logic is **Planned**.

#### 6. What-If Simulator
- **Description:** Test hypothetical financial situations (market dip/rally, inflation shock, repo rate cut, raise/job loss, delayed date, changed contribution).
- **Problem Solved:** Users freeze or panic during shocks because they cannot preview outcomes safely.
- **Intended User:** All users evaluating decisions or stress-testing goals.
- **User Journey:** Open simulator → Choose preset shock (e.g., "-15% equity dip at M18") or drag sliders → View before/after monthly requirement, shortfall, and recovery options (clearly labelled **Hypothetical**).
- **Expected Inputs:** Baseline goal/profile/plan + shock delta parameters.
- **Expected Outputs:** Baseline vs simulated comparison (delta monthly, delta target, feasibility status).
- **AI Involvement:** Optional plain-language summary of delta facts.
- **Deterministic Calculation Requirements:** Must reuse `finance_engine` pure functions; zero side effects on saved DB records unless user explicitly applies/approves.
- **Dependencies:** `finance_engine`, `datasets/` scenario presets, Member D UI.
- **Related Features:** #10 Regret Simulator, #11 Event Impact Engine, #57 Autopilot Sandbox.
- **Potential Technical Architecture:** Client/server call to stateless simulation API using `finance_engine` + `datasets/`.
- **User Value:** High (headline demo feature). **Complexity:** Medium.
- **Risks:** Unclear labelling could make hypothetical projections look like promised returns.
- **Classification:** MVP. **Implementation Status:** Planned (only `datasets/asha.ts` exists).

#### 7. AI Assistant
- **Description:** Answer personalised financial questions grounded in the user's actual goals, surplus, and engine outputs, supporting regional languages over time.
- **Problem Solved:** First-time earners rely on WhatsApp forwards and finfluencers for basic questions.
- **Intended User:** All users seeking plain-language clarity.
- **User Journey:** Ask question → Backend injects user's verified engine facts (anonymized for LLM) → Returns explainable answer citing assumptions + SEBI educational disclaimer.
- **Expected Inputs:** User question + authenticated context + engine-computed facts.
- **Expected Outputs:** Grounded explanation, uncertainty note, zero fabricated figures.
- **AI Involvement:** High (natural language understanding & fact-grounded response).
- **Deterministic Calculation Requirements:** Every rupee figure must originate from `finance_engine`.
- **Dependencies:** Member B AI service, Member A auth, Member C chat drawer/panel.
- **Related Features:** #12 News Explainer, #14 Confidence Indicator, #46 AI Agents.
- **Potential Technical Architecture:** Server-side Anthropic Messages API with strict fact-ID grounding and timeout/byte bounds.
- **User Value:** High. **Complexity:** Medium–High.
- **Risks:** Hallucination, unauthorized advice (SEBI compliance), latency/cost per user.
- **Classification:** MVP (fact-grounded explanations in plan flow) / Next Phase (open conversational Q&A). **Implementation Status:** Partial — fact-grounded plan reasoner exists on `origin/feat/core-goal-planning`; interactive Q&A chat UI is **Planned**.

#### 8. User Approval
- **Description:** Explicit approve/reject consent flow before any AI recommendation modifies a user's active plan version.
- **Problem Solved:** Protects users and aligns with India's regulatory reality (AI assists, never executes unilaterally).
- **Intended User:** Authenticated users reviewing pending recommendations.
- **User Journey:** View recommendation in Decision Inbox → Inspect "What happened / Why it matters / Options / Risks / Assumptions" → Click Approve (option 0 or 1) or Reject with optional reason → DB atomically updates status, appends `plan_versions` on approve, logs audit entry.
- **Expected Inputs:** `recommendationId`, `optionIndex` (0 or 1), optional `reason`.
- **Expected Outputs:** Updated `RecommendationRecord`, new `PlanVersionRecord` (on approve only), `audit_logs` entry.
- **AI Involvement:** None (strictly deterministic & user-controlled).
- **Deterministic Calculation Requirements:** Atomic state transition (`pending` → `approved` or `rejected` once; 409 Conflict if already decided).
- **Dependencies:** `database/002_auth_security_and_approvals.sql` RPCs (`approve_recommendation`, `reject_recommendation`), `/api/recommendations/[id]/approve|reject`, Member D Decision Inbox UI.
- **Related Features:** #13 Plan History, #17 Decision Inbox.
- **Potential Technical Architecture:** Postgres `SECURITY INVOKER` RPC + RLS + audit log.
- **User Value:** Critical (regulatory & trust backbone). **Complexity:** Medium.
- **Risks:** Mapping between Member B's portfolio `AIPlanningResult` and Member A/D's per-goal `Recommendation` contract needs team sign-off.
- **Classification:** MVP. **Implementation Status:** Partial — DB RPCs, backend repo, API routes, and contract tests created by Member A; UI approval screen pending (Member D).

---

### Section 2: Financial Intelligence

#### 9. Reverse Planning
- **Description:** Discover what goals are achievable (and their modeled status) based on the user's available monthly surplus, savings, and horizon.
- **Problem Solved:** Users often don't know where to start or set wildly unrealistic goals first.
- **Intended User:** First-time earners exploring what their salary can comfortably fund.
- **User Journey:** Enter surplus, horizon, and candidate goal → Engine returns `requiredMonthly`, `affordableMonthly`, `monthlyGap`, and status (`already_funded`, `achievable_within_horizon`, `partially_affordable`, `currently_unaffordable`).
- **Expected Inputs:** `GoalInput`, signed `surplus`, `Assumptions`.
- **Expected Outputs:** Reverse planning result object.
- **AI Involvement:** Optional suggestions of alternative target amounts/timelines (Next Phase).
- **Deterministic Calculation Requirements:** Exact BigInt `monthlyNeeded` + surplus cap in `reversePlanGoal`.
- **Dependencies:** `finance_engine/engine.ts`.
- **Related Features:** #2 Goal Creation, #61 Goal Substitution, #58 Goal Negotiator.
- **Potential Technical Architecture:** `reversePlanGoal` / `reversePlanGoalAsync` → API route → UI explorer.
- **User Value:** High (selected priority concept). **Complexity:** Medium.
- **Risks:** Multi-goal reverse discovery ("suggest 3 goals I can afford") is not yet built.
- **Classification:** MVP (engine function) / Next Phase (full goal-discovery UX). **Implementation Status:** Implemented on `origin/feat/core-goal-planning` (`reversePlanGoal` function); UI & API route pending.

#### 10. Regret Simulator
- **Description:** Explore quantified consequences of financial decisions (e.g., skipping 3 months of SIPs, buying a gadget on EMI, chasing a 20% return tip) before deciding.
- **Problem Solved:** Humans underestimate compounding delays and opportunity costs.
- **Intended User:** Young earners tempted by impulse purchases or risky bets.
- **User Journey:** Pick a tempting decision → Compare "If I do it" vs "If I stay on plan" → See extra months delayed or extra ₹/month required.
- **Expected Inputs:** Current goal plan + decision cost/delay/return shock.
- **Expected Outputs:** Side-by-side delay (months), rupee gap, and regret summary.
- **AI Involvement:** Plain-language framing without shaming the user.
- **Deterministic Calculation Requirements:** Reuses `finance_engine` delta calculations.
- **Dependencies:** #6 What-If Simulator, `finance_engine`.
- **Related Features:** #53 Purchase Intelligence, #59 Financial Butterfly Effect, #63 Opportunity Cost Detector.
- **Potential Technical Architecture:** Thin wrapper over What-If simulation service + preset scenarios.
- **User Value:** High (selected priority concept). **Complexity:** Medium.
- **Risks:** Tone must stay supportive and educational, never guilt-inducing.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 11. Event Impact Engine
- **Description:** Map macroeconomic events (inflation surge, RBI repo rate cut/hike, equity drawdown) directly to the user's active goals.
- **Problem Solved:** Users read headlines ("RBI cuts repo 50 bps") without knowing if it hurts their bike or rent goal.
- **Intended User:** Users with active goals affected by macro conditions.
- **User Journey:** Macro event registered → Engine re-runs impacted goals with adjusted return/inflation assumptions → Emits pending recommendation to Decision Inbox if threshold crossed.
- **Expected Inputs:** Macro event struct (`eventType`, `deltaRate`, `deltaInflation`, `equityShock`), user's goals & asset assumptions.
- **Expected Outputs:** Per-goal rupee impact + pending recommendation card.
- **AI Involvement:** Explains causal link in simple words.
- **Deterministic Calculation Requirements:** Pure engine recomputation with delta assumptions.
- **Dependencies:** #3 AI Financial Planning, #17 Decision Inbox, macro datasets (Member D).
- **Related Features:** #12 News Explainer, #62 Financial Shockwave, #51 Early-Warning System.
- **Potential Technical Architecture:** Scheduled/triggered evaluator + `recommendations` table.
- **User Value:** High. **Complexity:** High.
- **Risks:** Needs reliable macro data source vs curated dataset; avoid alert fatigue.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 12. News Explainer
- **Description:** Simplify financial news into jargon-free, goal-relevant summaries using AI.
- **Problem Solved:** Financial news is written for traders, not 23-year-olds saving for a laptop.
- **Intended User:** First-time earners building financial literacy.
- **User Journey:** Select headline or feed item → AI produces 3-bullet plain-language summary + "Does this affect your goals?" badge.
- **Expected Inputs:** News article text/metadata + user's goal categories.
- **Expected Outputs:** Simplified summary + optional link to #11 Event Impact Engine.
- **AI Involvement:** High (summarization & simplification).
- **Deterministic Calculation Requirements:** Numeric impacts only via #11 engine.
- **Dependencies:** News feed/dataset, LLM adapter.
- **Related Features:** #11 Event Impact Engine, #7 AI Assistant.
- **Potential Technical Architecture:** Cached server-side LLM summarizer to minimize per-user cost.
- **User Value:** Medium–High. **Complexity:** Medium.
- **Risks:** Stale/unreliable news sources; prompt injection from external article text.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 13. Plan History
- **Description:** Append-only timeline comparing previous and updated approved plans, including why each version changed.
- **Problem Solved:** Users lose trust if numbers change silently without a traceable history.
- **Intended User:** Returning users auditing past decisions.
- **User Journey:** Open a goal → View Plan History → Compare v1 vs v2 monthly amount, assumptions, and approval reason.
- **Expected Inputs:** `goalId`, authenticated `userId`.
- **Expected Outputs:** Ordered `PlanVersionRecord[]` (`version DESC`).
- **AI Involvement:** Optional diff summary (Next Phase).
- **Deterministic Calculation Requirements:** Monotonic `version` numbering locked via Postgres `FOR UPDATE` in `approve_recommendation` RPC.
- **Dependencies:** `plan_versions` table, `GET /api/goals/[id]/plan-history`.
- **Related Features:** #8 User Approval, #17 Decision Inbox.
- **Potential Technical Architecture:** Append-only RLS-enforced table (SELECT/INSERT only; UPDATE/DELETE denied).
- **User Value:** High. **Complexity:** Low–Medium.
- **Risks:** Diff viewer UI pending (Member C).
- **Classification:** MVP. **Implementation Status:** Partial — DB table, immutable RLS, RPC, and `GET /api/goals/[id]/plan-history` built by Member A; UI comparison view pending (Member C).

#### 14. Confidence Indicator
- **Description:** Show data reliability, assumption sensitivity, and uncertainty band alongside every plan or simulation.
- **Problem Solved:** Point estimates ("You will have ₹1,32,300") create false certainty.
- **Intended User:** All users reviewing AI plans.
- **User Journey:** Plan card displays badge (e.g., *High certainty: fixed assumptions* vs *Moderate: market-dependent*) + assumption tooltip.
- **Expected Inputs:** Return volatility band, assumption age, data source freshness, LLM fallback status.
- **Expected Outputs:** Structured confidence label, rationale, and low/base/high range.
- **AI Involvement:** None (deterministic rubric + plain-language note).
- **Deterministic Calculation Requirements:** Rule-based scoring using data source metadata and sensitivity deltas.
- **Dependencies:** `datasets/` metadata, `finance_engine`.
- **Related Features:** #3 AI Financial Planning, #6 What-If Simulator.
- **Potential Technical Architecture:** Deterministic scoring helper in `finance_engine`.
- **User Value:** High (regulatory & trust). **Complexity:** Medium.
- **Risks:** False precision if expressed as an arbitrary percentage without methodology.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 15. Two-Plan Engine
- **Description:** Generate and compare two suitable financial approaches side-by-side (`priority_first` vs `balanced_proportional`), gracefully collapsing to one option if both yield identical allocations.
- **Problem Solved:** Single answers hide trade-offs; 5 options overwhelm beginners.
- **Intended User:** Users with 2+ competing goals.
- **User Journey:** Request plan → Engine outputs Plan A (Priority-first) & Plan B (Balanced proportional) + per-goal rupee delta and `benefitsFrom` tag.
- **Expected Inputs:** `GoalInput[]`, signed `surplus`, `Assumptions`.
- **Expected Outputs:** `{ planA, planB, comparison, comparisonSummary }`.
- **AI Involvement:** Selects grounded comparison facts; never forces a second plan when identical.
- **Deterministic Calculation Requirements:** Largest-remainder rounding with exact tie-breaking by `goal.id`.
- **Dependencies:** `finance_engine/engine.ts`.
- **Related Features:** #5 Smart Allocation, #3 AI Financial Planning, #8 User Approval.
- **Potential Technical Architecture:** `generateTwoPlans` / `generateTwoPlansAsync`.
- **User Value:** High. **Complexity:** Medium.
- **Risks:** Needs UI cards wired to display comparison cleanly.
- **Classification:** MVP. **Implementation Status:** Implemented on `origin/feat/core-goal-planning`.

#### 16. Life Change Intelligence
- **Description:** Adapt plans to salary raises, bonuses, job losses, rent hikes, or new EMIs.
- **Problem Solved:** Static SIPs break the moment real life changes.
- **Intended User:** Young earners whose income or obligations shift frequently.
- **User Journey:** Report life event (e.g., "+20% raise" or "2-month job gap") → Engine recomputes surplus & goal impact → Creates pending recommendation in Decision Inbox.
- **Expected Inputs:** Event type, effective date, duration, income/expense delta.
- **Expected Outputs:** Revised cash flow, impacted goals, recovery/acceleration options.
- **AI Involvement:** Explains trade-offs (e.g., boost buffer vs accelerate goal).
- **Deterministic Calculation Requirements:** Recomputes `monthlySurplus` and `generateTwoPlans`.
- **Dependencies:** #1 Onboarding, #5 Smart Allocation, #17 Decision Inbox.
- **Related Features:** #6 What-If Simulator, #60 Goal Resurrection.
- **Potential Technical Architecture:** Event handler API → `finance_engine` → `recommendations` table.
- **User Value:** High. **Complexity:** High.
- **Risks:** Must never silently overwrite `profiles` income/expenses without user confirmation.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 17. Decision Inbox
- **Description:** Centralized inbox to review, compare, approve, or reject important financial recommendations (never burying changes in chat).
- **Problem Solved:** Actionable moments get lost in feeds or auto-applied without consent.
- **Intended User:** All authenticated users.
- **User Journey:** Open Inbox → Filter pending/approved/rejected → Inspect card (What happened / Why it matters / Options / Risks / Assumptions) → Approve or Reject.
- **Expected Inputs:** Filter (`status`, `goalId`), approval/rejection payloads.
- **Expected Outputs:** Filtered `RecommendationRecord[]` and atomic approval updates.
- **AI Involvement:** Populates grounded explanations via planning/event services.
- **Deterministic Calculation Requirements:** Strict state machine (`pending` → `approved` | `rejected`).
- **Dependencies:** Member A `/api/recommendations/*` + RPCs, Member D UI.
- **Related Features:** #8 User Approval, #13 Plan History, #11 Event Impact Engine.
- **Potential Technical Architecture:** Next.js inbox page (Member D) → Member A API routes → Postgres RPC.
- **User Value:** Critical. **Complexity:** Medium.
- **Risks:** Integration contract mapping between Member B's portfolio output and per-goal `Recommendation` schema is still an open decision (DEC-OPEN-01).
- **Classification:** MVP. **Implementation Status:** Partial — Member A DB schema, RLS, atomic RPCs, and API routes built; Member D UI pending.

---

### Section 3: Gold Intelligence

#### 18. Gold Planner
- **Description:** Analyse gold prices (historical INR/gram trends) and project future purchase costs (e.g., wedding jewellery, savings).
- **Problem Solved:** Indian families plan weddings and festive milestones in gold, not generic mutual funds.
- **Intended User:** Users planning wedding/festive/gold-linked goals.
- **User Journey:** Select gold goal → View INR/gram trend dataset → Project target cost for target date (including making charges option).
- **Expected Inputs:** Target grams or budget, target date, making-charge %, historical gold dataset.
- **Expected Outputs:** Projected INR cost range + monthly savings plan.
- **AI Involvement:** Explains price drivers & volatility context.
- **Deterministic Calculation Requirements:** Exact paise conversion per gram; explicit making-charge & GST handling.
- **Dependencies:** Curated gold price dataset (Member D), `finance_engine`.
- **Related Features:** #19 Gold Goal Tracker, #32 Multi-Asset Comparison.
- **Potential Technical Architecture:** Static/API dataset + pure calculation helper.
- **User Value:** Medium–High (strong India differentiation). **Complexity:** Medium.
- **Risks:** Live gold API licensing/rate limits; label static datasets clearly as historical/sample.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 19. Gold Goal Tracker
- **Description:** Track gold goals simultaneously in grams and rupees as prices fluctuate.
- **Problem Solved:** Rupee progress alone hides whether a user can still afford the same number of grams after a price rally.
- **Intended User:** Users saving for jewellery/gold milestones.
- **User Journey:** View goal card showing `grams accumulated / target grams` alongside `₹ value / ₹ projected target`.
- **Expected Inputs:** Current saved ₹ or grams, live/reference price per gram, target grams.
- **Expected Outputs:** Dual-unit progress bar & shortfall in both grams and rupees.
- **AI Involvement:** None required.
- **Deterministic Calculation Requirements:** Integer milligram/paise math avoiding rounding drift.
- **Dependencies:** #18 Gold Planner, `goals` schema extension (optional `unit`/`metadata`).
- **Related Features:** #4 Goal Dashboard, #18 Gold Planner.
- **Potential Technical Architecture:** Extension of Goal Dashboard card.
- **User Value:** Medium–High. **Complexity:** Low–Medium.
- **Risks:** Requires additive `goals` metadata column if persisted.
- **Classification:** Next Phase. **Implementation Status:** Planned.

---

### Section 4: Crypto Intelligence

> **Regulatory Note (India):** Crypto features are strictly **educational, analytical, and hypothetical simulation tools** — WAYPOINT does NOT offer crypto trading, custody, or buy/sell recommendations.

#### 20. Bitcoin Analysis
- **Description:** Explore historical Bitcoin price movements, drawdowns, and volatility in INR/USD.
- **Problem Solved:** Young users hear hype about returns without seeing historical 50–80% drawdowns.
- **Intended User:** Curious first-time earners researching high-volatility assets.
- **User Journey:** Open Bitcoin Analysis → Inspect historical drawdown chart & volatility stats.
- **Expected Inputs:** Historical BTC dataset + timeframe selector.
- **Expected Outputs:** Max drawdown, annualized volatility, historical price series.
- **AI Involvement:** Plain-language volatility explainer.
- **Deterministic Calculation Requirements:** Exact drawdown/volatility math over historical series.
- **Dependencies:** Historical BTC dataset (Member D).
- **Related Features:** #21 Crypto Simulator, #23 Crypto Exposure Monitor.
- **Potential Technical Architecture:** Static/cached dataset + charting UI.
- **User Value:** Medium. **Complexity:** Medium.
- **Risks:** Must not encourage short-term speculation for 6–36 month life goals.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 21. Crypto Simulator
- **Description:** Test hypothetical crypto price crash/rally scenarios and see how they affect overall goal safety.
- **Problem Solved:** Shows why volatile crypto doesn't fit near-term essential goals.
- **Intended User:** Users considering putting goal money into crypto.
- **User Journey:** Drag hypothetical %-change slider → See goal shortfall impact side-by-side with Debt/Savings.
- **Expected Inputs:** Hypothetical allocation, shock %, timeframe.
- **Expected Outputs:** Scenario balance & goal shortfall comparison (labelled **Hypothetical**).
- **AI Involvement:** Optional risk explanation.
- **Deterministic Calculation Requirements:** Pure scenario math.
- **Dependencies:** #6 What-If Simulator framework.
- **Related Features:** #20 Bitcoin Analysis, #23 Crypto Exposure Monitor.
- **Potential Technical Architecture:** Shared simulator module.
- **User Value:** Medium. **Complexity:** Medium.
- **Risks:** Regulatory sensitivity; strong disclaimers required.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 22. Crypto Explainer
- **Description:** Bite-sized educational guides covering blockchain, Bitcoin, wallets, keys, and Indian taxation/risks.
- **Problem Solved:** Beginners invest via hype without understanding custody or loss risk.
- **Intended User:** Beginners learning crypto basics.
- **User Journey:** Browse interactive cards/FAQ → Complete mini-quiz.
- **Expected Inputs:** Topic selection or user question.
- **Expected Outputs:** Jargon-free explanation with clear risk caveats.
- **AI Involvement:** Optional Q&A grounded in curated glossary.
- **Deterministic Calculation Requirements:** None.
- **Dependencies:** Curated educational content.
- **Related Features:** #24 Scam Awareness, #39 Financial Intelligence Gym.
- **Potential Technical Architecture:** Static MDX/JSON curriculum + optional AI tutor.
- **User Value:** Medium. **Complexity:** Low.
- **Risks:** Content accuracy; Indian tax rules evolve over time.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 23. Crypto Exposure Monitor
- **Description:** Track and flag what share of a user's self-reported savings/net worth sits in high-volatility crypto assets relative to short-term goals.
- **Problem Solved:** Users underestimate concentration risk across apps.
- **Intended User:** Users holding crypto alongside life goals.
- **User Journey:** Self-report crypto value → System computes % of total savings & highlights overlap with goals due <36 months.
- **Expected Inputs:** Self-reported crypto value (paise), profile savings, active goals.
- **Expected Outputs:** Exposure % gauge + risk warning banner if threshold breached.
- **AI Involvement:** Plain-language warning explanation.
- **Deterministic Calculation Requirements:** Exact percentage calculation in `finance_engine`.
- **Dependencies:** Profile savings data.
- **Related Features:** #20 Bitcoin Analysis, #51 Early-Warning System.
- **Potential Technical Architecture:** Pure helper + dashboard widget.
- **User Value:** Medium. **Complexity:** Medium.
- **Risks:** Manual self-reporting staleness.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 24. Scam Awareness
- **Description:** Check suspicious crypto/investment offers against red-flag patterns ("guaranteed 2x return", Telegram tip groups, fake wallets, urgency tactics).
- **Problem Solved:** Tier-2/3 first-time earners are heavily targeted by finfluencer and Telegram scams.
- **Intended User:** First-time investors evaluating unsolicited offers.
- **User Journey:** Paste offer text or answer 5-item checklist → Get deterministic red-flag score + safety guidance.
- **Expected Inputs:** Offer text / checklist responses.
- **Expected Outputs:** Red-flag list, risk level, official verification tips (e.g., check SEBI registry).
- **AI Involvement:** NLP pattern detection augmenting rule-based checklist.
- **Deterministic Calculation Requirements:** Deterministic rule checks for core red flags.
- **Dependencies:** Red-flag rule catalog; optional LLM.
- **Related Features:** #22 Crypto Explainer, #7 AI Assistant.
- **Potential Technical Architecture:** Rule engine + optional sanitized LLM classifier.
- **User Value:** High (trust & user protection). **Complexity:** Low–Medium.
- **Risks:** False negatives (must never certify an offer as "safe"!).
- **Classification:** Long-Term (strong candidate to pull forward). **Implementation Status:** Planned.

---

### Section 5: Currency Intelligence

#### 25. Currency Converter
- **Description:** Convert between INR and major global currencies (USD, EUR, GBP, JPY, AED, SGD, etc.) with transparent rate timestamp.
- **Problem Solved:** Quick reference for international purchases, education, and travel goals.
- **Intended User:** Students, travellers, remote earners, overseas shoppers.
- **User Journey:** Select base/target currency + amount → View converted value & rate source/timestamp.
- **Expected Inputs:** Amount, source currency, target currency.
- **Expected Outputs:** Converted amount, rate used, data freshness note.
- **AI Involvement:** None.
- **Deterministic Calculation Requirements:** High-precision rational/BigInt conversion with explicit rounding.
- **Dependencies:** FX rate dataset (Member D) or future live feed.
- **Related Features:** #28 International Purchase Planner, #30 Currency Goal Impact.
- **Potential Technical Architecture:** Pure FX helper + cached dataset.
- **User Value:** Medium. **Complexity:** Low.
- **Risks:** Must label stale/cached rates honestly.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 26. Historical Analysis
- **Description:** Explore past FX rate movements (e.g., USD/INR over 1, 3, 5 years) to see typical depreciation trends.
- **Problem Solved:** Users budgeting for foreign tuition/trips ignore historical INR depreciation.
- **Intended User:** Users with international goals.
- **User Journey:** Pick currency pair + lookback window → View chart, min/max, CAGR.
- **Expected Inputs:** Currency pair, timeframe.
- **Expected Outputs:** Time series + summary stats.
- **AI Involvement:** Plain-language takeaway summary.
- **Deterministic Calculation Requirements:** Exact CAGR / min / max stats.
- **Dependencies:** Historical FX dataset (Member D).
- **Related Features:** #27 Currency Simulator, #31 Currency Visualiser.
- **Potential Technical Architecture:** Static/cached FX JSON + chart UI.
- **User Value:** Medium. **Complexity:** Medium.
- **Risks:** Historical depreciation does not guarantee future rate paths.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 27. Currency Simulator
- **Description:** Test INR appreciation/depreciation scenarios (e.g., USD/INR +5%, +10%, -5%) on overseas expenses and goals.
- **Problem Solved:** Shows FX risk in tangible rupee terms.
- **Intended User:** Users planning study-abroad, international trips, or imported tech.
- **User Journey:** Adjust FX slider → See updated INR target cost and extra monthly savings needed.
- **Expected Inputs:** Foreign-currency target, base FX rate, shock %, horizon.
- **Expected Outputs:** New INR target + delta monthly saving required.
- **AI Involvement:** Optional explanation.
- **Deterministic Calculation Requirements:** Pure FX + `monthlyNeeded` recomputation.
- **Dependencies:** #6 What-If Simulator, #25 Currency Converter.
- **Related Features:** #30 Currency Goal Impact, #28 International Purchase Planner.
- **Potential Technical Architecture:** Pure helper in `finance_engine`.
- **User Value:** Medium–High. **Complexity:** Medium.
- **Risks:** Hypothetical labelling required.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 28. International Purchase Planner
- **Description:** Estimate total landed cost of overseas purchases (gadgets, SaaS, tuition, travel) including FX conversion, card markup, and applicable taxes/TCS where configured.
- **Problem Solved:** Sticker price in USD hides real INR outflow.
- **Intended User:** Remote workers, students, tech buyers, travellers.
- **User Journey:** Enter foreign price + category + markup % → View itemized INR estimate & monthly saving goal.
- **Expected Inputs:** Foreign price, currency, FX rate, markup %, optional tax/TCS %.
- **Expected Outputs:** Itemized INR cost breakdown + one-click goal creation draft.
- **AI Involvement:** Optional explanation of hidden fees.
- **Deterministic Calculation Requirements:** Exact fee/tax math with user-editable assumptions.
- **Dependencies:** #25 Currency Converter, #2 Goal Creation.
- **Related Features:** #53 Purchase Intelligence, #30 Currency Goal Impact.
- **Potential Technical Architecture:** Pure estimator + Goal Creation prefill.
- **User Value:** Medium–High. **Complexity:** Medium.
- **Risks:** Tax/TCS rules change; display assumptions explicitly and keep editable.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 29. Currency Exposure Monitor
- **Description:** Track recurring foreign-currency expenses (subscriptions, cloud bills, remittances) and total FX sensitivity.
- **Problem Solved:** Dollar-denominated subscriptions quietly creep up in INR.
- **Intended User:** Developers, creators, freelancers, global travellers.
- **User Journey:** Add FX subscriptions/goals → View monthly total in INR and +5%/+10% INR-weakening sensitivity.
- **Expected Inputs:** List of FX commitments, amounts, frequencies.
- **Expected Outputs:** Monthly INR equivalent + sensitivity delta.
- **AI Involvement:** None required.
- **Deterministic Calculation Requirements:** Exact annualized/monthly INR aggregation.
- **Dependencies:** #25 Currency Converter, Profile commitments.
- **Related Features:** #27 Currency Simulator, #30 Currency Goal Impact.
- **Potential Technical Architecture:** Additive commitments table + dashboard widget.
- **User Value:** Medium. **Complexity:** Medium.
- **Risks:** Manual tracking friction.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 30. Currency Goal Impact
- **Description:** Automatically recalculate international goals (e.g., Europe trip, GRE exam, MacBook USD price) when FX assumptions change.
- **Problem Solved:** Static INR goals quietly become underfunded if INR weakens.
- **Intended User:** Users with foreign-currency-linked goals.
- **User Journey:** Tag goal with foreign currency → FX shift exceeds threshold → Pending recommendation appears in Decision Inbox.
- **Expected Inputs:** Goal linked to foreign amount + updated FX rate.
- **Expected Outputs:** Adjusted INR target + pending recommendation.
- **AI Involvement:** Plain-language "why your target shifted" note.
- **Deterministic Calculation Requirements:** Exact FX multiplication + `monthlyNeeded`.
- **Dependencies:** #25 Currency Converter, #17 Decision Inbox.
- **Related Features:** #11 Event Impact Engine, #27 Currency Simulator.
- **Potential Technical Architecture:** Additive `currency` field on goals + event engine hook.
- **User Value:** Medium–High. **Complexity:** Medium.
- **Risks:** Requires schema extension for `fx_currency` / `fx_target_amount`.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 31. Currency Visualiser
- **Description:** Interactive visual explanation of what moves exchange rates (inflation gap, interest-rate differential, trade balance, capital flows).
- **Problem Solved:** Makes macroeconomics intuitive for non-finance students and young earners.
- **Intended User:** Curious learners and international goal planners.
- **User Journey:** Toggle macro levers → Watch animated explanation of upward/downward pressure on INR.
- **Expected Inputs:** Macro lever selections.
- **Expected Outputs:** Qualitative directional diagram & explanation (not a forecast).
- **AI Involvement:** Optional simplified Q&A.
- **Deterministic Calculation Requirements:** Directional rules only (explicitly non-predictive).
- **Dependencies:** Educational UI components.
- **Related Features:** #26 Historical Analysis, #39 Financial Intelligence Gym.
- **Potential Technical Architecture:** Client-side interactive diagram.
- **User Value:** Low–Medium (educational). **Complexity:** Medium.
- **Risks:** Must avoid implying simplistic 1-factor FX forecasts.
- **Classification:** Long-Term. **Implementation Status:** Planned.

---

### Section 6: Multi-Asset Intelligence

#### 32. Multi-Asset Comparison
- **Description:** Compare savings accounts, FD/RD, gold, and equity scenarios side-by-side for the exact same goal, timeline, and inflation assumption.
- **Problem Solved:** Helps users see *why* equity helps over long horizons but risks missing near-term deadlines, while savings lose to inflation.
- **Intended User:** All first-time earners deciding where to park goal money.
- **User Journey:** Open comparison for a goal → View projected final value, shortfall, downside shock (-15% equity), and required monthly top-up across 4 asset classes.
- **Expected Inputs:** `GoalInput`, asset-class assumption table, optional shock scenario.
- **Expected Outputs:** Side-by-side comparison table & visual bars.
- **AI Involvement:** Plain-language trade-off explanation (asset-class level only; no specific fund/stock picks).
- **Deterministic Calculation Requirements:** Exact `monthlyNeeded` / FV math per asset class (compounding convention stated clearly).
- **Dependencies:** `finance_engine`, asset assumptions dataset (Member D).
- **Related Features:** #5 Smart Allocation, #15 Two-Plan Engine, #18 Gold Planner.
- **Potential Technical Architecture:** Pure comparison helper in `finance_engine`.
- **User Value:** High (directly addresses PMx Round 1 core question!). **Complexity:** Medium.
- **Risks:** Must state that equity returns are hypothetical and non-guaranteed; keep at asset-class level for SEBI compliance.
- **Classification:** Next Phase (strong MVP stretch candidate!). **Implementation Status:** Planned.

---

### Section 7: Gamification & Experiences

#### 33. Financial Escape Challenge
- **Description:** Time-boxed fictional crisis puzzles (e.g., "Laptop broke 3 months before rent deposit — escape without high-interest debt!").
- **Problem Solved:** Builds real crisis muscle memory safely without losing real money.
- **Intended User:** Students and first-time earners.
- **User Journey:** Pick scenario → Make 3–5 sequential decisions → Engine tracks buffer, debt, and goal damage → Score + debrief.
- **Expected Inputs:** User choice sequence.
- **Expected Outputs:** Final outcome, resilience score, learning debrief.
- **AI Involvement:** Dynamic narrative & personalized debrief.
- **Deterministic Calculation Requirements:** Deterministic balance sheet state machine per turn.
- **Dependencies:** Scenario JSON datasets (Member D).
- **Related Features:** #45 Finance x Escape Rooms, #54 Financial Crisis Room.
- **Potential Technical Architecture:** Stateless turn engine + client UI.
- **User Value:** High (selected priority concept; strong viral/retention hook). **Complexity:** Medium.
- **Risks:** Scope creep; keep to 1–2 curated scenarios initially.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 34. Opportunity Scout
- **Description:** Discover relevant scholarships, student/first-earner discounts, fee waivers, grants, and cashback programs matched to the user's profile and goals.
- **Problem Solved:** Helping users *save* ₹10,000 on a laptop or certification beats chasing 2% extra market return.
- **Intended User:** Students, early-career earners, certification/laptop goal holders.
- **User Journey:** Opt into profile attributes (city/student/role/goal category) → View matched verified opportunities → Save potential savings against a goal.
- **Expected Inputs:** User goal categories, age/student/city flags (minimized privacy footprint).
- **Expected Outputs:** Ranked list of opportunities with deadline, eligibility, source link, estimated savings.
- **AI Involvement:** Eligibility explanation & matching over verified catalog.
- **Deterministic Calculation Requirements:** Deadline filtering and savings-vs-goal-gap math.
- **Dependencies:** Curated opportunity dataset (avoid unverified scraping).
- **Related Features:** #2 Goal Creation, #53 Purchase Intelligence.
- **Potential Technical Architecture:** Curated JSON/DB table + tag matcher.
- **User Value:** High (selected priority concept; huge India differentiation). **Complexity:** Medium–High.
- **Risks:** Expired or spammy offers erode trust; requires editorial/verification pipeline.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 35. Goal Circles
- **Description:** Share progress milestones and coordinate shared goals (sibling's wedding, group trip, shared flat deposit) with family or friends — without exposing private salary or full balance.
- **Problem Solved:** Many Indian 6–36 month goals are collaborative; peer accountability improves SIP stickiness.
- **Intended User:** Friend groups, roommates, siblings, couples.
- **User Journey:** Create Circle → Invite members via link → Each member contributes/commits their share (private salary hidden) → Collective progress bar updates.
- **Expected Inputs:** Circle goal target, member splits, opt-in progress updates.
- **Expected Outputs:** Aggregate progress bar, member milestone statuses (privacy-preserving).
- **AI Involvement:** Optional fair-split suggestions & milestone nudges.
- **Deterministic Calculation Requirements:** Exact split accounting in paise.
- **Dependencies:** Multi-user DB tables (`goal_circles`, `circle_members`) with careful RLS, invite tokens.
- **Related Features:** #56 Goal Collaboration Network, #47 Finance Social Network.
- **Potential Technical Architecture:** New Supabase tables + scoped RLS policies.
- **User Value:** High (selected priority concept; organic growth loop). **Complexity:** High.
- **Risks:** Privacy leakage across members; social-engineering/RLS bugs must be audited strictly.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 36. Monthly Life Planner
- **Description:** Connect monthly finances with upcoming real-life calendar events (festivals, weddings, birthdays, exams, travel, annual renewals).
- **Problem Solved:** Budgets fail because "unexpected" annual/festive expenses aren't mapped onto the calendar.
- **Intended User:** Salaried young adults managing irregular monthly spending.
- **User Journey:** Tag upcoming events on 12-month strip → Planner calculates smoothed monthly reserve needed and updates buffer suggestion.
- **Expected Inputs:** Calendar events (month, estimated paise cost, recurring flag).
- **Expected Outputs:** Adjusted monthly cash-flow calendar + peak-spend warnings.
- **AI Involvement:** Optional event suggestions (e.g., Diwali travel reminder).
- **Deterministic Calculation Requirements:** Exact monthly reserve smoothing in paise.
- **Dependencies:** Profile cash flow, `goals` or additive `life_events` table.
- **Related Features:** #1 Onboarding, #16 Life Change Intelligence, #37 Mission Mode.
- **Potential Technical Architecture:** Additive DB table + horizontal calendar UI.
- **User Value:** High (selected priority concept). **Complexity:** Medium.
- **Risks:** Too many manual inputs cause abandonment.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 37. Mission Mode
- **Description:** Turn 6–36 month goals into bite-sized monthly financial missions and streaks (e.g., "Hit Month 3 laptop stop", "Build ₹5k buffer").
- **Problem Solved:** Long savings timelines lose momentum around Month 3–5.
- **Intended User:** First-time earners needing behavioral consistency.
- **User Journey:** Active goal generates monthly mission → User checks in / marks transfer → Unlocks progress badge & next milestone.
- **Expected Inputs:** Goal timeline, monthly required amount, check-in confirmations.
- **Expected Outputs:** Active mission card, completion streak, milestone timeline.
- **AI Involvement:** Encouraging plain-language prompts.
- **Deterministic Calculation Requirements:** Milestone pacing from `finance_engine`.
- **Dependencies:** #4 Goal Dashboard, `missions` table.
- **Related Features:** #48 Finance x Gaming, #36 Monthly Life Planner.
- **Potential Technical Architecture:** Rule-based mission generator + progress tracker.
- **User Value:** High (selected priority concept; retention driver). **Complexity:** Medium.
- **Risks:** Dark-pattern streaks must never push users to over-save beyond real surplus.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 38. Choose Your Story
- **Description:** Interactive branching narrative exploring different financial futures ("Safe Path vs Balanced Path vs Risky Tip Path").
- **Problem Solved:** Stories stick far better than compound-interest formulas.
- **Intended User:** First-time earners aged 21–28.
- **User Journey:** Start with a relatable character (e.g., Aarav or Riya) → Choose financial forks across 24 months → View divergent ending outcomes backed by exact math.
- **Expected Inputs:** Branching choices at milestone nodes.
- **Expected Outputs:** End-of-story outcome graph + takeaway lesson.
- **AI Involvement:** Narrative flavour constrained to engine-backed outcome numbers.
- **Deterministic Calculation Requirements:** Every ending balance computed by `finance_engine`.
- **Dependencies:** Story graph JSON (Member D), `finance_engine`.
- **Related Features:** #42 Financial Multiverse, #44 Finance x Netflix.
- **Potential Technical Architecture:** Finite state graph JSON + interactive card UI.
- **User Value:** High (selected priority concept). **Complexity:** Medium.
- **Risks:** Ensure branching choices stay concise (3–4 forks) for replayability.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 39. Financial Intelligence Gym
- **Description:** Learn finance through short daily quizzes, flashcards, and 2-minute interactive mini-lessons tied to the user's own goals.
- **Problem Solved:** Low financial literacy drives fear and bad advice reliance.
- **Intended User:** Students and new earners.
- **User Journey:** Pick topic (Inflation, Compounding, Debt vs Equity, Emergency Funds) → Complete 3-question interactive card → Earn readiness XP.
- **Expected Inputs:** Quiz answers.
- **Expected Outputs:** Score, plain-language explanation, mastery progress.
- **AI Involvement:** Adaptive question difficulty / explanations.
- **Deterministic Calculation Requirements:** Deterministic answer grading & illustrative examples.
- **Dependencies:** Lesson content JSON.
- **Related Features:** #22 Crypto Explainer, #24 Scam Awareness, #48 Finance x Gaming.
- **Potential Technical Architecture:** Static curriculum + user progress table.
- **User Value:** Medium–High. **Complexity:** Medium.
- **Risks:** Keep lessons strictly practical (not textbook lectures).
- **Classification:** Long-Term. **Implementation Status:** Planned.

---

### Section 8: Other Innovative Ideas (40–63)

#### 40. Money World
- **Description:** Game-based visual financial journey where user goals become destinations/landmarks on an interactive map.
- **Problem Solved:** Makes saving feel like visible progress toward a real life rather than sterile ledger rows.
- **Intended User:** Gen-Z / young first-time earners.
- **User Journey:** Navigate personal map → Each monthly stop lights up a landmark on the path.
- **Expected Inputs:** Goals, monthly milestones, completed missions.
- **Expected Outputs:** Interactive world map state.
- **AI Involvement:** Optional companion dialogue.
- **Deterministic Calculation Requirements:** Stop progress derived from `saved / target`.
- **Dependencies:** #4 Goal Dashboard, #37 Mission Mode.
- **Related Features:** #43 Finance Characters, #48 Finance x Gaming.
- **Potential Technical Architecture:** SVG/Canvas map UI synced with Goal state.
- **User Value:** Medium (delight & brand). **Complexity:** High.
- **Risks:** High visual art/engineering effort for low MVP math value.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 41. Money Detective
- **Description:** Solve fictional financial mysteries (e.g., "Why did Priya's salary vanish every month?", "Find the hidden fee in this loan").
- **Problem Solved:** Teaches spotting leaks, hidden charges, and predatory EMIs through active problem-solving.
- **Intended User:** Young earners & students.
- **User Journey:** Read case clues (mock statement/offer) → Flag culprits → Reveal exact rupee leak.
- **Expected Inputs:** Clue selections.
- **Expected Outputs:** Case verdict + annualised savings lesson.
- **AI Involvement:** Optional hint system.
- **Deterministic Calculation Requirements:** Exact leak totals.
- **Dependencies:** Curated mystery datasets.
- **Related Features:** #24 Scam Awareness, #45 Finance x Escape Rooms.
- **Potential Technical Architecture:** Scenario JSON + clue-picker UI.
- **User Value:** Medium. **Complexity:** Medium–High.
- **Risks:** Content authoring effort.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 42. Financial Multiverse
- **Description:** Visual branching tree comparing 3–5 alternate financial futures side-by-side from today's starting point.
- **Problem Solved:** Shows compound divergence across multiple choices simultaneously.
- **Intended User:** Curious planners comparing major life/saving paths.
- **User Journey:** Start from current profile → Toggle 3+ parallel paths → Explore divergence chart.
- **Expected Inputs:** Baseline profile + array of strategy/shock branches.
- **Expected Outputs:** Multi-branch timeline projection.
- **AI Involvement:** Summarizes key inflection points.
- **Deterministic Calculation Requirements:** Parallel `finance_engine` projections.
- **Dependencies:** #6 What-If Simulator, #38 Choose Your Story.
- **Related Features:** #49 Financial Time Machine, #59 Financial Butterfly Effect.
- **Potential Technical Architecture:** Batch simulation worker + tree chart.
- **User Value:** Medium–High. **Complexity:** High.
- **Risks:** Visual clutter on mobile screens.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 43. Finance Characters
- **Description:** Collectible educational characters representing money archetypes/habits (e.g., "Steady Saver", "Impulse Buyer", "Buffer Builder").
- **Problem Solved:** Makes abstract habits memorable and shareable.
- **Intended User:** Gen-Z & student users.
- **User Journey:** Unlock characters by completing lessons, missions, or simulator runs.
- **Expected Inputs:** User milestones & quiz completions.
- **Expected Outputs:** Unlocked character gallery.
- **AI Involvement:** Optional character voice lines.
- **Deterministic Calculation Requirements:** Unlock rule predicates.
- **Dependencies:** #37 Mission Mode, #39 Financial Intelligence Gym.
- **Related Features:** #40 Money World, #48 Finance x Gaming.
- **Potential Technical Architecture:** Badge catalog + unlock table.
- **User Value:** Low–Medium (engagement). **Complexity:** Low–Medium.
- **Risks:** Avoid trivializing serious financial stress.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 44. Finance x Netflix
- **Description:** Episodic, bingeable interactive financial story series modeled like interactive streaming episodes.
- **Problem Solved:** Turns intimidating financial literacy into entertainment.
- **Intended User:** Young digital-native users.
- **User Journey:** Watch/read Episode 1 ("First Salary") → Make timed choices → Unlock Episode 2 tailored to choices.
- **Expected Inputs:** Episode choice selections.
- **Expected Outputs:** Story progression + personalized takeaway card.
- **AI Involvement:** Script assistance & adaptive recaps.
- **Deterministic Calculation Requirements:** Outcome balances from `finance_engine`.
- **Dependencies:** #38 Choose Your Story, rich media hosting.
- **Related Features:** #38 Choose Your Story, #40 Money World.
- **Potential Technical Architecture:** Episode CMS + interactive player UI.
- **User Value:** Medium–High (brand/acquisition). **Complexity:** High.
- **Risks:** High media production cost.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 45. Finance x Escape Rooms
- **Description:** Multi-room puzzle experience where unlocking each door requires solving a practical money calculation or trade-off.
- **Problem Solved:** Deepens experiential learning beyond passive quizzes.
- **Intended User:** Campus communities, workshops, hackathon demos.
- **User Journey:** Enter themed room → Solve 3–4 interconnected money clues → Escape with score.
- **Expected Inputs:** Puzzle answers/allocations.
- **Expected Outputs:** Completion badge & leaderboard (optional).
- **AI Involvement:** Adaptive hints.
- **Deterministic Calculation Requirements:** Puzzle validation checks.
- **Dependencies:** #33 Financial Escape Challenge.
- **Related Features:** #33 Financial Escape Challenge, #41 Money Detective.
- **Potential Technical Architecture:** Multi-step state machine UI.
- **User Value:** Medium. **Complexity:** High.
- **Risks:** Novelty wears off unless refreshed with new rooms.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 46. AI Agents
- **Description:** Specialized collaborating AI agents for distinct tasks (Planner, Explainer, Opportunity Scout, Risk Guard, Macro Watcher) orchestrated behind deterministic rules.
- **Problem Solved:** Keeps prompts narrow, testable, auditable, and cheaper than one monolithic prompt.
- **Intended User:** System-level capability powering user journeys.
- **User Journey:** User action triggers orchestrator → Dispatches bounded fact-grounded agent → Validator verifies outputs → Presents unified result.
- **Expected Inputs:** Scoped context & anonymized engine facts per agent.
- **Expected Outputs:** Strictly schema-validated structured outputs.
- **AI Involvement:** High (specialized narrow LLM tasks).
- **Deterministic Calculation Requirements:** Central `finance_engine` remains single math authority; agents cannot invent numbers.
- **Dependencies:** Member B `planning-service.ts` foundation, robust observability & cost budgets.
- **Related Features:** #3 AI Financial Planning, #7 AI Assistant, #11 Event Impact Engine.
- **Potential Technical Architecture:** Multi-agent server orchestrator with strict Zod schemas and per-agent token budgets.
- **User Value:** High (scaling architecture). **Complexity:** Very High.
- **Risks:** Latency, compounding costs, debugging complexity.
- **Classification:** Long-Term. **Implementation Status:** Planned (single bounded reasoner on Member B branch).

#### 47. Finance Social Network
- **Description:** Opt-in community feed for anonymous goal milestones, tips, challenges, and peer support (strictly moderated against finfluencer spam/scams).
- **Problem Solved:** Replaces toxic WhatsApp tip groups with goal-focused peer encouragement.
- **Intended User:** Community-oriented young earners.
- **User Journey:** Opt in → Share milestone ("Hit 50% of laptop goal!") without ₹ amounts if desired → React/encourage peers.
- **Expected Inputs:** Anonymized milestone posts & reactions.
- **Expected Outputs:** Moderated community feed.
- **AI Involvement:** Spam/scam/SEBI-violation moderation.
- **Deterministic Calculation Requirements:** Privacy masking of sensitive figures.
- **Dependencies:** #35 Goal Circles, moderation pipeline, abuse reporting.
- **Related Features:** #35 Goal Circles, #56 Goal Collaboration Network.
- **Potential Technical Architecture:** Separate social schema + strict moderation & privacy controls.
- **User Value:** Medium (network effect). **Complexity:** Very High.
- **Risks:** Regulatory risk if users post stock/fund tips; moderation burden.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 48. Finance x Gaming
- **Description:** Rewards, XP, levels, achievements, and non-monetary perks tied to healthy financial behaviors (consistency, emergency buffer, learning).
- **Problem Solved:** Rewards boring-but-critical habits like saving steadily and staying calm in dips.
- **Intended User:** Young users responding to visual progression.
- **User Journey:** Complete healthy action → Earn XP & level up → Unlock new themes/badges.
- **Expected Inputs:** Verified positive events (mission complete, lesson passed, dip held steady).
- **Expected Outputs:** Level, XP, achievement badges.
- **AI Involvement:** None.
- **Deterministic Calculation Requirements:** Point-awarding rules (never incentivize risky trades or excessive saving!).
- **Dependencies:** #37 Mission Mode, #39 Financial Intelligence Gym.
- **Related Features:** #40 Money World, #43 Finance Characters.
- **Potential Technical Architecture:** Event-driven badges/XP table.
- **User Value:** Medium. **Complexity:** High.
- **Risks:** Gamification must comply with SEBI guidance (never gamify trading frequency!).
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 49. Financial Time Machine
- **Description:** Explore alternative past decisions (e.g., "What if I had started ₹2,000/month 12 months earlier?").
- **Problem Solved:** Makes the cost of procrastination viscerally clear.
- **Intended User:** First-time earners delaying their first goal.
- **User Journey:** Pick past start date + monthly amount → See counterfactual balance today (using stated historical/constant assumption).
- **Expected Inputs:** Start offset (months ago), monthly amount, historical/assumed rate.
- **Expected Outputs:** Counterfactual balance vs today's actual balance.
- **AI Involvement:** Supportive forward-looking takeaway ("Starting today saves ₹X/mo vs waiting another 6 months").
- **Deterministic Calculation Requirements:** Pure compounding math.
- **Dependencies:** `finance_engine`, optional historical rate dataset.
- **Related Features:** #10 Regret Simulator, #59 Financial Butterfly Effect.
- **Potential Technical Architecture:** Pure helper over `finance_engine`.
- **User Value:** Medium–High. **Complexity:** Medium.
- **Risks:** Avoid triggering shame; focus on starting today.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 50. Goal Digital Twin
- **Description:** Dynamic live simulation model of a user's entire goal portfolio that mirrors real-world balances, cash flow, and macro sensitivity in real time.
- **Problem Solved:** Static dashboards only look backward; a Digital Twin continuously forecasts stress points forward.
- **Intended User:** Engaged multi-goal users.
- **User Journey:** View live twin synced with profile, goals, and calendar → Stress-test shocks without touching real allocations.
- **Expected Inputs:** Complete profile, goals, approved plan versions, calendar events, macro feed.
- **Expected Outputs:** Live health score, trajectory fan, vulnerability alerts.
- **AI Involvement:** Synthesizes systemic risks across goals.
- **Deterministic Calculation Requirements:** Unified portfolio simulation kernel.
- **Dependencies:** #3, #5, #11, #36, #57.
- **Related Features:** #57 Autopilot Sandbox, #51 Early-Warning System.
- **Potential Technical Architecture:** Dedicated portfolio state model & worker pipeline.
- **User Value:** High (long-term vision anchor). **Complexity:** High.
- **Risks:** Data staleness degrades twin accuracy.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 51. Early-Warning System
- **Description:** Proactively detect goals falling behind schedule due to missed contributions, rising prices, or macro shifts — before the deadline is too close to recover.
- **Problem Solved:** Users notice shortfalls too late (e.g., 2 months before purchase).
- **Intended User:** All active goal holders.
- **User Journey:** Goal slips >X% behind pace → Warning badge + recommended recovery card sent to Decision Inbox.
- **Expected Inputs:** Current `saved`, `targetDate`, active plan version, inflation/rate updates.
- **Expected Outputs:** Risk tier (`on_track`, `watch`, `at_risk`) + recovery options.
- **AI Involvement:** Plain-language root-cause summary.
- **Deterministic Calculation Requirements:** Pace comparison vs required monthly savings.
- **Dependencies:** `plan_versions`, `recommendations`, `finance_engine`.
- **Related Features:** #17 Decision Inbox, #60 Goal Resurrection.
- **Potential Technical Architecture:** Background check job / on-load evaluator.
- **User Value:** High. **Complexity:** Medium.
- **Risks:** Too many alerts cause notification fatigue.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 52. Goal Conflict Resolver
- **Description:** Detect when multiple goals compete for the same limited surplus and propose structured resolutions (re-prioritise, stagger deadlines, scale targets, or blend allocation).
- **Problem Solved:** Real salaries rarely fund every dream at once.
- **Intended User:** Users with ≥2 goals whose combined `requiredMonthly` > `surplus`.
- **User Journey:** Surplus deficit detected → Resolver displays conflict graph & 2–3 resolution strategies → User picks and approves.
- **Expected Inputs:** `GoalInput[]`, `surplus`, `Assumptions`.
- **Expected Outputs:** Conflict summary + quantified resolution options.
- **AI Involvement:** Explains trade-offs cleanly.
- **Deterministic Calculation Requirements:** Exact shortfall & deadline-extension solver.
- **Dependencies:** #5 Smart Allocation, #15 Two-Plan Engine.
- **Related Features:** #58 Goal Negotiator, #61 Goal Substitution.
- **Potential Technical Architecture:** Solver module in `finance_engine`.
- **User Value:** High. **Complexity:** Medium–High.
- **Risks:** Avoid forcing users to abandon emotionally important goals.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 53. Purchase Intelligence
- **Description:** Analyse planned big purchases (total cost of ownership, EMI vs save-up cost, cheaper/refurb alternatives, best seasonal timing).
- **Problem Solved:** Users focus only on sticker price and overlook EMI interest or upgrade traps.
- **Intended User:** Users creating laptop/bike/phone/camera goals.
- **User Journey:** Enter purchase goal → Compare "Buy now on EMI" vs "Save & buy cash" vs "Refurb/discount option".
- **Expected Inputs:** Item price, EMI rate/tenure, discount %, alternative price.
- **Expected Outputs:** Total cost comparison + net rupee savings.
- **AI Involvement:** Alternative suggestions (later phase).
- **Deterministic Calculation Requirements:** Exact EMI interest vs goal-saving math.
- **Dependencies:** `finance_engine`.
- **Related Features:** #10 Regret Simulator, #34 Opportunity Scout, #63 Opportunity Cost Detector.
- **Potential Technical Architecture:** Pure calculator + UI card attached to Goal Creation.
- **User Value:** High. **Complexity:** Medium.
- **Risks:** EMI comparison must include processing fees as editable input.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 54. Financial Crisis Room
- **Description:** High-stakes simulation mode for unexpected emergencies (medical bill, sudden layoff, bike accident) showing survival runway and goal triage order.
- **Problem Solved:** Reveals whether a user's emergency buffer actually protects their goals during crises.
- **Intended User:** Users stress-testing their financial resilience.
- **User Journey:** Trigger crisis preset → View runway months, buffer depletion, which goals to pause first → Build resilience plan.
- **Expected Inputs:** Crisis cost/income drop duration, buffer, commitments, active goals.
- **Expected Outputs:** Survival runway, ordered pause/resume plan, buffer recommendation.
- **AI Involvement:** Calm step-by-step action summary.
- **Deterministic Calculation Requirements:** Exact runway and cash-flow triage math.
- **Dependencies:** #6 What-If Simulator, #16 Life Change Intelligence.
- **Related Features:** #33 Financial Escape Challenge, #60 Goal Resurrection.
- **Potential Technical Architecture:** Simulation mode reusing `finance_engine`.
- **User Value:** High. **Complexity:** High.
- **Risks:** Keep framing reassuring and actionable, not alarmist.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 55. Goal DNA
- **Description:** Personalised financial archetype profile capturing risk capacity, deadline flexibility, liquidity preference, and saving rhythm to tune UX tone and explanations.
- **Problem Solved:** Not every 24-year-old reacts the same way to volatility or tight budgets.
- **Intended User:** All users after onboarding.
- **User Journey:** Derived transparently from onboarding answers + user overrides → Tunes default explanation style & suggestion order.
- **Expected Inputs:** Onboarding responses, goal mix, user preferences.
- **Expected Outputs:** Editable Goal DNA traits (e.g., *Deadline-Strict*, *Buffer-First*).
- **AI Involvement:** Adapts explanation phrasing (never alters math silently).
- **Deterministic Calculation Requirements:** Transparent trait rules.
- **Dependencies:** #1 Onboarding.
- **Related Features:** #3 AI Financial Planning, #43 Finance Characters.
- **Potential Technical Architecture:** Deterministic profile classifier stored on `profiles`.
- **User Value:** Medium. **Complexity:** Medium.
- **Risks:** Avoid rigid stereotyping; always allow user override.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 56. Goal Collaboration Network
- **Description:** Multi-circle network supporting shared goals across families, roommates, and clubs with contribution tracking and settlement reminders.
- **Problem Solved:** Scales #35 Goal Circles into complex multi-party Indian household/community planning.
- **Intended User:** Families, communities, alumni/event organizers.
- **User Journey:** Manage multiple circles → Track shared commitments & settlements.
- **Expected Inputs:** Multi-circle schemas, permissions, contributions.
- **Expected Outputs:** Consolidated collaboration dashboard.
- **AI Involvement:** Coordination summaries.
- **Deterministic Calculation Requirements:** Exact split & settlement ledger.
- **Dependencies:** #35 Goal Circles, robust permissions & audit logs.
- **Related Features:** #35 Goal Circles, #47 Finance Social Network.
- **Potential Technical Architecture:** Full multi-tenant sharing layer.
- **User Value:** Medium–High. **Complexity:** Very High.
- **Risks:** Legal/escrow boundaries (never pool/hold user money without licensing!).
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 57. Autopilot Sandbox
- **Description:** Dry-run simulation environment to test multi-month automated goal plans and market paths without moving real money.
- **Problem Solved:** Builds user trust before they ever link execution accounts or commit to an automated SIP.
- **Intended User:** First-time investors hesitant to commit real cash.
- **User Journey:** Activate Sandbox → Fast-forward 6/12/24 simulated months → See how allocations adapt → Graduate to real plan when confident.
- **Expected Inputs:** Virtual starting balance, plan rules, synthetic market path.
- **Expected Outputs:** Time-stepped log of simulated balances, triggers, and approvals.
- **AI Involvement:** Summarizes key moments encountered during sandbox run.
- **Deterministic Calculation Requirements:** Reproducible seeded simulation engine.
- **Dependencies:** #6 What-If Simulator, #5 Smart Allocation.
- **Related Features:** #50 Goal Digital Twin, #33 Financial Escape Challenge.
- **Potential Technical Architecture:** Isolated sandbox runner (strictly separated from real DB records).
- **User Value:** High (trust builder!). **Complexity:** Medium–High.
- **Risks:** Clearly watermark Sandbox mode so users never mistake virtual balances for real money.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 58. Goal Negotiator
- **Description:** Interactive trade-off slider helping users negotiate between competing goals ("+₹500/mo to Laptop = Bike delayed by 2 months").
- **Problem Solved:** Converts hard prioritization into tactile, instant visual negotiation.
- **Intended User:** Users juggling 2+ tight goals.
- **User Journey:** Drag allocation slider between Goal A and Goal B → Live deadline/shortfall preview → Approve new split.
- **Expected Inputs:** Current goals, surplus, manual allocation weights.
- **Expected Outputs:** Live updated arrival dates & shortfalls.
- **AI Involvement:** Explains trade-off succinctly.
- **Deterministic Calculation Requirements:** Real-time inverse horizon / shortfall calculation.
- **Dependencies:** #5 Smart Allocation, #52 Goal Conflict Resolver.
- **Related Features:** #15 Two-Plan Engine, #52 Goal Conflict Resolver.
- **Potential Technical Architecture:** Client-side instant preview calling pure `finance_engine` functions.
- **User Value:** High. **Complexity:** Medium.
- **Risks:** Must confirm via explicit approval before persisting updated plan.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 59. Financial Butterfly Effect
- **Description:** Visualize how a small recurring decision today (e.g., ₹150/day coffee or +₹500/mo step-up SIP) cascades across goals over 1–5 years.
- **Problem Solved:** Small daily habits feel invisible until compounded over time.
- **Intended User:** Young earners building everyday money awareness.
- **User Journey:** Enter small recurring amount → Watch ripple impact across active goal finish dates & surplus.
- **Expected Inputs:** Daily/weekly/monthly delta, horizon, rate assumption.
- **Expected Outputs:** Compounded delta + goal acceleration in days/months.
- **AI Involvement:** Relatable framing.
- **Deterministic Calculation Requirements:** Exact compounding math.
- **Dependencies:** `finance_engine`.
- **Related Features:** #10 Regret Simulator, #49 Financial Time Machine, #63 Opportunity Cost Detector.
- **Potential Technical Architecture:** Pure helper + interactive ripple visual.
- **User Value:** Medium–High. **Complexity:** Medium–High.
- **Risks:** Don't moralize small joys — frame as awareness & choice.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 60. Goal Resurrection
- **Description:** Structured recovery planner for delayed, paused, or missed goals — showing realistic restart paths without guilt.
- **Problem Solved:** After missing 2–3 SIPs, users abandon goals completely ("ruined it").
- **Intended User:** Returning users with behind-schedule or paused goals.
- **User Journey:** Detect stalled goal → Launch Resurrection → Offer 3 recovery options (extend date, trim target, phased top-up) → Approve & resume.
- **Expected Inputs:** Stalled goal, current saved, current surplus, remaining horizon.
- **Expected Outputs:** Recovery paths with revised monthly & date.
- **AI Involvement:** Encouraging, non-judgmental tone.
- **Deterministic Calculation Requirements:** Reuses `reversePlanGoal` & `monthlyNeeded`.
- **Dependencies:** #51 Early-Warning System, #17 Decision Inbox.
- **Related Features:** #61 Goal Substitution, #54 Financial Crisis Room.
- **Potential Technical Architecture:** Recovery solver in `finance_engine`.
- **User Value:** High (reduces churn!). **Complexity:** Medium.
- **Risks:** Ensure revised plans respect realistic surplus.
- **Classification:** Next Phase. **Implementation Status:** Planned.

#### 61. Goal Substitution
- **Description:** Suggest practical alternative milestones when a goal becomes unrealistic (e.g., refurbished laptop, domestic trip alternative, staggered down-payment).
- **Problem Solved:** Keeps users moving forward rather than hitting a hard "Not feasible" dead end.
- **Intended User:** Users whose goal status is `not_feasible`.
- **User Journey:** Goal marked `not_feasible` → Explore realistic lower-cost / phased alternatives → Preview feasibility → Optionally replace/fork goal.
- **Expected Inputs:** Unfeasible goal, surplus, category.
- **Expected Outputs:** 2–3 alternative target/date pairs verified feasible by `finance_engine`.
- **AI Involvement:** Creative alternative brainstorming within category.
- **Deterministic Calculation Requirements:** Every suggested alternative verified via `reversePlanGoal`.
- **Dependencies:** #9 Reverse Planning, #60 Goal Resurrection.
- **Related Features:** #34 Opportunity Scout, #53 Purchase Intelligence.
- **Potential Technical Architecture:** Hybrid LLM idea generator + deterministic feasibility filter.
- **User Value:** Medium–High. **Complexity:** Medium.
- **Risks:** Never auto-replace a user's goal without explicit consent.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 62. Financial Shockwave
- **Description:** Simulate cascading effects of major external economic shocks (oil spike, inflation wave, recession, FX crash) across *all* user goals, income, and buffer simultaneously.
- **Problem Solved:** Real crises hit inflation, returns, and job security together — not one slider at a time.
- **Intended User:** Advanced planners stress-testing resilience.
- **User Journey:** Select composite shock preset → View heat map of affected goals + buffer survival.
- **Expected Inputs:** Composite shock vector (inflation, return, equity dip, FX, income delta).
- **Expected Outputs:** Portfolio-wide impact matrix.
- **AI Involvement:** Explains compounding interaction in plain words.
- **Deterministic Calculation Requirements:** Multi-factor recomputation over portfolio.
- **Dependencies:** #11 Event Impact Engine, #6 What-If Simulator, #54 Financial Crisis Room.
- **Related Features:** #11 Event Impact Engine, #42 Financial Multiverse.
- **Potential Technical Architecture:** Composite scenario preset runner.
- **User Value:** Medium–High. **Complexity:** High.
- **Risks:** Scenario presets must be clearly labelled as hypothetical stress tests, not predictions.
- **Classification:** Long-Term. **Implementation Status:** Planned.

#### 63. Opportunity Cost Detector
- **Description:** Quantify what each purchase or allocation decision sacrifices in terms of other active goals (e.g., "This ₹8,000 jacket delays your laptop by 1.6 months").
- **Problem Solved:** Translates abstract spending into concrete trade-offs against the user's own stated priorities.
- **Intended User:** All active goal holders.
- **User Journey:** Enter a prospective spend → Detector compares against surplus & lowest-buffer priority goal → Displays delay in days/months.
- **Expected Inputs:** Prospective spend (paise), active goals, monthly surplus.
- **Expected Outputs:** Goal delay impact & alternative trade-off.
- **AI Involvement:** Concise, non-judgmental phrasing.
- **Deterministic Calculation Requirements:** Exact delta division against goal's monthly allocation.
- **Dependencies:** #4 Goal Dashboard, #5 Smart Allocation.
- **Related Features:** #10 Regret Simulator, #53 Purchase Intelligence, #59 Financial Butterfly Effect.
- **Potential Technical Architecture:** Lightweight helper in `finance_engine`.
- **User Value:** High (simple, memorable utility). **Complexity:** Low–Medium.
- **Risks:** Must be user-triggered (not intrusive guilt popups).
- **Classification:** Next Phase. **Implementation Status:** Planned.

---

## Verification Check

- Total features documented: **63 / 63** (none dropped or silently merged).
- Priority concepts preserved: **9 / 9**.
- Verified against `main` (`30ccfc6`), `origin/feat/core-goal-planning` (`6c67314`), and Member A's local additions in `backend/`, `database/`, `frontend/app/api/`, and `tests/`.
