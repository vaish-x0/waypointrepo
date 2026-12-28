import { fileURLToPath } from "node:url";

// Public Supabase client defaults (publishable key only — never put secrets here).
// Overridden automatically by frontend/.env.local or deployment environment variables.
const DEFAULT_SUPABASE_URL = "https://arnrhejdasquirvbgmzz.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY = "sb_publishable_-GaMZ_ZRwzWVIYX4p2Ys1Q_4oC06nCZ";

export default {
  output: "standalone",
  outputFileTracingRoot: fileURLToPath(new URL("../", import.meta.url)),
  outputFileTracingIncludes: {
    "/**": ["../finance_engine/planning.worker.mjs", "../finance_engine/engine.ts"],
  },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY,
  },
  experimental: { externalDir: true },
};
