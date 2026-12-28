// Parse decimal rupees at the UI boundary without floating-point rounding.
export function parseRupees(text: string): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match) throw new RangeError("Enter a nonnegative rupee amount with at most two decimal places.");
  return safeMoney(BigInt(match[1]) * 100n + BigInt((match[2] ?? "").padEnd(2, "0")));
}
export function safeMoney(value: bigint): number {
  if (value < -BigInt(Number.MAX_SAFE_INTEGER) || value > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError("Amount exceeds the safe paise range.");
  }
  return Number(value);
}
export function requireAmount(value: number, signed = false): number {
  if (!Number.isSafeInteger(value) || (!signed && value < 0)) {
    throw new RangeError("Amounts must be safe integer paise.");
  }
  return value;
}
export function formatPaise(value: number): string {
  requireAmount(value, true);
  const n = BigInt(value), abs = n < 0n ? -n : n;
  return (n < 0n ? "−" : "") + "₹" + (abs / 100n).toLocaleString("en-IN")
    + "." + (abs % 100n).toString().padStart(2, "0");
}
