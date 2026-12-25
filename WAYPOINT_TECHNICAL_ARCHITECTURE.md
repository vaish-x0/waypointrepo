# WAYPOINT — Technical Architecture & Integration Guide

> **Single Source of Truth:** [WAYPOINT_MASTER_CONTEXT.md](WAYPOINT_MASTER_CONTEXT.md)  
> **Related Docs:** [Feature Catalog](WAYPOINT_FEATURE_CATALOG.md) · [Team Coordination](WAYPOINT_TEAM_COORDINATION.md) · [Decision Log](WAYPOINT_DECISION_LOG.md) · [Product Pitch](WAYPOINT_PRODUCT_PITCH.md)

Every component below is explicitly tagged:
- `[MAIN]` — Verified on `main` (`30ccfc6`)
- `[BRANCH-B]` — Verified on `origin/feat/core-goal-planning` (`6c67314`, unmerged)
- `[LOCAL-A]` — Implemented in this workspace by Member A (pending Node 22.6+ test run & PR)
- `[PROPOSED]` — Not yet implemented in any inspected branch

---

## 1. System Overview

WAYPOINT is a single-repository **Next.js 15 + TypeScript (Node 22.6+)** full-stack application backed by **Supabase (Auth + PostgreSQL with RLS)**, a **pure deterministic financial calculation engine** (`finance_engine/`), and an optional **fact-grounded AI reasoning layer** (`ai_agent/` using the Anthropic Messages API).

### Diagram 1: System Architecture

```mermaid
flowchart TB
    subgraph Client["Browser / Next.js Client (Member C & D)"]
        UI_Pub["Overview / Demo UI [MAIN]"]
        UI_Core["Onboarding, Dashboard, Goals [PROPOSED]"]
        UI_Sim["What-If Simulator & Decision Inbox [PROPOSED]"]
    end

    subgraph Server["Next.js 15 Server — Node.js Runtime (≥22.6)"]
        API_A["Auth / Profile / Goals / Plan History / Inbox APIs [LOCAL-A]"]
        API_Plan["POST /api/plans/generate [PROPOSED]"]
        API_Sim["POST /api/simulate [PROPOSED]"]
        AuthMod["backend/auth + LiveSessionStore [LOCAL-A]"]
        RepoMod["backend/db/repositories.ts [LOCAL-A]"]
        Contracts["backend/contracts/index.ts [MAIN + LOCAL-A]"]
        AISvc["ai_agent/planning-service.ts [BRANCH-B]"]
        WorkerExec["finance_engine/planning-executor.ts [BRANCH-B]"]
        Worker["finance_engine/planning.worker.mjs + engine.ts [BRANCH-B]"]
    end

    subgraph External["External Services"]
        SupaAuth["Supabase Auth (JWT) [LOCAL-A]"]
        SupaDB["Supabase Postgres + RLS + RPCs [MAIN + LOCAL-A]"]
        Anthropic["Anthropic Messages API (Optional) [BRANCH-B]"]
    end

    UI_Pub --> Worker
    UI_Core --> API_A
    UI_Core --> API_Plan
    UI_Sim --> API_A
    UI_Sim --> API_Sim

    API_A --> AuthMod
    API_A --> RepoMod
    API_A --> Contracts
    API_Plan --> AuthMod
    API_Plan --> AISvc
    API_Plan --> RepoMod
    API_Sim --> WorkerExec

    AuthMod --> SupaAuth
    RepoMod --> SupaDB
    AISvc --> WorkerExec
    WorkerExec --> Worker
    AISvc -. "optional fact-ID selection only" .-> Anthropic
```

---

## 2. Module-by-Module Breakdown

### 2.1 Frontend Architecture (`frontend/`)
- **Framework:** Next.js 15 App Router, React 19, TypeScript 5.7 (`strict: true`), Bricolage Grotesque font via `next/font/google` `[MAIN]`.
- **Styling:** CSS custom properties with light/dark mode (`prefers-color-scheme: dark`) in `frontend/app/globals.css` `[MAIN]`.
- **External Dir Support:** `experimental: { externalDir: true }` in `frontend/next.config.mjs` allows importing `../backend`, `../finance_engine`, `../datasets` `[MAIN]`.
- **Standalone Build:** `origin/feat/core-goal-planning` configures `output: "standalone"`, `outputFileTracingRoot`, and `outputFileTracingIncludes` to ship `planning.worker.mjs` and `engine.ts` alongside the server bundle `[BRANCH-B]`.
- **Current Screen:** `frontend/app/page.tsx` renders Asha's sample-data overview with hardcoded `0%` return/inflation `[MAIN]`.

