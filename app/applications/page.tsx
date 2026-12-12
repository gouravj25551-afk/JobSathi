import Link from "next/link";
import {
  createClient,
  getAuthClaims,
  supabaseNotConfiguredError,
} from "@/lib/supabase/server";
import { Board, type BoardApplication } from "./board";

export const instant = false;

function daysAgo(days: number) {
  return Date.now() - days * 24 * 60 * 60 * 1000;
}

export default async function ApplicationsPage() {
  const configError = supabaseNotConfiguredError();
  const claims = configError ? null : await getAuthClaims();

  if (configError || !claims) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-muted-foreground">
          {configError ?? "Please log in to see your tracker."}
        </p>
      </div>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("applications")
    .select("id, status, notes, applied_at, jobs(title, company_name)")
    .eq("user_id", claims.userId)
    .order("created_at", { ascending: false });

  const applications = data ?? [];

  const appliedThisWeek = applications.filter(
    (app) => app.applied_at && new Date(app.applied_at).getTime() >= daysAgo(7)
  ).length;

  const appliedCount = applications.filter((app) => app.applied_at).length;
  const advancedCount = applications.filter(
    (app) => app.status === "interview" || app.status === "offer"
  ).length;
  const interviewRate =
    appliedCount > 0 ? Math.round((advancedCount / appliedCount) * 100) : null;

  const boardApplications: BoardApplication[] = applications.map((app) => {
    // Without generated Supabase types, a to-one embed (applications.job_id
    // -> jobs.id) is typed as an array even though PostgREST actually
    // returns a single object at runtime for a many-to-one relationship.
    const job = app.jobs as unknown as { title: string; company_name: string } | null;
    return {
      id: app.id,
      status: app.status,
      notes: app.notes,
      jobTitle: job?.title ?? "Untitled role",
      companyName: job?.company_name ?? "",
    };
  });

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Job<span className="text-primary">Sathi</span>
        </Link>
        <Link href="/dashboard" className="text-sm hover:underline">
          Dashboard
        </Link>
      </header>

      <main className="flex flex-1 flex-col gap-6 px-6 py-8 sm:px-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tracker</h1>
          <p className="mt-1 text-muted-foreground">
            Drag a card between columns as things change.
          </p>
        </div>

        <div className="flex flex-wrap gap-6">
          <div className="rounded-xl border bg-card px-4 py-3">
            <p className="text-2xl font-semibold">{appliedThisWeek}</p>
            <p className="text-xs text-muted-foreground">Applied this week</p>
          </div>
          <div className="rounded-xl border bg-card px-4 py-3">
            <p className="text-2xl font-semibold">
              {interviewRate === null ? "—" : `${interviewRate}%`}
            </p>
            <p className="text-xs text-muted-foreground">Interview rate</p>
          </div>
        </div>

        {boardApplications.length === 0 ? (
          <p className="text-muted-foreground">
            Nothing here yet — prepare an application from a job&apos;s page to
            get started.
          </p>
        ) : (
          <Board initialApplications={boardApplications} />
        )}
      </main>
    </div>
  );
}
