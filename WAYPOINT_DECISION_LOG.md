# WAYPOINT — Product & Technical Decision Log

> **Single Source of Truth:** [WAYPOINT_MASTER_CONTEXT.md](WAYPOINT_MASTER_CONTEXT.md)  
> **Related Docs:** [Feature Catalog](WAYPOINT_FEATURE_CATALOG.md) · [Architecture](WAYPOINT_TECHNICAL_ARCHITECTURE.md) · [Team Coordination](WAYPOINT_TEAM_COORDINATION.md) · [Product Pitch](WAYPOINT_PRODUCT_PITCH.md)

This document separates **Confirmed Decisions**, **Proposed Decisions**, **Open Questions**, **Rejected Ideas**, **Conflicting Assumptions**, **Technical Debt**, and **Architecture Risks**. Nothing unapproved is ever treated as a final team decision.

---

## 1. Confirmed Decisions

| ID | Decision | Reason | Alternatives Considered | Impacted Modules | Owner | Date | Status | Reversible? |
|---|---|---|---|---|---|---|---|---|
| DEC-001 | **All money values are whole safe-integer paise everywhere.** Convert to rupees only for display. | Eliminates floating-point rounding drift in financial calculations and DB storage. | Floating-point rupees; `Decimal.js` strings everywhere. | `backend/contracts`, `database`, `finance_engine`, `frontend`, `datasets` | All | 2026-12-24 | Confirmed (`README.md`, `001_init.sql`, `engine.ts`) | No (foundational) |
| DEC-002 | **Deterministic engine (`finance_engine`) is the sole arithmetic source of truth.** LLMs never calculate money values. | Prevents hallucinated numbers and enables verifiable financial correctness + regulatory safety. | Letting LLM compute SIP/allocation amounts directly. | `finance_engine`, `ai_agent`, `backend`, `frontend` | Member B / Host | 2026-12-24 | Confirmed (`README.md`, `ai_agent/README.md`) | No (core principle) |
| DEC-003 | **Explicit user approval is required before any plan changes.** Recommendations always start `pending`. | Matches India's regulatory reality (assists, never executes unilaterally) and builds user trust. | Auto-applying AI plan updates. | `database`, `backend`, `ai_agent`, `frontend` (Inbox) | Member A / D / Host | 2026-12-24 | Confirmed (`001_init.sql`, `contracts/index.ts`, `002_*.sql`) | No (core principle) |
| DEC-004 | **Shared Zod contracts live in `backend/contracts/index.ts`.** Must stay backward-compatible and team-coordinated. | Prevents schema drift across 4 parallel developers and AI assistants. | Duplicate types per module. | All | Member A (steward) | 2026-12-24 | Confirmed (`README.md`) | Yes (coordinated PR) |
| DEC-005 | **Next.js 15 App Router (`frontend/`) + Node 22.6+ (`--experimental-strip-types`) + Supabase Auth/Postgres.** | Single TypeScript monorepo stack fast enough for a 72-hour 4-member hackathon; zero separate API server deployment required. | Separate Express/FastAPI backend; Firebase. | All | All | 2026-12-24 | Confirmed (`package.json`, `frontend/next.config.mjs`) | Partially |
| DEC-006 | **User isolation enforced via Supabase Row Level Security (`auth.uid() = user_id`) on every user table.** | Defense-in-depth so cross-user reads/writes are blocked at the database layer even if app code slips. | App-layer `WHERE user_id = ?` only. | `database`, `backend` | Member A | 2026-12-24 | Confirmed (`001_init.sql`, `002_*.sql`) | No (security baseline) |
| DEC-007 | **Two-Plan Engine compares `priority_first` vs `balanced_proportional` (never forces a second plan if identical).** | Clear trade-off presentation without manufactured choices. | Single recommendation only; 3+ options. | `finance_engine`, `ai_agent`, `backend/contracts` | Member B | 2026-12-25 | Confirmed on `origin/feat/core-goal-planning` (awaiting merge) | Yes |
| DEC-008 | **Bounded Node Worker execution for planning engine (`maxConcurrency=2`, `timeoutMs=30s`) + Next standalone packaging.** | Isolates CPU-heavy BigInt rational math from request event loop and prevents DoS. | Running synchronously on main API thread. | `finance_engine/planning-executor.ts`, `frontend/next.config.mjs`, `scripts/` | Member B | 2026-12-25 | Confirmed on `origin/feat/core-goal-planning` (awaiting merge) | Yes |
| DEC-009 | **Additive forward migration `database/002_auth_security_and_approvals.sql`.** Preserve `001_init.sql` untouched. | Safe for teammates who already executed `001_init.sql` in Supabase. | Editing `001_init.sql` in place. | `database/` | Member A | 2026-12-25 | Confirmed (local Member A implementation) | Yes |
| DEC-010 | **Atomic `SECURITY INVOKER` Postgres RPCs (`approve_recommendation`, `reject_recommendation`) enforce one-time state transition and append `plan_versions` + `audit_logs`.** | Prevents race conditions, partial writes, and silent plan tampering while preserving RLS. | Multi-step client-side queries; `SECURITY DEFINER` bypass. | `database`, `backend/db/repositories.ts`, `/api/recommendations/[id]/*` | Member A | 2026-12-25 | Confirmed (local Member A implementation) | Yes |
| DEC-011 | **Feature branch workflow (`feat/<name>-<thing>`) merged via Pull Request.** | Prevents accidental overwrites across 4 members. | Committing directly to `main`. | Git workflow | All | 2026-12-24 | Confirmed (`README.md`) | Yes |

