// Illustrative sample reference rates for Gold & Currency Intelligence previews.
// IMPORTANT: These are STATIC SAMPLE FIGURES for educational simulation only —
// NOT live market feeds, trading quotes, or forecasts.

export const SAMPLE_DATA_DISCLAIMER =
  "Static illustrative sample figures for educational simulation only — not live market prices.";

export const GOLD_SAMPLE_24K = {
  unit: "1 gram (24K)",
  referenceDate: "2026-12 (illustrative)",
  pricePerGramPaise: 7_800_00, // ₹7,800 / gram illustrative
  history: [
    { year: "2022", pricePerGramPaise: 5_200_00 },
    { year: "2023", pricePerGramPaise: 6_000_00 },
    { year: "2024", pricePerGramPaise: 7_100_00 },
    { year: "2025", pricePerGramPaise: 7_450_00 },
    { year: "2026*", pricePerGramPaise: 7_800_00 },
  ],
};

export type FxSampleRate = {
  code: string;
  name: string;
  symbol: string;
  inrPerUnit: number; // Illustrative sample rate
};

export const FX_SAMPLE_RATES: FxSampleRate[] = [
  { code: "USD", name: "US Dollar", symbol: "$", inrPerUnit: 84.5 },
  { code: "EUR", name: "Euro", symbol: "€", inrPerUnit: 91.2 },
  { code: "GBP", name: "British Pound", symbol: "£", inrPerUnit: 106.8 },
  { code: "AED", name: "UAE Dirham", symbol: "AED", inrPerUnit: 23.0 },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", inrPerUnit: 63.4 },
];
