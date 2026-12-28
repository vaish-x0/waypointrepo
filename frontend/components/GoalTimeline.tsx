export type GoalTimelineProps = {
  name: string;
  months: number;
  saved: number;
  target: number;
  color?: string;
};

export default function GoalTimeline({ name, months, saved, target, color = "var(--primary)" }: GoalTimelineProps) {
  const safeMonths = Math.max(1, Math.min(36, Math.floor(months)));
  const stopsCount = Math.min(safeMonths + 1, 13);
  const progress = target > 0 ? Math.min(1, Math.max(0, saved / target)) : 0;
  const completedStops = Math.round(progress * (stopsCount - 1));

  return (
    <div
      className="line tabular"
      role="img"
      aria-label={`${Math.round(progress * 100)}% funded across ${months} months toward ${name}`}
      style={{ "--c": color } as React.CSSProperties}
    >
      <div className="line-fill" style={{ width: `${progress * 100}%` }} />
      {Array.from({ length: stopsCount }, (_, i) => (
        <span key={i} className={`stop${i > 0 && i <= completedStops ? " done" : ""}`} />
      ))}
    </div>
  );
}
