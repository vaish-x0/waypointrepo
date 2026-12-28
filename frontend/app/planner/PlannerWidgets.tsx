"use client";

import { formatINR } from "../../lib/format.ts";

export function TraitBar({ label, score, hint }: { label: string; score: number; hint?: string }) {
  const clamped = Math.max(0, Math.min(100, score));
  const color = clamped >= 75 ? "var(--primary)" : clamped >= 45 ? "var(--success)" : "var(--warning)";
  return (
    <div style={{ marginBottom: "0.75rem" }}>
      <div className="row-between" style={{ fontSize: "0.88rem", marginBottom: "0.25rem" }}>
        <strong>{label}</strong>
        <span>{clamped} / 100</span>
      </div>
      <div
        style={{
          height: "10px",
          borderRadius: "999px",
          background: "var(--surface-muted)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: "100%",
            borderRadius: "999px",
            background: color,
            transition: "width 0.25s ease",
          }}
        />
      </div>
      {hint && (
        <div className="field-hint" style={{ marginTop: "0.2rem" }}>
          {hint}
        </div>
      )}
    </div>
  );
}

export function FxBarRow({
  label,
  rate,
  targetPaise,
  monthlyPaise,
  deltaPaise,
  maxTargetPaise,
}: {
  label: string;
  rate: number;
  targetPaise: number;
  monthlyPaise: number;
  deltaPaise: number;
  maxTargetPaise: number;
}) {
  const pct = maxTargetPaise > 0 ? Math.min(100, Math.round((targetPaise / maxTargetPaise) * 100)) : 0;
  return (
    <div style={{ marginBottom: "0.75rem" }}>
      <div className="row-between" style={{ fontSize: "0.88rem", marginBottom: "0.2rem" }}>
        <span>
          <strong>{label}</strong> (₹{rate.toFixed(2)})
        </span>
        <span>
          {formatINR(targetPaise)} total · <strong>{formatINR(monthlyPaise)}/mo</strong>{" "}
          {deltaPaise !== 0 && (
            <span style={{ color: deltaPaise > 0 ? "var(--danger)" : "var(--success)" }}>
              ({deltaPaise > 0 ? `+${formatINR(deltaPaise)}` : `−${formatINR(Math.abs(deltaPaise))}`})
            </span>
          )}
        </span>
      </div>
      <div style={{ height: "12px", borderRadius: "999px", background: "var(--surface-muted)", overflow: "hidden" }}>
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            borderRadius: "999px",
            background: deltaPaise > 0 ? "var(--warning)" : deltaPaise < 0 ? "var(--success)" : "var(--primary)",
          }}
        />
      </div>
    </div>
  );
}

export function ApprovalNotice({ prompt, onApprove, approved }: { prompt: string; onApprove: () => void; approved: boolean }) {
  return (
    <div className={approved ? "alert alert-success" : "alert alert-info"} style={{ marginTop: "1rem", marginBottom: 0 }}>
      <div className="row-between">
        <div>
          <strong>{approved ? "Preview Approved (Sandbox)" : "Explicit Approval Required"}</strong>
          <div style={{ fontSize: "0.86rem", marginTop: "0.2rem" }}>
            {approved
              ? "Rule/triage proposal confirmed in sandbox mode. Zero real money or database records were modified."
              : prompt}
          </div>
        </div>
        {!approved && (
          <button type="button" className="btn btn-accent btn-sm" onClick={onApprove}>
            Approve Proposal (Sandbox)
          </button>
        )}
      </div>
    </div>
  );
}