---

## 2. Proposed Decisions (Awaiting Team Sign-Off)

| ID | Proposal | Reason | Impacted Modules | Proposed By | Status |
|---|---|---|---|---|---|
| PROP-001 | Merge `origin/feat/core-goal-planning` (`6c67314`) into `main` promptly via PR after verifying standalone build and tests on a Node 22.6+ machine. | Unlocks Member B's entire engine and AI service for A, C, and D integration. | `finance_engine`, `ai_agent`, `package.json`, `frontend/next.config.mjs` | Documentation Audit / Member A | Proposed |
| PROP-002 | Standardize **asset-class allocation** layer (Savings / Debt / Equity / Gold % glide-path) in `finance_engine` to directly satisfy PMx 2027 Round 1 Section 5. | Currently `engine.ts` allocates *monthly surplus across goals*, NOT *across asset classes*. | `finance_engine`, `ai_agent`, `datasets`, `WAYPOINT_PRODUCT_PITCH.md` | Strategy Review | Proposed |
| PROP-003 | Add a public, login-free **Demo / Sandbox Mode** route using `datasets/asha.ts` and `datasets/aarav.ts`. | PMx Round 1 submission guidelines (Slide 16) explicitly require: *"make sure it is viewable without a login."* | `frontend/`, `datasets/` | Strategy Review | Proposed |
| PROP-004 | Add `datasets/aarav.ts` matching the exact PMx 2027 sample user (Aarav, 23, Indore). | Every competing team is evaluated on Aarav's starting plan + ≥3 scenarios. | `datasets/`, `tests/`, pitch demo | Strategy Review | Proposed |
| PROP-005 | Wire `POST /api/plans/generate` server route connecting Member A's `createSupabasePlanningVerifier()` → Member B's `createPlanningIdentityBoundary()` → `createAIPlanningService().planWithReceipt()` → Member A's `createPendingRecommendation()`. | Completes end-to-end authenticated planning flow. | `frontend/app/api/`, `backend/`, `ai_agent/` | Member A / B | Proposed |
| PROP-006 | Add explicit compounding-convention toggle/note (`annual` vs `monthly` nominal/12) when presenting PMx sample user comparisons. | PMx PDF states annual compounding for Aarav; `finance_engine` uses nominal annual ÷ 12 monthly compounding. | `finance_engine/`, `WAYPOINT_PRODUCT_PITCH.md` | Strategy Review | Proposed |

---

## 3. Open Questions & Unresolved Decisions

