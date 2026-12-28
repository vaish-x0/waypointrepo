import { formatPaise, parseRupees } from "../../../modules/intelligence/money.ts";
import styles from "./hub.module.css";

const paths: Record<string, string> = {
  assistant: "M4 5h16v11H9l-4 4v-4H4z M8 9h8 M8 12h5",
  regret: "M5 8a8 8 0 1 1-1 7 M5 3v5h5 M12 8v5l3 2",
  event: "M4 7h16v13H4z M8 4v5 M16 4v5 M4 11h16 M9 15h2 M14 15h2",
  news: "M5 5h14v14H5z M8 8h8 M8 12h3v4H8z M14 12h3 M14 15h3",
  confidence: "M12 3 20 6v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M8.5 12l2.5 2.5 4.5-5",
  life: "M4 8h16v12H4z M9 8V5h6v3 M4 12c5 3 11 3 16 0 M11 13h2",
  time: "M12 3a9 9 0 1 0 9 9 M12 7v5l4 3 M16 3h5v5 M21 3l-5 5",
  warning: "M12 3 22 20H2z M12 9v5 M12 17h.01",
  conflict: "M4 7h12l-3-3 M16 7l-3 3 M20 17H8l3-3 M8 17l3 3",
  negotiator: "M4 7h16 M4 12h16 M4 17h16 M8 5v4 M15 10v4 M10 15v4",
  butterfly: "M12 12C9 4 3 3 3 8c0 3 3 5 7 5-5 0-6 5-3 7 3 1 5-3 5-8z M12 12c3-8 9-9 9-4 0 3-3 5-7 5 5 0 6 5 3 7-3 1-5-3-5-8z",
  shock: "M2 13h5l3-8 4 15 3-8h5",
  opportunity: "M4 6h10l6 6-8 8-8-8z M8 9h.01 M12 15l4-4",
};
export function ToolIcon({ name }: { name: string }) {
  return <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name] ?? paths.assistant} />
  </svg>;
}

export type Snapshot = { surplus: number; required: number; coverage: number; goalCount: number };

