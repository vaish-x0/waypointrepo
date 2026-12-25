# WAYPOINT — Team Coordination, Ownership & AI-to-AI Collaboration Protocol

> **Single Source of Truth:** [WAYPOINT_MASTER_CONTEXT.md](WAYPOINT_MASTER_CONTEXT.md)  
> **Related Docs:** [Feature Catalog](WAYPOINT_FEATURE_CATALOG.md) · [Architecture](WAYPOINT_TECHNICAL_ARCHITECTURE.md) · [Decision Log](WAYPOINT_DECISION_LOG.md) · [Product Pitch](WAYPOINT_PRODUCT_PITCH.md)

This document aligns every human team member AND every AI coding assistant working on WAYPOINT so no module drifts, duplicates work, or breaks another member's contract.

---

## 1. Team Ownership & Verified Status Matrix

> **Honesty Rule:** Intended responsibilities are NOT proof of completed work. Status below strictly reflects verified Git history (`main` at `30ccfc6`, `origin/feat/core-goal-planning` at `6c67314`) and local files created for Member A in this workspace. Unpushed local branches of Members C and D cannot be inspected.

### Member A — Backend, Authentication & Database *(Executed in this workspace)*
- **Intended Ownership:** Signup, login, logout, session auth, profile APIs, goal CRUD APIs, Supabase setup & integration, RLS & user-specific data access, plan history & approval-related DB operations, steward of `backend/contracts/index.ts`.
- **Verified Completed (in this workspace — runtime tests pending Node 22.6+):**
  - `database/001_init.sql` (existing core schema on `main`)
  - `database/002_auth_security_and_approvals.sql` (forward migration: extended profile/goal columns, `audit_logs`, `user_sessions`, explicit RLS, immutable `plan_versions`, `approve_recommendation` & `reject_recommendation` atomic `SECURITY INVOKER` RPCs)
  - `backend/env.ts` (server-only Supabase config validation, fails closed)
  - `backend/contracts/index.ts` (preserved existing `Profile`, `Goal`, `PlanOption`, `Recommendation` verbatim for Member B compatibility; added additive Auth, Profile, Goal, Recommendation, PlanVersion, and ApiError schemas)
  - `backend/supabase/client.ts` (stateless anon auth client + per-request JWT-scoped RLS client)
  - `backend/auth/session-store.ts` (`LiveSessionStore` implementing synchronous `isSessionActive` for Member B's verifier boundary)
  - `backend/auth/cookies.ts` (HttpOnly/SameSite=Lax/Secure cookie helpers + Bearer extractor)
  - `backend/auth/auth-service.ts` (`signupWithEmail`, `loginWithEmail`, `authenticateRequest`, `logoutRequest`, `createSupabasePlanningVerifier`)
  - `backend/http.ts` (safe error mapping, Zod/RangeError/ConfigError/AppError → HTTP status without leaking internals)
  - `backend/db/repositories.ts` (RLS-enforced CRUD for profiles, goals, plan versions, recommendations + RPC approval/rejection)
  - `backend/index.ts` (barrel exports)
  - 12 thin Next.js App Router API routes under `frontend/app/api/`:
    - `GET /api/health`
    - `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
    - `GET/PUT /api/profile`
    - `GET/POST /api/goals`
    - `GET/PATCH/DELETE /api/goals/[id]`
    - `GET /api/goals/[id]/plan-history`
    - `GET/POST /api/recommendations`
    - `POST /api/recommendations/[id]/approve`, `POST /api/recommendations/[id]/reject`
  - `tests/backend-auth-contracts.test.ts`
- **Partially Implemented:** Live Supabase project execution & end-to-end runtime verification (requires external Supabase keys + Node 22.6+).
- **Pending:**
  - `POST /api/plans/generate` bridge route (blocked on merging Member B's branch & resolving `DEC-OPEN-01`).
  - Durable cross-instance session revocation store if scaling beyond single-instance Node server (`DEC-OPEN-02`).
  - Running `npm test` and `npm run build` on a machine with Node 22.6+.
- **Contracts Owned:** `backend/contracts/index.ts`, `database/*.sql`, `frontend/app/api/*` (auth/profile/goals/recommendations/plan-history).
- **Dependencies:** Needs Member B's `AIPlanningResult` → `Recommendation` mapping agreement (`DEC-OPEN-01`); needs Host's Supabase project URL + anon key.
- **Risks & Blockers:** Node.js not installed in current local environment; Supabase credentials not provisioned yet.

### Member B — Financial Planning Engine & AI *(Vaishnavi — remote branch `origin/feat/core-goal-planning`)*
- **Intended Ownership:** Core financial calculation engine, monthly surplus & affordability, smart allocation, AI financial planning & reasoning, reverse planning, two-plan comparison, assumptions & numerical validation, AI explanations, gold/currency planning intelligence, calculation/AI tests.
- **Verified Completed on `origin/feat/core-goal-planning` (`6c67314` — NOT yet merged to `main`):**
  - `finance_engine/engine.ts` (exact BigInt rational math: `monthlyNeeded`, `planGoals`, `portfolioAffordability`, `monthlySurplus`, `allocateGoals`, `reversePlanGoal`, `generateTwoPlans`)
  - `finance_engine/planning-executor.ts` & `finance_engine/planning.worker.mjs` (bounded Node worker pool, concurrency=2, timeout=30s)
  - `ai_agent/planning-provider.ts` (Anthropic Messages API adapter with bounded 65 KB response reader, abort timeout, redirect block)
  - `ai_agent/planning-service.ts` (`createPlanningIdentityBoundary`, `createAIPlanningService`, `planWithReceipt`, `validateAIPlanningResult`, `validatePlanningResultReceipt`, deterministic fallback)
  - `scripts/package-planning-worker.mjs` & `scripts/verify-planning-package.mjs`
  - Comprehensive test suite (`tests/engine.test.ts`, `tests/goal-allocation.test.ts`, `tests/monthly-surplus.test.ts`, `tests/reverse-planning.test.ts`, `tests/two-plans.test.ts`, `tests/planning-worker.test.ts`, `tests/ai-planning.test.ts`)
- **Partially Implemented:**
  - AI Assistant: fact-grounded plan reasoner exists; open conversational Q&A UI not built.
  - Smart Allocation: cross-goal surplus allocation exists; **cross-asset-class** allocation (Savings/Debt/Equity/Gold %) not built yet.
- **Pending:**
  - Merge `origin/feat/core-goal-planning` into `main`.
  - Asset-class glide-path allocation module (`PROP-002`) for PMx 2027 compliance.
  - Gold & currency planning helpers (Next Phase).
  - Live Anthropic API configuration review (`DEC-OPEN-03`).
- **Contracts Owned:** `finance_engine/*`, `ai_agent/*` (`AIPlanningInputSchema`, `AIPlanningResultSchema`, `PlanningAuthenticationVerifier`).
- **Dependencies:** Needs Member A's `createSupabasePlanningVerifier()` wired at server startup; needs `DEC-OPEN-01` mapping agreement with A & D.
- **Risks & Blockers:** Unmerged PR; merge conflicts possible on `frontend/next.config.mjs` / `globals.css` / `layout.tsx` if Member C edits concurrently.

### Member C — Frontend, Onboarding & Dashboard
- **Intended Ownership:** Onboarding screens & forms, income/expenses/savings/profile input UI, main dashboard, goal creation & tracking UI, displaying AI-generated plans, connecting frontend screens to backend APIs, overall UI/UX & responsive design.
- **Verified Completed (on `main`):** Basic sample-data overview screen in `frontend/app/page.tsx`, `layout.tsx`, `globals.css`. *(No Member C feature branch visible on remote.)*
- **Partially Implemented:** Visual timeline prototype on `main` (hardcoded `datasets/asha.ts`, 0% return/inflation).
- **Pending:** Signup/Login pages, Onboarding form (`PUT /api/profile`), Goal Creation/Edit modal (`POST/PATCH/DELETE /api/goals`), Live Dashboard wired to APIs, Plan History comparison UI (`GET /api/goals/[id]/plan-history`), AI Two-Plan display cards, login-free Demo Mode (`PROP-003`).
- **Contracts Owned:** Frontend screens & shared layout/navigation components (excluding Simulator & Decision Inbox UI).
- **Dependencies:** Member A API routes (now ready locally!); Member B plan display contract (`AIPlanningResult` after merge).
- **Risks & Blockers:** No pushed remote branch visible (`DEC-OPEN-04`); must convert rupees ↔ whole paise cleanly at form boundaries!

### Member D — Simulator, Decision Inbox & Datasets
- **Intended Ownership:** What-if financial simulator, Decision Inbox, user approval/rejection UI, financial datasets & sample data, supporting gold/currency/simulation data, simulator-related frontend integration.
- **Verified Completed (on `main`):** `datasets/asha.ts` (minimal sample user). *(No Member D feature branch visible on remote.)*
- **Partially Implemented:** None beyond `asha.ts`.
- **Pending:** `datasets/aarav.ts` (PMx 2027 required sample user), scenario preset datasets (dip, rally, inflation shock, repo cut, raise/job loss), What-If Simulator UI & stateless API wrapper, Decision Inbox UI wired to Member A's `/api/recommendations`, `/approve`, `/reject` endpoints, Gold/FX reference datasets.
- **Contracts Owned:** `datasets/*`, Simulator & Decision Inbox pages/components.
- **Dependencies:** Member A `/api/recommendations/*` (now ready locally!); Member B `finance_engine` functions (`origin/feat/core-goal-planning`); `DEC-OPEN-01` mapping agreement.
- **Risks & Blockers:** No pushed remote branch visible (`DEC-OPEN-04`); needs `DEC-OPEN-01` resolved to finalize Decision Inbox card schema.

### Host / Product Lead
- **Intended Ownership:** Overall product vision, strategy, team coordination, integration alignment, scope & prioritisation, cross-member dependency management, final product quality, PMx 2027 Round 1 pitch deck & demo link verification.
- **Verified Completed:** Initial product vision, 63-feature brief, competitor list, PMx 2027 problem statement shared.
- **Pending:** Provision Supabase project + keys (`DEC-OPEN-07`), coordinate PR merge of Member B's branch (`PROP-001`), check status of C & D branches (`DEC-OPEN-04`), finalize `DEC-OPEN-01` through `DEC-OPEN-08`, verify login-free demo link before **28 December 2026** PMx Round 1 deadline.

---

## 2. Folder Ownership Rules

| Path | Owner | Others Must Coordinate Before Editing? |
|---|---|---|
| `backend/contracts/index.ts` | Member A (steward) | **YES — mandatory team announcement** |
| `backend/auth/*`, `backend/db/*`, `backend/supabase/*`, `backend/env.ts`, `backend/http.ts` | Member A | YES |
| `database/*.sql` | Member A | YES (always additive migrations) |
| `frontend/app/api/auth/*`, `profile/*`, `goals/*`, `recommendations/*`, `health/*` | Member A | YES |
| `finance_engine/*` | Member B | YES |
| `ai_agent/*` | Member B | YES |
| `frontend/app/*` (onboarding, dashboard, goals, nav, layout) | Member C | YES |
| `frontend/app/simulator/*`, `frontend/app/inbox/*` (proposed) | Member D | YES |
| `datasets/*` | Member D | YES |
| `tests/*` | Module owner | Add tests in module-specific files |
| `WAYPOINT_*.md` | Shared (Host coordinates) | Update after approved architectural changes |

---

## 3. Shared API Contract Summary (Member A → C & D)

All amounts are **whole safe-integer paise**. All protected routes require either an `Authorization: Bearer <jwt>` header OR the HttpOnly `wp_access_token` cookie set by `/api/auth/login` or `/api/auth/signup`.

| Method | Route | Auth? | Request Body | Success Response |
|---|---|---|---|---|
| `GET` | `/api/health` | No | — | `200 { status, service, supabaseConfigured, timestamp }` |
| `POST` | `/api/auth/signup` | No | `AuthSignupInput` | `201 { user, emailConfirmationRequired, expiresAt? }` + cookies |
| `POST` | `/api/auth/login` | No | `AuthLoginInput` | `200 { user, expiresAt }` + cookies |
| `POST` | `/api/auth/logout` | Optional | — | `200 { revoked }` + clears cookies |
| `GET` | `/api/auth/me` | Yes | — | `200 { user, session: { sessionId, expiresAt } }` |
| `GET` | `/api/profile` | Yes | — | `200 { profile: ProfileRecord \| null }` |
| `PUT` | `/api/profile` | Yes | `ProfileUpsertInput` | `200 { profile: ProfileRecord }` |
| `GET` | `/api/goals` | Yes | — | `200 { goals: GoalRecord[] }` |
| `POST` | `/api/goals` | Yes | `GoalCreateInput` | `201 { goal: GoalRecord }` |
| `GET` | `/api/goals/[id]` | Yes | — | `200 { goal: GoalRecord }` |
| `PATCH` | `/api/goals/[id]` | Yes | `GoalUpdateInput` | `200 { goal: GoalRecord }` |
| `DELETE` | `/api/goals/[id]` | Yes | — | `200 { deleted: true, id }` |
| `GET` | `/api/goals/[id]/plan-history` | Yes | — | `200 { versions: PlanVersionRecord[] }` |
| `GET` | `/api/recommendations?status=&goalId=` | Yes | — | `200 { recommendations: RecommendationRecord[] }` |
| `POST` | `/api/recommendations` | Yes | `RecommendationCreateInput` (`status: "pending"`) | `201 { recommendation: RecommendationRecord }` |
| `POST` | `/api/recommendations/[id]/approve` | Yes | `{ optionIndex: 0\|1, reason? }` | `200 { recommendation, planVersion }` |
| `POST` | `/api/recommendations/[id]/reject` | Yes | `{ reason? }` | `200 { recommendation }` |

Standard error envelope: `{ "error": { "code": "STRING_CODE", "message": "Human readable message", "details?": [...] } }`.

---

## 4. AI-to-AI Collaboration Protocol

Different team members use different AI coding assistants. **Paste the checklist below into every AI session before starting substantial work:**

1. Read [WAYPOINT_MASTER_CONTEXT.md](WAYPOINT_MASTER_CONTEXT.md) before making architectural or product assumptions.
2. Understand the entire product vision, not only your assigned module.
3. Respect folder and contract ownership boundaries (Section 2).
4. Inspect existing code and remote branches (`git branch -a`, `git status`) before proposing edits.
5. Never assume another member's module works a specific way without checking its documented contract or actual code.
6. Never independently redefine shared APIs or database schemas (`backend/contracts/index.ts`, `database/*.sql`).
7. Never duplicate existing functionality (e.g., never reimplement `monthlyNeeded`, `monthlySurplus`, or `Auth` helpers).
8. Never silently remove any of the 63 features or previously agreed requirements.
9. Preserve backward compatibility unless a coordinated breaking change is approved in `WAYPOINT_DECISION_LOG.md`.
10. Never modify another member's owned module without explicit coordination.
11. Clearly label **facts vs assumptions vs proposals vs open decisions**.
12. Update relevant `WAYPOINT_*.md` docs after approved architectural changes.

### Mandatory Change Communication Template

```markdown
### Change Report
- **Change ID:** CHG-XXX
- **Agent / Member:** Member X (Tool/Model)
- **Date:** YYYY-MM-DD
- **Module Affected:** <folder/module>
- **Reason for Change:** <concise why>
- **Files Modified / Added:** <exact paths>
- **API or Schema Changes:** <none | details>
- **Dependencies Affected:** <modules/packages>
- **Other Members Affected:** <A/B/C/D/Host>
- **Breaking Change Status:** No / Yes (approval ref)
- **Tests Performed:** <exact commands>
- **Test Results:** <pass/fail/skipped + reason>
- **Security Implications:** <RLS, auth, secrets, PII>
- **Documentation Updated:** <list of WAYPOINT_*.md files>
- **Required Actions from Other Members:** <actionable items>
```

### Mandatory Cross-Agent Handoff Template

```markdown
### Cross-Agent Handoff
- **Implemented:** <bullet list of exact files & behaviors>
- **Not Implemented:** <explicit gaps>
- **What Other Modules Must Do:** <per-member next actions>
- **Exact Interfaces & Contracts:** <exports, routes, schemas>
- **Known Limitations:** <e.g., runtime limits, single-process state>
- **Integration Instructions:** <step-by-step wiring>
- **Outstanding Questions:** <link to DEC-OPEN-XX>
- **Verification Evidence:** <command output or explicit note if unverified>
```

---

## 5. Active Handoff: Member A → Team (B, C, D, Host)

- **Implemented:**
  - Additive DB migration `database/002_auth_security_and_approvals.sql` (explicit RLS, `updated_at` triggers, immutable `plan_versions`, `audit_logs`, `user_sessions`, atomic `approve_recommendation` and `reject_recommendation` RPCs).
  - Backward-compatible additive schemas in `backend/contracts/index.ts`.
  - Complete backend layer under `backend/` (`env.ts`, `http.ts`, `supabase/client.ts`, `auth/cookies.ts`, `auth/session-store.ts`, `auth/auth-service.ts`, `db/repositories.ts`, `index.ts`).
  - 12 Next.js App Router API routes under `frontend/app/api/`.
  - Contract, session-store, cookie, and error-handling tests in `tests/backend-auth-contracts.test.ts`.
- **Not Implemented:**
  - `POST /api/plans/generate` integration route (waiting on Member B branch merge + `DEC-OPEN-01`).
  - Distributed/shared Redis revocation store (`DEC-OPEN-02`).
  - Supabase project provisioning & live SQL execution (`DEC-OPEN-07`).
- **What Other Modules Must Do:**
  - **Member B:** Merge `origin/feat/core-goal-planning` into `main`, then confirm `createSupabasePlanningVerifier()` satisfies `createPlanningIdentityBoundary(verifier)` and agree on `DEC-OPEN-01`.
  - **Member C:** Build Login/Signup, Onboarding (`PUT /api/profile`), Goals (`GET/POST/PATCH/DELETE /api/goals`), and Plan History (`GET /api/goals/[id]/plan-history`) UI using whole-paise conversion at form boundaries.
  - **Member D:** Build Decision Inbox UI wired to `GET /api/recommendations`, `POST /api/recommendations/[id]/approve`, and `POST /api/recommendations/[id]/reject`.
  - **Host:** Create Supabase project, execute `001_init.sql` then `002_auth_security_and_approvals.sql`, set `frontend/.env.local`.
- **Known Limitations:**
  - `LiveSessionStore` is in-memory per Node process (safe for single-instance `next start` / standalone server; needs shared store for horizontal scale).
  - Every API route uses `runtime = "nodejs"` (not compatible with Edge runtime).
- **Verification Evidence:**
  - Static code review completed; **runtime test execution (`npm test`, `npm run build`) could NOT run on this machine because Node.js is not installed / not on `PATH`.** Must be verified on a Node 22.6+ machine before merging to `main`.
- **Outstanding Questions:** `DEC-OPEN-01`, `DEC-OPEN-02`, `DEC-OPEN-04`, `DEC-OPEN-07`, `DEC-OPEN-08`.
