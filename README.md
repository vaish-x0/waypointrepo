# Waypoint (working name)
Needs Node 22.6 or newer.

    npm install
    npm test
    npm run dev      # http://localhost:3000

The overview runs on sample data, so no keys are needed yet. For the database, create a Supabase
project and run `database/001_init.sql` in its SQL editor. Configure public Supabase
variables in `frontend/.env.local` as needed. Keep AI provider credentials in the
server environment and never use a `NEXT_PUBLIC_` variable for a secret.

## Member B planning APIs

Import the synchronous functions and types from `finance_engine/engine.ts`.
Money is whole, safe-integer paise. A `GoalInput` has `id`, `name`, `target`,
`saved`, `months` (1–1,200), and positive integer `priority`. Lower priorities
come first and equal priorities are ordered by ID. `Assumptions` contains
`annualReturn` and `annualInflation` as decimal rates. Supply assumptions
explicitly. Return is nominal annual divided by 12 with monthly compounding.
Inflation is effective annual, applied to today's target over the month horizon.
Supported return is −1 to 1 inclusive and inflation is greater than −1 through 1.
The engine interprets the shortest decimal representation of each JS rate exactly
and rounds required end-of-month contributions up to whole paise.

| Function | Result |
|---|---|
| `monthlyNeeded(goal, assumptions)` | Minimum monthly contribution in paise. |
| `planGoals(goals, surplus, assumptions)` | Priority-ordered rows with monthly requirements and individual affordability status. |
| `portfolioAffordability(goals, surplus, assumptions)` | Combined requirement, shortfall and status. |
| `monthlySurplus({ income, expenses, commitments, commitmentsTreatment })` | Signed cash flow before any buffer contribution. |
| `allocateGoals(goals, surplus, assumptions, "priority_first")` | Input-ordered goal allocations and portfolio totals. |
| `reversePlanGoal(goal, surplus, assumptions)` | Required and affordable monthly amounts, gap and modeled status. |
| `generateTwoPlans(goals, surplus, assumptions)` | Priority-first and proportional allocations, totals and per-goal comparison. Plans may match. |

`commitmentsTreatment` must be `included_in_expenses` or
`separate_from_expenses`. Allocation and reverse planning accept signed surplus
and use no funds from a deficit. `planGoals` and `portfolioAffordability`
require nonnegative surplus. The 70% comfort threshold is a planning heuristic.
Savings and buffer semantics are explicit inputs and are never inferred from a profile.

For example, using illustrative inputs:

```ts
import { monthlySurplus, generateTwoPlans } from "./finance_engine/engine.ts";

const surplus = monthlySurplus({
  income: 5000000, expenses: 3000000, commitments: 500000,
  commitmentsTreatment: "separate_from_expenses",
});
const goals = [
  { id: "laptop", name: "Laptop", target: 10000000, saved: 1000000,
    months: 18, priority: 1 },
];
const plans = generateTwoPlans(goals, surplus, {
  annualReturn: 0, annualInflation: 0,
});
// Read plans.planA.goals, plans.planB.goals, totals and comparison.
```

## Worker execution and deployment

For request handling, import the asynchronous equivalents from
`finance_engine/planning-executor.ts`. They return promises, for example
`await generateTwoPlansAsync(goals, surplus, assumptions)`. The shared
executor allows two concurrent workers per module instance and a 30-second
timeout. `createPlanningExecutor` allows trusted server configuration of
`maxConcurrency`, `timeoutMs` and an absolute `workerPath`. Use a shared
instance per process. The async `planGoals` wrapper returns input order;
the synchronous function returns priority order.

Invalid financial inputs throw `RangeError`. Worker failures reject with
`PlanningExecutionError` and a code such as `CAPACITY_EXCEEDED`, `TIMEOUT`,
`WORKER_START_FAILED`, `WORKER_ERROR`, `WORKER_EXIT` or `INVALID_RESPONSE`.
Worker calculation errors propagate. Surface capacity and timeout failures to
callers without inventing a calculation.

`npm run build` creates a Node standalone artifact in
`frontend/.next/standalone`. Its postbuild step places
`finance_engine/planning.worker.mjs` and `engine.ts` together at the artifact
root and copies static assets. Next tracing also includes those files for
server routes. Run `npm run test:worker-package` after building to exercise
the packaged worker. Start the standalone server with
`node frontend/.next/standalone/frontend/server.js`. Deploy the entire
standalone directory and use Node 22.6 or newer with worker threads and
`--experimental-strip-types` support. Keep the worker and engine adjacent.
The executor discovers them from the repository or frontend working directory;
other layouts can supply a trusted absolute worker path. Edge runtimes cannot
run this executor.

## AI planning service and security

Use `createAIPlanningService` from `ai_agent/planning-service.ts` on the server
only. Configure `createPlanningIdentityBoundary` once at trusted startup with
the authentication verifier supplied by Member A. Authenticate each request,
authorize ownership of every goal, then call
`await service.plan(input, identity)`. The input schema
`AIPlanningInputSchema` requires the profile, UUID goals with target dates,
as-of date, assumptions, commitments treatment and explicit monthly buffer
contribution. See `ai_agent/README.md` for conventions and result validation.

The verifier must validate authentication evidence and check current session
validity synchronously against authoritative state. Missing, expired, revoked
or unverifiable identities fail closed. Identity, references and receipts are
opaque process-local capabilities. Never accept them from clients or the model.
Use `planWithReceipt` and `validatePlanningResultReceipt` in the originating
request when provenance is needed. Later approval requires a separately
authorized persisted record and explicit consent, which are integration work.
The service returns pending recommendations and performs no financial actions.

Set `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` in the server environment to
enable optional model reasoning. Missing configuration or provider failure
uses deterministic fallback. The model selects grounded facts and cannot
calculate financial values. Review external data-sharing requirements before
enabling it. Never expose the key in client code or logs.

Member D's mapping from portfolio results to shared per-goal `PlanOption` and
`Recommendation` contracts remains an integration decision. Agree on that
mapping and ownership/approval handling with Members A and D before wiring
the decision inbox.

## Rules for everyone (paste into your AI assistant first)
- Money is whole paise everywhere. Convert only when displaying.
- All calculations live in `finance_engine`. AI never does arithmetic.
- Shared shapes live in `backend/contracts`. Tell the team before changing them.
- Never change a plan without the user's approval.
- Work on `feat/<name>-<thing>` branches and merge by pull request.

## Next
A: login, profile and goal APIs. B: planning and AI service. C: onboarding and dashboard.
D: what-if simulator and decision inbox.

## Folders
| Folder | What goes in it | Owner |
|---|---|---|
| frontend | Screens, and thin API routes in `app/api` | C (D for simulator and inbox) |
| backend | Login, database access, shared contracts | A |
| ai_agent | Claude prompts and planning service | B |
| finance_engine | All calculations | B |
| database | SQL schema | A |
| datasets | Sample users, gold and rate files | D |
| docs, tests | Notes and tests | Everyone |
