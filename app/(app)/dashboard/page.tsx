import Link from "next/link";
import {
  Briefcase,
  FileText,
  Send,
  Users,
  ArrowRight,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { getMonthlyApplicationUsage } from "@/lib/application/quota";
import {
  isDevSampleMode,
  SAMPLE_PROFILE,
  SAMPLE_USAGE,
  SAMPLE_JOBS,
  SAMPLE_APPLICATIONS,
} from "@/lib/dev/sample-data";
import { SampleDataBanner } from "@/components/dev/sample-banner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Badge } from "@/components/ui/badge";

type TopMatch = { jobId: string; title: string; companyName: string; score: number };
type RecentActivity = { id: string; title: string; companyName: string; status: string };

export default async function DashboardPage() {
  const claims = await getAuthClaims();
  const usingSampleData = !claims && isDevSampleMode;
  if (!claims && !usingSampleData) return null;

  let displayName: string;
  let hasProfile: boolean;
  let hasResume: boolean;
  let usage: { used: number; limit: number };
  let matchedCount = 0;
  let preparedCount = 0;
  let appliedCount = 0;
  let interviewCount = 0;
  let topMatches: TopMatch[] = [];
  let recentActivity: RecentActivity[] = [];

  if (usingSampleData) {
    displayName = SAMPLE_PROFILE.fullName;
    hasProfile = true;
    hasResume = true;
    usage = SAMPLE_USAGE;
    matchedCount = SAMPLE_JOBS.length;
    preparedCount = SAMPLE_APPLICATIONS.length;
    appliedCount = SAMPLE_APPLICATIONS.filter((a) =>
      ["applied", "interview", "offer", "rejected"].includes(a.status)
    ).length;
    interviewCount = SAMPLE_APPLICATIONS.filter((a) =>
      ["interview", "offer"].includes(a.status)
    ).length;
    topMatches = SAMPLE_JOBS.slice()
      .sort((a, b) => (b.match?.score ?? 0) - (a.match?.score ?? 0))
      .slice(0, 3)
      .map((job) => ({
        jobId: job.id,
        title: job.title,
        companyName: job.company_name,
        score: job.match?.score ?? 0,
      }));
    recentActivity = SAMPLE_APPLICATIONS.slice(0, 4).map((a) => ({
      id: a.id,
      title: a.jobTitle,
      companyName: a.companyName,
      status: a.status,
    }));
  } else {
    const authClaims = claims!;
    const supabase = await createClient();

    const [{ data: profile }, { data: resume }, usageResult, { data: applications }] =
      await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", authClaims.userId).single(),
        supabase
          .from("resumes")
          .select("id")
          .eq("user_id", authClaims.userId)
          .eq("is_primary", true)
          .maybeSingle(),
        getMonthlyApplicationUsage(supabase, authClaims.userId),
        supabase
          .from("applications")
          .select("id, status, applied_at, jobs(title, company_name)")
          .eq("user_id", authClaims.userId)
          .order("created_at", { ascending: false })
          .limit(4),
      ]);

    displayName = profile?.full_name || authClaims.email;
    hasProfile = Boolean(profile?.full_name);
    hasResume = Boolean(resume);
    usage = usageResult;

    const apps = applications ?? [];
    preparedCount = apps.length;
    appliedCount = apps.filter((a) => a.applied_at).length;
    interviewCount = apps.filter((a) => a.status === "interview" || a.status === "offer").length;
    recentActivity = apps.map((a) => {
      const job = a.jobs as unknown as { title: string; company_name: string } | null;
      return {
        id: a.id,
        title: job?.title ?? "Untitled role",
        companyName: job?.company_name ?? "",
        status: a.status,
      };
    });

    if (resume) {
      const { count } = await supabase
        .from("job_matches")
        .select("job_id", { count: "exact", head: true })
        .eq("resume_id", resume.id);
      matchedCount = count ?? 0;

      const { data: topMatchRows } = await supabase
        .from("job_matches")
        .select("job_id, score, jobs(title, company_name)")
        .eq("resume_id", resume.id)
        .order("score", { ascending: false })
        .limit(3);

      topMatches = (topMatchRows ?? []).map((row) => {
        const job = row.jobs as unknown as { title: string; company_name: string } | null;
        return {
          jobId: row.job_id,
          title: job?.title ?? "Untitled role",
          companyName: job?.company_name ?? "",
          score: row.score,
        };
      });
    }
  }

  const completionSteps = [
    { label: "Complete your profile", done: hasProfile },
    { label: "Upload your resume", done: hasResume },
  ];
  const completionPct = Math.round(
    (completionSteps.filter((s) => s.done).length / completionSteps.length) * 100
  );

  const STATS = [
    { label: "Jobs matched", value: matchedCount, icon: Briefcase },
    { label: "Applications prepared", value: preparedCount, icon: FileText },
    { label: "Applied", value: appliedCount, icon: Send },
    { label: "Interviews", value: interviewCount, icon: Users },
  ];

  return (
    <div className="flex flex-col gap-8 px-6 py-8 sm:px-10">
      {usingSampleData && <SampleDataBanner />}

      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Hi {displayName.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-muted-foreground">Here&apos;s where things stand today.</p>
        </div>

        <Card className="w-fit">
          <CardContent className="flex items-center gap-4">
            <ProgressRing value={completionPct} tone="auto" size={64}>
              <span className="text-sm font-semibold">{completionPct}%</span>
            </ProgressRing>
            <div className="flex flex-col gap-1">
              {completionSteps.map((step) => (
                <Link
                  key={step.label}
                  href={step.done ? "#" : step.label.includes("profile") ? "/profile" : "/resume"}
                  className="flex items-center gap-2 text-sm hover:underline"
                >
                  {step.done ? (
                    <CheckCircle2 className="size-4 shrink-0 text-success" />
                  ) : (
                    <Circle className="size-4 shrink-0 text-muted-foreground" />
                  )}
                  {step.label}
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <div className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <stat.icon className="size-4" />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight">{stat.value}</p>
              <CardDescription>{stat.label}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Top matches for you</CardTitle>
            <CardAction>
              <Button variant="link" size="sm" className="h-auto p-0" nativeButton={false} render={<Link href="/jobs" />}>
                See all <ArrowRight className="size-3.5" />
              </Button>
            </CardAction>
          </CardHeader>
          <div className="flex flex-col divide-y divide-border/60 px-5">
            {topMatches.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">
                {hasResume
                  ? "No scored matches yet — visit the Jobs page to start scoring."
                  : "Upload your resume to start seeing match scores."}
              </p>
            ) : (
              topMatches.map((match) => (
                <Link
                  key={match.jobId}
                  href={`/jobs/${match.jobId}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:text-primary"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{match.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{match.companyName}</p>
                  </div>
                  <ProgressRing value={match.score} tone="auto" size={40} strokeWidth={4}>
                    <span className="text-xs font-semibold">{match.score}</span>
                  </ProgressRing>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <div className="flex flex-col divide-y divide-border/60 px-5">
            {recentActivity.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">
                Nothing yet — prepare your first application from a job&apos;s page.
              </p>
            ) : (
              recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{activity.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{activity.companyName}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 capitalize">
                    {activity.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Quick actions</h2>
        <div className="flex flex-wrap gap-3">
          <Button nativeButton={false} render={<Link href="/jobs" />}>
            Browse jobs
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/applications" />}>
            Open tracker
          </Button>
          {!hasResume && (
            <Button variant="outline" nativeButton={false} render={<Link href="/resume" />}>
              Upload your resume
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {usage.used} of {usage.limit} free prepared applications used this month.
        </p>
      </div>
    </div>
  );
}