### 2.2 Backend Architecture (`backend/` + `frontend/app/api/`) `[LOCAL-A]`
- **Runtime:** Explicitly `export const runtime = "nodejs";` on all API routes (required for Node `crypto` and future worker threads; Edge runtime unsupported).
- **Environment Reader (`backend/env.ts`):** Validates `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, optional `WAYPOINT_TENANT_ID` (defaults to `"waypoint"`). Fails closed with `ConfigError` → HTTP `503`.
- **Shared Contracts (`backend/contracts/index.ts`):**
  - Preserves exact `ZodObject` definitions for `Profile`, `Goal`, `PlanOption`, `Recommendation` so Member B's `.extend(...).strict()` calls remain 100% compatible.
  - Adds strict schemas for Auth (`AuthSignupInput`, `AuthLoginInput`, `AuthUser`), Profile (`ProfileUpsertInput`, `ProfileRecord`), Goals (`GoalCreateInput`, `GoalUpdateInput`, `GoalRecord`), Recommendations (`RecommendationCreateInput`, `RecommendationApproveInput`, `RecommendationRejectInput`, `RecommendationRecord`), `PlanVersionRecord`, and `ApiErrorBody`.
- **Error Handling (`backend/http.ts`):** Deterministic mapping (`AppError`, `ZodError` → 400, `ConfigError` → 503, `RangeError` → 400, unknown → generic 500 without leaking secrets or stack traces).
- **Repositories (`backend/db/repositories.ts`):** RLS-scoped CRUD with strict `snake_case ↔ camelCase` mapping and safe-integer checks on every `bigint` paise column.

### 2.3 Database Architecture (`database/`)
- **`001_init.sql` `[MAIN]`:** Core tables: `profiles`, `goals`, `plan_versions`, `recommendations` with composite foreign key `(goal_id, user_id) REFERENCES goals (id, user_id) ON DELETE CASCADE` and initial RLS policies.
- **`002_auth_security_and_approvals.sql` `[LOCAL-A]`:** Additive forward migration:
  - Extends `profiles` (`full_name`, `preferred_language`, `commitments_treatment`, `monthly_buffer_contribution`, `onboarding_completed`, timestamps, check constraints).
  - Extends `goals` (`category`, `status`, timestamps, priority/name checks, indexes).
  - Extends `recommendations` (`approved_option_index`, `decision_reason`, `decided_at`, `updated_at`, indexes).
  - Adds `plan_versions.source_recommendation_id` and indexes; enforces **append-only** RLS (SELECT + INSERT only; UPDATE/DELETE denied).
  - Adds `audit_logs` (append-only consent/decision log) and `user_sessions` (optional durable revocation ledger).
  - Replaces broad `for all` policies with explicit least-privilege `SELECT`/`INSERT`/`UPDATE`/`DELETE` policies.
  - Adds atomic `SECURITY INVOKER` RPC functions: `approve_recommendation(p_recommendation_id, p_option_index, p_reason)` and `reject_recommendation(p_recommendation_id, p_reason)`.

### 2.4 Authentication & User Isolation `[LOCAL-A]`
- **Supabase Auth:** Email/password signup and login via stateless anon client (`persistSession: false`, `autoRefreshToken: false`).
- **Token Transport:** `Authorization: Bearer <jwt>` (priority) or `HttpOnly; SameSite=Lax` (`Secure` in production) cookie `wp_access_token`.
- **Verification:** Every protected request calls `supabase.auth.getUser(accessToken)` to verify the JWT cryptographically against Supabase before decoding `session_id` / `exp`.
- **Per-Request RLS Client:** `createUserSupabaseClient(accessToken)` passes the caller's JWT as `Authorization` header so PostgreSQL enforces `auth.uid() = user_id` on every query and RPC.
- **Member B Verifier Compatibility:** `createSupabasePlanningVerifier()` exposes `{ authenticate(evidence), isSessionActive(session) }` backed by `LiveSessionStore` (synchronous check, fails closed on unknown/expired/revoked/mismatched sessions).
- **Scaling Caveat:** `LiveSessionStore` is process-local (in-memory `Map`). Multi-instance deployments require a shared store (`DEC-OPEN-02`).

### 2.5 Financial Calculation Engine (`finance_engine/`) `[BRANCH-B]`
- **Exact Arithmetic:** Uses `BigInt` rational math and exact integer Newton ceiling root (`ceilRoot`) — zero floating-point drift on balances or contributions.
- **Conventions:** Nominal annual return ÷ 12 (monthly compounding, end-of-month payments); effective annual inflation applied to today's target over `months` (1–1,200); required contributions rounded **up** to whole paise.
- **Exports:** `monthlyNeeded`, `planGoals`, `portfolioAffordability`, `monthlySurplus`, `allocateGoals`, `reversePlanGoal`, `generateTwoPlans`.
- **Supported Bounds:** Money `0..Number.MAX_SAFE_INTEGER` paise; return `[-1, 1]`; inflation `(-1, 1]`; months `1..1200`.
- **Worker Execution:** `planning-executor.ts` spawns short-lived Node worker threads (`planning.worker.mjs`, `--experimental-strip-types`) with default `maxConcurrency = 2` and `timeoutMs = 30_000`. Errors surface as `PlanningExecutionError` (`CAPACITY_EXCEEDED`, `TIMEOUT`, `WORKER_START_FAILED`, `WORKER_ERROR`, `WORKER_EXIT`, `INVALID_RESPONSE`).

### 2.6 AI Planning Service (`ai_agent/`) `[BRANCH-B]`
- **Architecture:** `createAIPlanningService({ identityBoundary, provider?, timeoutMs? })` strictly runs server-side.
- **Identity Boundary:** Configured once at server startup via `createPlanningIdentityBoundary(verifier)`. Opaque process-local capabilities (`PlanningIdentity`, `TrustedPlanningReference`, `PlanningResultReceipt`) cannot be forged, serialized, or copied; contexts expire at `min(session.expiresAt, now + 60s)`.
- **Hallucination Prevention:** Sends **only** `riskComfort`, `identicalAllocations`, and anonymized engine-backed fact catalog (no goal names, UUIDs, or raw profile fields). Model returns **fact ID selections only** — free-form prose and new numbers are rejected.
- **Fallback:** Missing `ANTHROPIC_API_KEY`/`ANTHROPIC_MODEL`, timeouts, malformed JSON, redirects, bodies >65,536 bytes (`ANTHROPIC_MAX_RESPONSE_BYTES`), or wrong-scope fact IDs all trigger deterministic fallback.
- **Validation:** `validateAIPlanningResult` re-checks financial consistency against the canonical SHA-256 snapshot reference; `validatePlanningResultReceipt` verifies object-identity provenance.
- **Side Effects:** Zero DB writes, zero approvals, zero executions — always outputs `status: "pending"`, `approvalRequired: true`.

### 2.7 Datasets (`datasets/`)
- `datasets/asha.ts` `[MAIN]` — Fictional sample user Asha (₹12,000 surplus, Laptop ₹1L/18m, Goa trip ₹30k/10m).
- `datasets/aarav.ts` `[PROPOSED]` — PMx 2027 required sample user Aarav (23, Indore).
- Gold, FX, crypto, and macro shock preset datasets `[PROPOSED]` (Member D).

### 2.8 Deployment & Testing
- **Local Scripts (`package.json`):** `npm run dev`, `npm run build` (+ `postbuild` running `scripts/package-planning-worker.mjs` on `[BRANCH-B]`), `npm test` (`node --experimental-strip-types --test tests/*.test.ts`), `npm run test:worker-package` `[BRANCH-B]`.
- **Tests Present:**
  - `tests/engine.test.ts` `[MAIN; expanded on BRANCH-B]`
  - `tests/goal-allocation.test.ts`, `monthly-surplus.test.ts`, `reverse-planning.test.ts`, `two-plans.test.ts`, `planning-worker.test.ts`, `ai-planning.test.ts` `[BRANCH-B]`
  - `tests/backend-auth-contracts.test.ts` `[LOCAL-A]`
- **Unverified in This Session:** Node.js is not installed on the current machine; runtime execution of `npm test` and `npm run build` must be completed on a Node 22.6+ host.

---

## 3. Core Architecture & Flow Diagrams

### Diagram 2: Frontend ↔ Backend Communication

```mermaid
sequenceDiagram
    actor User
    participant Browser as Next.js Client
    participant API as Next.js Route Handler (/api/*)
    participant Auth as backend/auth/auth-service.ts
    participant DB as Supabase Postgres (RLS)

    User->>Browser: Submit form (₹ converted to whole paise)
    Browser->>API: HTTP JSON + HttpOnly Cookie / Bearer JWT
    API->>Auth: authenticateRequest(request)
    Auth->>Auth: Extract token (Header > Cookie)
    Auth-->>API: AuthenticatedRequestContext (user, session, user-scoped client)
    API->>DB: Zod-validated query via user JWT
    DB->>DB: Enforce RLS policy (auth.uid() = user_id)
    DB-->>API: Rows / RPC JSON
    API-->>Browser: 200/201 JSON (Cache-Control: no-store)
    Browser-->>User: Render paise formatted as ₹
```

### Diagram 3: Authentication & User Data Isolation Flow

```mermaid
flowchart LR
    Req["Incoming Request"] --> Ext["extractBearerToken()<br/>Header > wp_access_token cookie"]
    Ext -->|Missing| E401["401 UNAUTHORIZED"]
    Ext -->|Token present| Verify["supabase.auth.getUser(token)"]
    Verify -->|Invalid/Expired| E401
    Verify -->|Verified User| Meta["Read session_id & exp from verified JWT"]
    Meta --> Store{"LiveSessionStore<br/>revoked or expired?"}
    Store -->|Revoked| E401R["401 SESSION_REVOKED"]
    Store -->|Active| Scoped["createUserSupabaseClient(token)<br/>RLS auth.uid() = user_id"]
    Scoped --> Handler["Route Handler + Repository"]
```

### Diagram 4: Goal Creation → AI Financial Planning `[PROPOSED BRIDGE]`

```mermaid
sequenceDiagram
    actor User
    participant UI as Frontend (Member C)
    participant API_G as POST /api/goals [LOCAL-A]
    participant API_P as POST /api/plans/generate [PROPOSED]
    participant Verifier as createSupabasePlanningVerifier [LOCAL-A]
    participant AI as createAIPlanningService [BRANCH-B]
    participant Worker as planning.worker.mjs [BRANCH-B]
    participant LLM as Anthropic API (optional)
    participant DB as Supabase (goals / recommendations)

    User->>UI: Create Goal + click "Generate Plan"
    UI->>API_G: POST GoalCreateInput (paise)
    API_G->>DB: Insert goal (RLS)
    DB-->>UI: 201 GoalRecord (UUID)

    UI->>API_P: Request plan (asOfDate, assumptions, commitmentsTreatment)
    API_P->>Verifier: identityBoundary.authenticate(request)
    Verifier-->>API_P: Opaque PlanningIdentity
    API_P->>DB: Load caller's profile & goals (RLS)
    API_P->>AI: service.planWithReceipt(input, identity)
    AI->>Worker: generateTwoPlansAsync() (BigInt exact)
    Worker-->>AI: Plan A (priority_first) + Plan B (balanced_proportional)
    AI->>LLM: Anonymized fact catalog (no PII/names)
    LLM-->>AI: Selected fact IDs (or fallback on error/timeout)
    AI->>AI: validateAIPlanningResult + issueResultReceipt
    AI-->>API_P: AIPlanningResult (pending, approvalRequired: true)
    API_P->>DB: Persist pending recommendation (mapping per DEC-OPEN-01)
    DB-->>UI: Display Two-Plan comparison & pending card
```

### Diagram 5: AI Recommendation & Explicit Approval Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending: AI / Event Engine creates recommendation
    Pending --> Approved: User clicks Approve (optionIndex 0 or 1)
    Pending --> Rejected: User clicks Reject (optional reason)

    state Approved {
        [*] --> LockRow: FOR UPDATE lock on recommendation & goal
        LockRow --> NextVer: Compute max(version) + 1
        NextVer --> AppendPlan: INSERT plan_versions (immutable)
        AppendPlan --> AuditA: INSERT audit_logs (recommendation.approved)
    }

    state Rejected {
        [*] --> LockRowR: FOR UPDATE lock on recommendation
        LockRowR --> NoPlanChange: plan_versions untouched
        NoPlanChange --> AuditR: INSERT audit_logs (recommendation.rejected)
    }

    Approved --> [*]: Immutable (409 on retry)
    Rejected --> [*]: Immutable (409 on retry)
```

### Diagram 6: What-If Simulation Lifecycle `[PROPOSED]`

```mermaid
flowchart LR
    Base["Active Profile + Goals + Plan"] --> Preset["Shock Preset / Slider Delta<br/>(dip, rally, inflation, repo cut, income)"]
    Preset --> Label["Banner: HYPOTHETICAL SCENARIO<br/>Not a forecast or advice"]
    Preset --> Exec["Stateless finance_engine Worker<br/>(Zero DB writes)"]
    Exec --> Diff["Baseline vs Simulated Delta<br/>(Δ target, Δ monthly, Δ shortfall, status)"]
    Diff --> Keep["Discard (default)"]
    Diff --> Ask["Optional: Create Pending Recommendation<br/>(requires Decision Inbox approval)"]
```

### Diagram 7: Team Module Integration Map

```mermaid
flowchart LR
    subgraph A["Member A (Backend/Auth/DB)"]
        A1["backend/contracts/index.ts"]
        A2["backend/auth + LiveSessionStore"]
        A3["backend/db + 002_*.sql RPCs"]
        A4["/api/auth, /profile, /goals, /recommendations"]
    end

    subgraph B["Member B (Engine/AI)"]
        B1["finance_engine/engine.ts"]
        B2["planning-executor.ts + worker"]
        B3["ai_agent/planning-service.ts"]
    end

    subgraph C["Member C (UI/Onboarding/Dashboard)"]
        C1["Onboarding & Auth Forms"]
        C2["Dashboard & Goal Tracker"]
        C3["Plan History & Two-Plan View"]
    end

    subgraph D["Member D (Sim/Inbox/Data)"]
        D1["datasets/ (asha, aarav, shocks)"]
        D2["What-If Simulator UI"]
        D3["Decision Inbox & Approve/Reject UI"]
    end

    A1 --> B3
    A2 -. "verifier adapter" .-> B3
    A4 --> C1
    A4 --> C2
    A4 --> C3
    A4 --> D3
    B1 --> D2
    D1 --> D2
    B3 -. "DEC-OPEN-01 mapping" .-> A3
```

### Diagram 8: Complete End-to-End User Journey

```mermaid
flowchart TD
    Start["Visit WAYPOINT"] --> Choice{"Explore or Save?"}
    Choice -->|No login required| Demo["Demo / Sandbox Mode (Asha / Aarav) [PROPOSED]"]
    Choice -->|Create Account| Auth["Signup / Login (/api/auth/*) [LOCAL-A]"]
    Auth --> Onb["Onboarding Profile Form<br/>Income, Expenses, Commitments, Buffer, Risk"]
    Onb --> Goals["Create 1+ Concrete Life Goals<br/>(Target ₹, Saved ₹, Date, Priority)"]
    Goals --> Plan["AI Two-Plan Generation<br/>Priority-First vs Balanced + Explanations"]
    Plan --> Inbox["Decision Inbox<br/>Review Risks, Assumptions & Approve/Reject"]
    Inbox -->|Approve| Hist["Immutable Plan Version Logged<br/>Active Dashboard Updated"]
    Inbox -->|Reject| Keep["Keep Previous Plan<br/>Audit Logged"]
    Hist --> Sim["What-If Simulator & Shocks<br/>(Dip, Rally, Inflation, Rate Cut, Income)"]
    Sim --> Loop["Re-plan -> Decision Inbox -> Approve"]
    Hist --> Next["Phase 2+: Reverse Planning, Gold/FX,<br/>Opportunity Scout, Mission Mode, Goal Circles"]
```

---

## 4. Security, Privacy & Reliability Checklist

| Control | Status | Details |
|---|---|---|
| Whole-paise integer validation | Enforced `[MAIN + BRANCH-B + LOCAL-A]` | Zod `.int().nonnegative().safe()` + BigInt engine + Postgres `bigint` checks |
| Zero secrets in `NEXT_PUBLIC_*` | Enforced `[MAIN + BRANCH-B + LOCAL-A]` | Only Supabase URL & Anon Key are public; Anthropic key stays server-only |
| Row Level Security (RLS) | Enforced `[MAIN + LOCAL-A]` | Explicit per-action policies on all 6 tables |
| Append-only plan history & audit | Enforced `[LOCAL-A]` | No UPDATE/DELETE policies on `plan_versions` or `audit_logs` |
| Fail-closed auth & session revocation | Enforced `[BRANCH-B + LOCAL-A]` | Unknown/expired/revoked sessions return `401` / `false` |
| No PII sent to LLM | Enforced `[BRANCH-B]` | Goal names, IDs, and raw profile fields stripped before Anthropic call |
| Bounded LLM response parsing | Enforced `[BRANCH-B]` | Refuses redirects, 65 KB default byte cap, AbortController timeout |
| Safe HTTP error envelopes | Enforced `[LOCAL-A]` | Never returns stack traces, SQL internals, or secrets |
| Multi-instance session revocation | **Open** (`DEC-OPEN-02`) | `LiveSessionStore` is process-local; swap for shared store before scaling out |
| Runtime dependency checks | **Open** (`DEBT-001`) | Run `npm test`, `npm run build`, and `npm run test:worker-package` on Node 22.6+ |
