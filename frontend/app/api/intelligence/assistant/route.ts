import { createAnthropicPlanningProvider } from "../../../../../ai_agent/planning-provider.ts";
import { defaultNotes, notes, type AssistantTopic } from "../../../../../modules/intelligence/assistant-notes.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// A local guard limits accidental repeated calls. Production deployments
// should also enforce distributed rate limits and spending limits.
let windowStart = 0, calls = 0, active = 0;
export async function POST(request: Request) {
  const url = new URL(request.url);
  if (request.headers.get("origin") !== url.origin || request.headers.get("content-type") !== "application/json") {
    return Response.json({ error: "Same-origin JSON requests are required." }, { status: 403 });
  }
  // Only a topic and a user-selected explanation preference are accepted.
  // Goal values, free text and profile data never go to the provider.
  const topic = url.searchParams.get("topic") as AssistantTopic;
  const comfort = url.searchParams.get("comfort");
  if (!Object.hasOwn(notes, topic) || !["low", "medium", "high"].includes(comfort ?? "") ||
      [...url.searchParams.keys()].some(k => k !== "topic" && k !== "comfort")) {
    return Response.json({ error: "Invalid explanation options." }, { status: 400 });
  }
  const fallback = () => Response.json({ source: "fallback", tips: defaultNotes(topic) });
  if (topic === "help") return fallback();
  let provider;
  try { provider = createAnthropicPlanningProvider(); } catch { return fallback(); }
  if (!provider) return fallback();
  const now = Date.now();
  if (now - windowStart >= 60_000) { windowStart = now; calls = 0; }
  if (calls >= 20 || active >= 2) return fallback();
  calls++; active++;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => { controller.abort(); reject(new Error("Timeout")); }, 8000);
    });
    const raw = await Promise.race([provider.reason({
      riskComfort: comfort as "low" | "medium" | "high",
      identicalAllocations: false, facts: notes[topic],
    }, controller.signal), timeout]);
    if (!raw || typeof raw !== "object") return fallback();
    const value = raw as Record<string, unknown>;
    const fields = [["planAHighlights", "plan_a"], ["planBHighlights", "plan_b"], ["comparisonHighlights", "comparison"]] as const;
    if (Object.keys(value).length !== 5 || value.preferredPlan !== null || value.reasonId !== null) return fallback();
    const chosen = new Set<string>();
    for (const [field, scope] of fields) {
      const ids = value[field];
      if (!Array.isArray(ids) || ids.length < 1 || ids.length > 3 || new Set(ids).size !== ids.length) return fallback();
      for (const id of ids) {
        if (typeof id !== "string" || !notes[topic].some(f => f.id === id && f.scope === scope)) return fallback();
        chosen.add(id);
      }
    }
    return Response.json({ source: "ai", tips: notes[topic].filter(f => chosen.has(f.id)).map(f => f.text) });
  } catch { return fallback(); }
  finally { if (timer) clearTimeout(timer); active--; }
}
