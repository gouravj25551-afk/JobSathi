import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, MapPin, CheckCircle2, CircleAlert } from "lucide-react";
import {
  createClient,
  getAuthClaims,
  supabaseNotConfiguredError,
} from "@/lib/supabase/server";
import { getMonthlyApplicationUsage } from "@/lib/application/quota";
import { getDisplayName } from "@/lib/profile/get-display-name";
import { isDevSampleMode, SAMPLE_PROFILE, getSampleJob } from "@/lib/dev/sample-data";
import { SampleDataBanner } from "@/components/dev/sample-banner";
import { AppShell } from "@/components/app-shell";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { PrepareButton } from "./prepare-button";
import type { MatchResult } from "@/lib/match/schema";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const configError = supabaseNotConfiguredError();
  const usingSampleData = Boolean(configError) && isDevSampleMode;

  let job: {
    id: string;
    company_name: string;
    title: string;
    location: string;
    is_remote: boolean;
    description_html: string;
    url: string;
  };
  let match: MatchResult | null = null;
  let existingApplicationId: string | null = null;
  let usage: { used: number; limit: number } | null = null;
  let userEmail: string | undefined;
  let userName: string | undefined;

  if (usingSampleData) {
    const sample = getSampleJob(id);
    if (!sample) notFound();
    job = sample;
    match = sample.match;
    userEmail = "preview@jobsathi.dev";
    userName = SAMPLE_PROFILE.fullName;
  } else if (configError) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-muted-foreground">{configError}</p>
      </div>
    );
  } else {
    const supabase = await createClient();
    const { data } = await supabase
      .from("jobs")
      .select("id, company_name, title, location, is_remote, description_html, url")
      .eq("id", id)
      .single();

    if (!data) notFound();
    job = data;

    const claims = await getAuthClaims();
    if (claims) {
      userEmail = claims.email ?? undefined;
      userName = await getDisplayName(supabase, claims.userId, claims.email);
      const { data: application } = await supabase
        .from("applications")
        .select("id")
        .eq("user_id", claims.userId)
        .eq("job_id", job.id)
        .maybeSingle();
      existingApplicationId = application?.id ?? null;

      if (!existingApplicationId) {
        usage = await getMonthlyApplicationUsage(supabase, claims.userId);
      }

      const { data: resume } = await supabase
        .from("resumes")
        .select("id")
        .eq("user_id", claims.userId)
        .eq("is_primary", true)
        .maybeSingle();
      if (resume) {
        const { data: cached } = await supabase
          .from("job_matches")
          .select("score, matching_skills, missing_skills, reason, should_apply")
          .eq("resume_id", resume.id)
          .eq("job_id", job.id)
          .maybeSingle();
        if (cached) {
          match = {
            score: cached.score,
            matchingSkills: cached.matching_skills ?? [],
            missingSkills: cached.missing_skills ?? [],
            reason: cached.reason,
            shouldApply: cached.should_apply,
          };
        }
      }
    }
  }

  const content = (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8 pb-28 sm:px-10">
      {usingSampleData && <SampleDataBanner />}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{job.title}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
            {job.company_name}
            {job.location && (
              <>
                <span aria-hidden>·</span>
                <MapPin className="size-3.5" /> {job.location}
              </>
            )}
            {job.is_remote && <Badge variant="secondary" className="ml-1">Remote</Badge>}
          </p>
        </div>
        <Button
          variant="outline"
          nativeButton={false}
          render={<a href={job.url} target="_blank" rel="noopener noreferrer" />}
        >
          View original posting <ExternalLink />
        </Button>
      </div>

      {match && (
        <div className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-soft">
          <div className="flex items-center gap-4">
            <ProgressRing value={match.score} tone="auto" size={56}>
              <span className="text-sm font-semibold">{match.score}</span>
            </ProgressRing>
            <div>
              <p className="font-medium">Match score</p>
              <p className="text-sm text-muted-foreground">{match.reason}</p>
            </div>
          </div>

          {(match.matchingSkills.length > 0 || match.missingSkills.length > 0) && (
            <div className="grid gap-4 sm:grid-cols-2">
              {match.matchingSkills.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <CheckCircle2 className="size-3.5 text-success" /> You match
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.matchingSkills.map((skill) => (
                      <Badge key={skill} className="bg-success-subtle text-success-subtle-foreground">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {match.missingSkills.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <CircleAlert className="size-3.5 text-warm" /> Missing
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.missingSkills.map((skill) => (
                      <Badge key={skill} className="bg-warm-subtle text-warm-subtle-foreground">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Safe: description_html was sanitized by lib/ats/clean-html.ts
          before being stored, at ingestion time — not raw third-party
          HTML being rendered here. */}
      <div
        className="prose prose-sm max-w-none text-sm leading-relaxed text-foreground"
        dangerouslySetInnerHTML={{ __html: job.description_html }}
      />

      <div className="sticky bottom-20 flex flex-col gap-2 rounded-xl bg-card/95 p-4 shadow-soft-lg ring-1 ring-foreground/5 backdrop-blur-sm lg:bottom-4">
        {existingApplicationId ? (
          <Button nativeButton={false} render={<Link href={`/applications/${existingApplicationId}`} />}>
            View your prepared application
          </Button>
        ) : usingSampleData ? (
          <>
            <Button disabled>Prepare application</Button>
            <p className="text-center text-xs text-muted-foreground">
              Preview mode — sign up and connect Supabase to prepare a real application.
            </p>
          </>
        ) : (
          <PrepareButton jobId={job.id} />
        )}
        {usage && (
          <p className="text-center text-xs text-muted-foreground">
            {usage.used} of {usage.limit} free prepared applications used this month.
          </p>
        )}
      </div>
    </div>
  );

  if (userEmail || usingSampleData) {
    return (
      <AppShell userEmail={userEmail} userName={userName}>
        {content}
      </AppShell>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/">
          <Logo />
        </Link>
        <Link href="/jobs" className="text-sm hover:underline">
          Back to jobs
        </Link>
      </header>
      {content}
    </div>
  );
}
