// Display-only money and date helpers for WAYPOINT frontend (Member C).
// Rule: Money is ALWAYS whole safe-integer paise in state/API payloads.
// Convert between rupees and paise ONLY at input/display boundaries.

export function rupeesToPaise(input: string | number): number {
  const num = typeof input === "number" ? input : Number(String(input).replace(/,/g, "").trim());
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100);
}

export function paiseToRupeesInput(paise: number | null | undefined): string {
  if (typeof paise !== "number" || !Number.isFinite(paise)) return "";
  const val = paise / 100;
  return Number.isInteger(val) ? String(val) : val.toFixed(2);
}

export function formatINR(paise: number, options?: { showPaise?: boolean }): string {
  const safe = Number.isFinite(paise) ? paise : 0;
  const negative = safe < 0;
  const abs = Math.abs(safe);
  const formatted = options?.showPaise
    ? (abs / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Math.ceil(abs / 100).toLocaleString("en-IN");
  return `${negative ? "−" : ""}₹${formatted}`;
}

export function formatDate(isoDate: string): string {
  if (!isoDate) return "";
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function monthsFromToday(targetDate: string): number {
  const now = new Date();
  const target = new Date(`${targetDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 1;
  const diff = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  return Math.max(1, diff);
}

export function futureDateISO(monthsAhead: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + monthsAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const STATUS_LABELS = {
  comfortable: "Comfortable",
  tight: "Tight",
  not_feasible: "Needs adjustment",
} as const;

export const GOAL_CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  tech: "Laptop / Tech",
  vehicle: "Bike / Vehicle",
  travel: "Trip / Travel",
  education: "Course / Education",
  wedding: "Wedding / Family",
  housing: "Rent Deposit / Home",
  gold: "Gold",
  emergency: "Emergency Buffer",
};
