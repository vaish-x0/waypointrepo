"use client";

import { useEffect, useRef, useState } from "react";
import { assistantTopic, defaultNotes, notes } from "../../../modules/intelligence/assistant-notes.ts";
import styles from "./hub.module.css";

export function AssistantExplanation({ question }: { question: string }) {
  const topic = assistantTopic(question);
  const [comfort, setComfort] = useState<"low" | "medium" | "high">("medium");
  const [tips, setTips] = useState<string[]>([]);
  const [source, setSource] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => { pending.current?.abort(); }, []);
  async function explain() {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    try {
      const query = new URLSearchParams({ topic, comfort });
      const response = await fetch(`/api/intelligence/assistant?${query}`, {
        method: "POST", headers: { "content-type": "application/json" },
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
      });
      if (!response.ok) throw new Error("Explanation unavailable");
      const data: unknown = await response.json();
      if (!data || typeof data !== "object" || !("tips" in data) || !Array.isArray(data.tips) ||
        !("source" in data) || !["ai", "fallback"].includes(String(data.source)) ||
        !data.tips.every(t => typeof t === "string" && notes[topic].some(f => f.text === t))) {
        throw new Error("Invalid explanation");
      }
      if (!controller.signal.aborted) { setTips(data.tips); setSource(String(data.source)); }
    } catch {
      if (!controller.signal.aborted) { setTips(defaultNotes(topic)); setSource("fallback"); }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  if (topic === "help") return null;
  return <div className={styles.note}>
    <p>Optional AI can select educational notes. Only the topic and your chosen comfort level are sent. Financial amounts and your question stay local.</p>
    <label>Explanation comfort level{" "}
      <select value={comfort} onChange={e => setComfort(e.target.value as typeof comfort)}>
        <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
      </select>
    </label>{" "}
    <button type="button" className={styles.primary} disabled={busy} onClick={explain}>
      {busy ? "Preparing notes…" : "Get optional explanation"}
    </button>
    {tips.length > 0 && <div aria-live="polite">
      <p>{source === "ai" ? "AI-selected grounded notes" : "Deterministic fallback notes"}</p>
      <ul>{tips.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
    </div>}
  </div>;
}
