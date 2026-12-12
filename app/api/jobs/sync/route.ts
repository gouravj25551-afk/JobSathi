import { NextResponse, type NextRequest } from "next/server";
import { syncAllJobs } from "@/lib/ats/sync";

// Triggers a full job sync. Not reachable by regular users — it needs
// JOB_SYNC_SECRET (set in .env.local) sent as a bearer token, so set up a
// scheduled trigger (e.g. a cron-hitting service, or just run
// `scripts/sync-jobs.ts` by hand / on a schedule) rather than exposing this
// to the browser.
export async function POST(request: NextRequest) {
  const secret = process.env.JOB_SYNC_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await syncAllJobs();
  return NextResponse.json(result);
}
