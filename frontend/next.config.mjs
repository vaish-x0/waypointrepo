import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

// Next runs with frontend/ as its project root. Load only the server-side
// OpenRouter settings from the repository's local file when not already set.
try {
  const local = parseEnv(readFileSync(new URL("../.env.local", import.meta.url), "utf8"));
  for (const name of ["OPENROUTER_API_KEY", "OPENROUTER_MODEL", "OPENROUTER_MAX_RESPONSE_BYTES"]) {
    if (process.env[name] === undefined && local[name] !== undefined) process.env[name] = local[name];
  }
} catch (error) {
  if (error?.code !== "ENOENT") throw error;
}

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
