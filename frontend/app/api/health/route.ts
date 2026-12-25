import { isSupabaseConfigured } from "../../../../backend/env.ts";
import { jsonOk } from "../../../../backend/http.ts";

export const runtime = "nodejs";

export async function GET() {
  return jsonOk({
    status: "ok",
    service: "waypoint-api",
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}
