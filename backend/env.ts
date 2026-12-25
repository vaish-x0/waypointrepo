// Server-only environment configuration reader for Member A backend modules.
// Never expose secrets via NEXT_PUBLIC_* variables.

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
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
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
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL?.trim() && env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim());
}
