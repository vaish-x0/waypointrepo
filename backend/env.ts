// Server-only environment configuration reader for Member A backend modules.
// Never expose secrets via NEXT_PUBLIC_* variables.

// Public Supabase client defaults (publishable key only — never put secrets here).
// Overridden automatically by frontend/.env.local or deployment environment variables.
const FALLBACK_PUBLIC_SUPABASE_URL = "https://arnrhejdasquirvbgmzz.supabase.co";
const FALLBACK_PUBLIC_SUPABASE_ANON_KEY = "sb_publishable_-GaMZ_ZRwzWVIYX4p2Ys1Q_4oC06nCZ";

export class ConfigError extends Error {
  readonly code = "CONFIG_MISSING";
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

export type SupabaseConfig = {
  url: string;
  anonKey: string;
  tenantId: string;
};

export function readSupabaseConfig(env: Record<string, string | undefined> = process.env): SupabaseConfig {
  const usingProcessEnv = env === process.env;
  const url = (
    usingProcessEnv
      ? (process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_PUBLIC_SUPABASE_URL)
      : env.NEXT_PUBLIC_SUPABASE_URL
  )?.trim();
  const anonKey = (
    usingProcessEnv
      ? (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_PUBLIC_SUPABASE_ANON_KEY)
      : env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
  if (!url || !anonKey) {
    throw new ConfigError(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. " +
      "Copy .env.example to frontend/.env.local and configure your Supabase project.",
    );
  }
  const tenantId = env.WAYPOINT_TENANT_ID?.trim() || "waypoint";
  return { url, anonKey, tenantId };
}

export function isSupabaseConfigured(env: Record<string, string | undefined> = process.env): boolean {
  if (env === process.env) {
    return Boolean(
      (process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_PUBLIC_SUPABASE_URL).trim() &&
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_PUBLIC_SUPABASE_ANON_KEY).trim(),
    );
  }
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL?.trim() && env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim());
}