// A static, vector-drawn glass lens. The edges and inner reflections remain crisp
// at every screen density and need no image downloads or animation library.
function GlassLens() {
  return <svg className={styles.glassLens} viewBox="0 0 640 340" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <linearGradient id="lens-body" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#fff" stopOpacity=".92" /><stop offset=".19" stopColor="#f9f7ff" stopOpacity=".65" />
        <stop offset=".37" stopColor="#b9acd6" stopOpacity=".42" /><stop offset=".51" stopColor="#fff" stopOpacity=".18" />
        <stop offset=".68" stopColor="#a48bc9" stopOpacity=".56" /><stop offset=".79" stopColor="#f9e9df" stopOpacity=".8" />
        <stop offset="1" stopColor="#8971b4" stopOpacity=".6" />
      </linearGradient>
      <linearGradient id="lens-edge" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#fff" /><stop offset=".34" stopColor="#fff" stopOpacity=".25" />
        <stop offset=".61" stopColor="#fce5d5" /><stop offset="1" stopColor="#fff" stopOpacity=".55" />
      </linearGradient>
    </defs>
    <path d="M34 240C18 211 104 126 206 68 321 2 460 11 552 49 624 79 643 123 612 170 565 242 451 276 346 299 223 327 71 311 34 240Z"
      fill="url(#lens-body)" stroke="url(#lens-edge)" strokeWidth="3" />
    <path d="M42 230C44 202 116 133 213 78 324 15 454 23 546 58 607 83 629 120 610 155" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="3" />
    <path d="M39 248C84 306 224 315 348 289 459 265 559 234 605 174" fill="none" stroke="#7954b2" strokeOpacity=".38" strokeWidth="5" />
    <path d="M55 238C101 289 231 298 348 278 458 258 559 216 595 169" fill="none" stroke="#fff" strokeOpacity=".76" strokeWidth="2" />
    <path d="M104 174C161 117 241 68 327 46 397 28 466 36 513 53" fill="none" stroke="#fff" strokeOpacity=".62" strokeWidth="8" strokeLinecap="round" />
  </svg>;
}
export function PortfolioHero({ snapshot }: { snapshot: Snapshot | null }) {
  const coverage = snapshot?.coverage ?? 0;
  return <header className={styles.hero}>
    <GlassLens />
    <div className={styles.heroCopy}>
      <p className={styles.eyebrow}><span className={styles.spark} aria-hidden="true">✦</span> Financial intelligence</p>
      <h1>Intelligence hub</h1>
      <p className={styles.heroLead}>Explore decisions, compare possibilities and understand your goals with transparent, calculation-backed tools.</p>
      <div className={styles.heroTags}><span>13 planning tools</span><span>Sample workspace</span><span>No login needed</span></div>
    </div>
    <div className={styles.snapshot} aria-label="Applied portfolio snapshot">
      <div className={styles.snapshotTop}><span>Portfolio snapshot</span><span className={styles.liveDot}>Applied</span></div>
      {snapshot ? <>
        <div className={styles.snapshotBody}>
          <div className={styles.ring}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="40" fill="none" stroke="#e8e0f5" strokeWidth="9" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#6843ad" strokeWidth="9"
                strokeLinecap="round" strokeDasharray={`${coverage * 2.51327} 251.327`} transform="rotate(-90 50 50)" />
            </svg>
            <strong>{coverage}%</strong>
          </div>
          <div><strong className={styles.snapshotValue}>{formatPaise(snapshot.surplus)}</strong>
            <span className={styles.snapshotLabel}>Monthly surplus after buffer</span></div>
        </div>
        <div className={styles.snapshotFoot}><span>{snapshot.goalCount} goal{snapshot.goalCount === 1 ? "" : "s"}</span>
          <span>{formatPaise(snapshot.required)} required</span></div>
        <p className={styles.ringCaption}>Ring shows the share of monthly requirements covered.</p>
      </> : <p>Snapshot unavailable. Check the scenario inputs.</p>}
    </div>
  </header>;
}

export function BalanceChart({ rows, selected }: { rows: { label: string; detail: string }[]; selected: number }) {
  const values = rows.map(row => {
    try { return parseRupees(row.detail.replace(/^At least /, "").replace(/[₹,]/g, "")); }
    catch { return 0; }
  });
  const max = Math.max(1, ...values), width = 560, height = 150, base = 164;
  const points = values.map((value, i) => [12 + i * (width - 24) / Math.max(1, values.length - 1), base - value / max * height]);
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
  const last = points[points.length - 1], marker = points[Math.min(selected, points.length - 1)];
  if (!last || !marker) return null;
  return <figure className={styles.chart}>
    <figcaption>Nominal balance projection <span>Month 0–{values.length - 1}</span></figcaption>
    <svg viewBox="0 0 560 180" role="img" aria-label={`Projected balance from ${formatPaise(values[0])} to ${formatPaise(values[values.length - 1])}. Exact values are in the monthly table.`}>
      <defs><linearGradient id="wp-balance-fill" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#8c6ec4" stopOpacity=".35" /><stop offset="1" stopColor="#8c6ec4" stopOpacity=".03" />
      </linearGradient></defs>
      {[14, 64, 114, 164].map(y => <line key={y} x1="12" x2="548" y1={y} y2={y} stroke="#ded7e9" strokeDasharray="4 5" />)}
      <path d={`${line} L${last[0]} ${base} L12 ${base} Z`} fill="url(#wp-balance-fill)" />
      <path d={line} fill="none" stroke="#6843ad" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <line x1={marker[0]} x2={marker[0]} y1="12" y2={base} stroke="#986fbc" strokeDasharray="3 4" />
      <circle cx={marker[0]} cy={marker[1]} r="5" fill="#6843ad" stroke="white" strokeWidth="2" />
    </svg>
    <div className={styles.chartAxis}><span>Start</span><span>{formatPaise(values[values.length - 1])}</span></div>
  </figure>;
}
