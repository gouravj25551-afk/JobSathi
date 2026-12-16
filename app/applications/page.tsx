import { KanbanSquare } from "lucide-react";
import {
  createClient,
  getAuthClaims,
  supabaseNotConfiguredError,
} from "@/lib/supabase/server";
import { getDisplayName } from "@/lib/profile/get-display-name";
import {
  isDevSampleMode,
  SAMPLE_PROFILE,
  SAMPLE_APPLICATIONS,
  SAMPLE_APPLIED_THIS_WEEK,
  SAMPLE_INTERVIEW_RATE,
} from "@/lib/dev/sample-data";
import { SampleDataBanner } from "@/components/dev/sample-banner";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Board, type BoardApplication } from "./board";

function daysAgo(days: number) {
  return Date.now() - days * 24 * 60 * 60 * 1000;
}

export default async function ApplicationsPage() {
  const configError = supabaseNotConfiguredError();
  const usingSampleData = Boolean(configError) && isDevSampleMode;
  const claims = configError || usingSampleData ? null : await getAuthClaims();

  if ((configError && !usingSampleData) || (!claims && !usingSampleData)) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-muted-foreground">
          {configError ?? "Please log in to see your tracker."}
        </p>
      </div>
    );
  }

  let boardApplications: BoardApplication[];
  let appliedThisWeek: number;
  let interviewRate: number | null;
  let userName: string = SAMPLE_PROFILE.fullName;

  if (usingSampleData) {
    boardApplications = SAMPLE_APPLICATIONS;
    appliedThisWeek = SAMPLE_APPLIED_THIS_WEEK;
    interviewRate = SAMPLE_INTERVIEW_RATE;
  } else {
    const supabase = await createClient();
    const [{ data }, name] = await Promise.all([
      supabase
        .from("applications")
        .select("id, status, notes, applied_at, jobs(title, company_name)")
        .eq("user_id", claims!.userId)
        .order("created_at", { ascending: false }),
      getDisplayName(supabase, claims!.userId, claims!.email),
    ]);
    userName = name;

    const applications = data ?? [];
    appliedThisWeek = applications.filter(
      (app) => app.applied_at && new Date(app.applied_at).getTime() >= daysAgo(7)
    ).length;

    const appliedCount = applications.filter((app) => app.applied_at).length;
    const advancedCount = applications.filter(
      (app) => app.status === "interview" || app.status === "offer"
    ).length;
    interviewRate = appliedCount > 0 ? Math.round((advancedCount / appliedCount) * 100) : null;

    boardApplications = applications.map((app) => {
      const job = app.jobs as unknown as { title: string; company_name: string } | null;
      return {
        id: app.id,
        status: app.status,
        notes: app.notes,
        jobTitle: job?.title ?? "Untitled role",
        companyName: job?.company_name ?? "",
      };
    });
  }

  return (
    <AppShell userEmail={claims?.email ?? "preview@jobsathi.dev"} userName={userName}>
      <div className="flex flex-col gap-6 px-6 py-8 sm:px-10">
        {usingSampleData && <SampleDataBanner />}

        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tracker</h1>
          <p className="mt-1 text-muted-foreground">
            Drag a card between columns as things change.
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <Card className="w-fit">
            <CardContent className="px-5 py-1">
              <p className="text-2xl font-semibold">{appliedThisWeek}</p>
              <p className="text-xs text-muted-foreground">Applied this week</p>
            </CardContent>
          </Card>
          <Card className="w-fit">
            <CardContent className="px-5 py-1">
              <p className="text-2xl font-semibold">
                {interviewRate === null ? "—" : `${interviewRate}%`}
              </p>
              <p className="text-xs text-muted-foreground">Interview rate</p>
            </CardContent>
          </Card>
        </div>

        {boardApplications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl bg-card py-16 text-center shadow-soft">
            <KanbanSquare className="size-8 text-muted-foreground" />
            <p className="font-medium">Nothing here yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Prepare an application from a job&apos;s page to start tracking it here.
            </p>
          </div>
        ) : (
          <Board initialApplications={boardApplications} />
        )}
      </div>
    </AppShell>
  );
}
