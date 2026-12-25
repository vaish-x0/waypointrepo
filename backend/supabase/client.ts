import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readSupabaseConfig } from "../env.ts";

/**
 * Creates a stateless Supabase client for auth operations (signup, login, token check).
 * Never persists sessions in server memory across users.
 */
export function createAnonSupabaseClient(env?: Record<string, string | undefined>): SupabaseClient {
  const { url, anonKey } = readSupabaseConfig(env);
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Creates a per-request Supabase client scoped strictly to the authenticated user's JWT.
 * All database queries executed through this client enforce Supabase Row Level Security (RLS)
 * via `auth.uid()`.
 */
export function createUserSupabaseClient(
  accessToken: string,
  env?: Record<string, string | undefined>,
): SupabaseClient {
  if (!accessToken || !accessToken.trim()) {
    throw new RangeError("A non-empty user access token is required");
  }
  const { url, anonKey } = readSupabaseConfig(env);
  return createClient(url, anonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
