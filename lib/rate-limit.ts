import { createClient } from "@/lib/supabase/server";

// Sliding-window rate limits for every route that calls Gemini, so one
// user (or a bug/loop) can't run up the AI bill. Logged in the
// ai_rate_limits table rather than in-memory, since Cloudflare Workers
// don't share memory across requests/instances the way a single
// long-running server would.
export type RateLimitRoute = "resume-structure" | "job-match" | "prepare-application";

const LIMITS: Record<RateLimitRoute, { max: number; windowMinutes: number }> = {
  "resume-structure": { max: 10, windowMinutes: 60 },
  "job-match": { max: 60, windowMinutes: 60 },
  "prepare-application": { max: 20, windowMinutes: 60 },
};

export async function checkAndRecordRateLimit(
  userId: string,
  route: RateLimitRoute
): Promise<{ allowed: boolean; error?: string }> {
  const { max, windowMinutes } = LIMITS[route];
  const supabase = await createClient();
  const since = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();

  const { count } = await supabase
    .from("ai_rate_limits")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("route", route)
    .gte("called_at", since);

  if ((count ?? 0) >= max) {
    return {
      allowed: false,
      error: "You're doing that a bit too fast — please wait a while and try again.",
    };
  }

  await supabase.from("ai_rate_limits").insert({ user_id: userId, route });
  return { allowed: true };
}