| ID | Question | Impact | Owners Needed | Blocking? |
|---|---|---|---|---|
| DEC-OPEN-01 | **How should Member B's portfolio-level `AIPlanningResult` map into Member A/D's per-goal `Recommendation` contract?** (One `Recommendation` per goal with up to 2 `PlanOption`s, or a portfolio-level recommendation schema?) | Blocks Decision Inbox end-to-end wiring and `POST /api/plans/generate`. | A, B, D | **YES — High** |
| DEC-OPEN-02 | **Is `LiveSessionStore` (process-local in-memory) sufficient for hackathon deployment, or do we need a shared Redis/DB revocation check?** Member B's `isSessionActive` is strictly synchronous; multi-instance serverless deployments break in-memory revocation. | Blocks production horizontal scaling; OK on single-process Node standalone server. | A, B | Medium (single-instance MVP OK) |
| DEC-OPEN-03 | **Should `ANTHROPIC_API_KEY` + `ANTHROPIC_MODEL` be enabled for the live hackathon demo, or run deterministic fallback?** Requires API key, model choice, and privacy/data-sharing sign-off. | Affects AI demo latency, cost, and pitch claims. | B, Host | Medium |
| DEC-OPEN-04 | **Are Member C (Onboarding/Dashboard) and Member D (Simulator/Decision Inbox/Datasets) working in local unpushed branches?** No remote branches exist for C or D. | Blocks integration scheduling and timeline visibility. | C, D, Host | **YES — High** |
| DEC-OPEN-05 | **Does WAYPOINT position itself primarily as a standalone product OR as a Goal-First layer inside Groww?** PMx PDF allows either; positioning shapes monetization and GTM claims. | Shapes final deck & pitch narrative. | Host | Medium |
| DEC-OPEN-06 | **Should asset-class allocation (Savings/Debt/Equity/Gold) support optional user-editable return/inflation assumptions in the UI, or preset conservative assumptions only?** | Affects UX simplicity vs transparency. | B, C, D | Low–Medium |
| DEC-OPEN-07 | **Supabase project setup status:** Has a live Supabase project been created, and have `001_init.sql` + `002_auth_security_and_approvals.sql` been executed in it? | Blocks live Auth/DB testing. | A, Host | **YES — High** |
| DEC-OPEN-08 | **Which email confirmation mode will Supabase Auth use for hackathon demo?** Disabling email confirm speeds up live signups; keeping it on uses `emailConfirmationRequired: true` flow (already supported by Member A's `/api/auth/signup`). | Affects onboarding UX smoothness. | A, C | Low |

---

## 4. Rejected / Deferred Ideas (For 72-Hour MVP)

| Idea | Reason Rejected / Deferred | Revisited In |
|---|---|---|
| Building all 63 features before demo | Impossible in 72 hours with 4 members; dilutes core quality. | Phased Roadmap (v1.1–v3) |
| Letting an LLM calculate SIPs, allocations, or returns directly | Unacceptable hallucination risk & breaks deterministic truth principle. | Never |
| Auto-executing fund trades or silently updating plans | Violates user consent, trust, and SEBI regulatory reality. | Never |
| Live stock/mutual-fund scheme picking inside MVP | Crosses closer to SEBI-regulated investment advice; PMx PDF explicitly allows staying at asset-class level. | Out of scope unless licensed RIA |
| Live crypto trading / wallet custody | Outside WAYPOINT's mission; crypto stays educational/simulation only. | Never (educational only) |
| Putting `ANTHROPIC_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in `NEXT_PUBLIC_*` | Severe credential exposure vulnerability. | Never |

---

## 5. Conflicting Assumptions & Architectural Discrepancies Found

1. **Allocation Definition Gap (Cross-Goal vs Cross-Asset):**
   - *Repo reality (`origin/feat/core-goal-planning`):* `finance_engine/engine.ts` allocates **monthly surplus across multiple goals** (`priority_first` vs `balanced_proportional`).
   - *PMx 2027 PDF Section 5 expectation:* The Allocation Engine must also show how money splits **across asset classes** (savings, debt, equity, gold) over time and reacts to market dips/rallies/inflation/repo cuts.
   - *Resolution needed:* Add asset-class glide-path allocation module (`PROP-002`) without breaking existing cross-goal engine functions.
2. **Compounding Convention Mismatch:**
   - *Repo reality (`origin/feat/core-goal-planning`):* Nominal annual return ÷ 12 compounded monthly; end-of-month contributions; effective annual inflation.
   - *PMx 2027 PDF Page 13:* Explicitly states *"returns compound once a year"* (while allowing teams to change assumptions if clearly stated).
   - *Resolution:* Keep `engine.ts` exact monthly compounding as the product standard AND state the difference transparently in `WAYPOINT_PRODUCT_PITCH.md`.
3. **Sample Persona Mismatch (`Asha` vs `Aarav`):**
   - *Repo reality (`main`):* `datasets/asha.ts` models **Asha** (₹45k income, ₹12k surplus, Laptop ₹1L / 18m, Goa trip ₹30k / 10m).
   - *PMx 2027 PDF Page 12:* Requires running every team's engine on **Aarav** (23, Indore, ₹35k income, ₹40k saved, ₹3k/mo, Bike ₹1.2L → ₹1.323L in 24m @5% inflation). Also mentions **Riya** (24, Pune, camera ₹80k in 2y).
   - *Resolution:* Keep Asha for product demo diversity; add `datasets/aarav.ts` for PMx benchmark comparison (`PROP-004`).
4. **Portfolio Result vs Per-Goal Recommendation Contract:**
   - *Member B's `AIPlanningResult`* returns portfolio-level `plans.planA` / `plans.planB` covering up to 50 goals.
   - *Shared `backend/contracts` `Recommendation`* models a **single `goalId`** with 1–2 `PlanOption`s (`label`, `monthly`, `months`, `why`, `risks`, `assumptions`).
   - *Resolution:* Tracked as `DEC-OPEN-01`.
5. **Login Gate vs Login-Free Demo Requirement:**
   - *Product security architecture:* Requires authenticated Supabase JWT for personal data.
   - *PMx 2027 Submission Guidelines:* Demo link must be viewable **without a login**.
   - *Resolution:* Tracked as `PROP-003` (dedicated read-only sandbox/overview route).

---

## 6. Technical Debt & Known Risks

| ID | Issue | Severity | Area | Mitigation |
|---|---|---|---|---|
| DEBT-001 | Local environment lacks Node.js (`node`/`npm` not on PATH); Member A's new TypeScript files and test suite could not be executed in this session. | High (Verification) | Local machine | Run `npm test` and `npm run build` on a Node 22.6+ machine before merging. |
| DEBT-002 | `LiveSessionStore` is process-local (in-memory `Map`). Revocation does not sync across multiple serverless/container instances. | Medium–High | `backend/auth/session-store.ts` | Documented single-process limitation; back with shared Redis/store or async DB check for multi-instance prod. |
| DEBT-003 | `frontend/app/page.tsx` renders static `asha.ts` sample data with hardcoded `0%` return and `0%` inflation. | Medium | `frontend/` (Member C) | Connect to live API + add explicit assumption display / demo toggle. |
| DEBT-004 | `origin/feat/core-goal-planning` modifies `frontend/next.config.mjs`, `frontend/app/globals.css`, `frontend/app/layout.tsx`, and `package.json` — potential minor merge conflict if C edits those same files. | Medium | Git integration | Merge Member B's branch before heavy Member C styling edits. |
| DEBT-005 | No CI workflow (`.github/workflows/`) exists to run `npm test`, TypeScript typecheck, and worker package verification automatically. | Low–Medium | Repo ops | Add GitHub Actions workflow post-MVP. |
| DEBT-006 | `backend/db/repositories.ts` trusts `approve_recommendation` RPC to exist in Supabase; forgetting to run `002_auth_security_and_approvals.sql` causes runtime RPC errors. | Medium | Database setup | Document sequential migration run (`001_init.sql` then `002_auth_security_and_approvals.sql`) clearly. |
| DEBT-007 | Next.js `output: "standalone"` requires Node worker packaging (`scripts/package-planning-worker.mjs`) — Edge runtimes cannot run Member B's worker executor. | Medium | Deployment | All Member A API routes explicitly set `export const runtime = "nodejs";`. |

---

## 7. Change History

| Change ID | Agent / Member | Date | Module Affected | Summary | Breaking? |
|---|---|---|---|---|---|
| CHG-001 | Waypoint Team | 2026-12-24 | Initial scaffold (`c6a6cf7`, `d517395`) | Created monorepo folders, `001_init.sql`, `backend/contracts/index.ts`, `finance_engine/engine.ts`, `datasets/asha.ts`, sample overview page, tests. | N/A |
| CHG-002 | Member B (Vaishnavi) | 2026-12-25 | `main` (`30ccfc6`) | Saved working Next.js setup. | No |
| CHG-003 | Member B (Vaishnavi) | 2026-12-25 | `origin/feat/core-goal-planning` (`6c67314`) | Implemented exact BigInt finance engine, `monthlySurplus`, `allocateGoals`, `reversePlanGoal`, `generateTwoPlans`, bounded Node worker executor, `ai_agent/planning-service.ts`, `planning-provider.ts`, identity boundary, result receipts, packaging scripts, and 7 test files (2,700 insertions). | No (unmerged branch) |
| CHG-004 | Member A (AI Agent) | 2026-12-25 | `database/`, `backend/`, `frontend/app/api/`, `tests/` | Added `002_auth_security_and_approvals.sql`, additive contracts in `backend/contracts/index.ts` (100% backward compatible), Supabase clients, `LiveSessionStore`, cookie/JWT auth service + Member B verifier adapter, RLS repositories, 12 Next.js API routes, and `tests/backend-auth-contracts.test.ts`. | No |
| CHG-005 | Member A / Documentation Lead (AI Agent) | 2026-12-25 | Root Markdown docs | Created complete 6-document WAYPOINT knowledge base (`WAYPOINT_MASTER_CONTEXT.md`, `WAYPOINT_FEATURE_CATALOG.md`, `WAYPOINT_TECHNICAL_ARCHITECTURE.md`, `WAYPOINT_TEAM_COORDINATION.md`, `WAYPOINT_DECISION_LOG.md`, `WAYPOINT_PRODUCT_PITCH.md`). | No |
