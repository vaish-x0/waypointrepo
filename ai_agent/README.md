# AI planning service

Server-only entry point `createAIPlanningService({ identityBoundary }).plan(input, identity)` in `planning-service.ts`.
The service validates input with the existing Profile and Goal contracts plus
safe-integer checks, calculates cash flow and both plans using the finance engine
and bounded Node worker, then validates the structured result and its financial consistency using
`AIPlanningResultSchema`. Invalid financial inputs and worker errors propagate.

## Input and conventions

Provide `profile`, `goals` (contract Goal plus a UUID `id`), `asOfDate`,
`assumptions` (`annualReturn`, `annualInflation`),
`commitmentsTreatment` and `monthlyBufferContribution`. All amounts are whole
paise. Rates are supplied by the caller and follow the engine's nominal annual
return and effective annual inflation conventions. Goal targets use the engine's
today-value inflation convention. Horizons count completed calendar months
from the supplied date, clamping month-end anniversaries to the destination
month's last day. Horizons outside 1–1,200 months are rejected. The service
accepts 1–50 goals per request.

Commitments must explicitly be included in expenses or separate from them.
The monthly buffer contribution is an explicit additional earmark. Profile
savings and buffer are not automatically assigned to goals or deducted from
cash flow. Supply each goal's saved amount explicitly.

## Trusted identity and result provenance

Configure `createPlanningIdentityBoundary(verifier)` exactly once at trusted
server startup. The verifier must implement `authenticate(evidence)` using
verified middleware and return a server-verified tenant ID, user ID, session ID
and expiry in Unix milliseconds, or null. Its `isSessionActive(session)`
must synchronously check authoritative current session state and return true
only while that exact session is active. Errors, unknown state, expired
sessions and asynchronous/non-boolean check results fail closed. Never copy
identity, expiry or revocation state from a financial request or LLM output.

Pass the pinned boundary to `createAIPlanningService({ identityBoundary })`.
Authenticate each request with `await identityBoundary.authenticate(evidence)`
and pass the opaque identity to `service.plan(input, identity)`,
`calculateTrustedPlanning(input, identity)` or its synchronous counterpart.
Contexts expire at the earlier of session expiry and 60 seconds after issue.
References require the exact request identity. Live session checks run again
on trusted calculation and validation paths.

For issued recommendations use `service.planWithReceipt(input, identity)`.
It returns the result, reference and an opaque receipt. Call
`validatePlanningResultReceipt(result, receipt, reference, identity)` to
verify provenance. The receipt binds the exact reference, request identity
and result object and contents. Copies of the result also fail provenance validation. Ordinary `validateAIPlanningResult(result, input, reference,
identity)` validates financial content without asserting result provenance.

References, identities and receipts are process-local capabilities. Copies
and serialized values fail closed. Reauthenticate and recalculate after a
process restart or context expiry. Keep these capabilities server-side.

This module does not authenticate credentials, provide a session store, or
authorize goal ownership. Future middleware must authenticate each request,
authorize its records and provide an authoritative synchronous live-session
check. If the deployment cannot establish current session validity
synchronously, this interface must remain unavailable until adapted to a
trusted asynchronous check.

## Provider and privacy

Set `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` in the server environment to
enable the OpenRouter chat completions adapter. Without both, the service uses
deterministic fallback. Never use a `NEXT_PUBLIC_` variable for the key.
The Next.js configuration also reads these names from the repository-root
`.env.local` for local development. Existing process environment values take
precedence. Configure deployment secrets in the server environment.

The adapter refuses redirects and limits streamed response bodies to 65,536
bytes by default. Set `OPENROUTER_MAX_RESPONSE_BYTES` to an integer from 1,024
to 1,048,576 to change this limit. Oversized bodies are cancelled before JSON
parsing. The timeout aborts network reads; synchronous JSON parsing cannot be
preempted, so the byte limit also bounds parsing work.

The provider receives risk comfort and a catalog of anonymized, engine-backed
facts, including modeled amounts. It selects fact IDs and may suggest a plan
for review with a matching comparison fact. Goal names, IDs and other raw profile
fields are not sent. Review data-sharing and retention requirements before
enabling the provider in a deployment.

`AIPlanningResultSchema` checks structure only. Use `validateAIPlanningResult`
with the original input, authenticated identity and a reference from
`calculateTrustedPlanning(input, identity)` or its synchronous counterpart.
The calculation path binds plans to a canonical snapshot of the profile, goals,
horizons, cash flow, commitments treatment, assumptions and authenticated principal. Its SHA-256 identity
is deterministic. References and their contents are frozen and recognized only
in the process that issued them. A copied, serialized or AI-supplied reference
is rejected. Recalculate through the trusted path after a process restart.

Free-form model prose and new figures are never accepted. Unknown or
wrong-scope fact IDs, unsupported preferences, malformed responses, provider
errors and timeouts trigger deterministic fallback. Explanations and goal
trade-offs are rendered from the engine's results. Identical plans have one
review option. Recommendations are always pending and require explicit
approval. The service has no approval, persistence or execution side effects.

## Integration limits

Import this service only on the server. Worker deployment requires the existing
`finance_engine/planning.worker.mjs` and `engine.ts` files and a compatible
Node runtime. Provider calls are optional. No live provider credentials are
included. API routing, authentication, approval persistence and deployment
configuration remain integration work.
