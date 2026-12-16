import Link from "next/link";
import { SlidersHorizontal, SearchX } from "lucide-react";
import {
  createClient,
  getAuthClaims,
  supabaseNotConfiguredError,
} from "@/lib/supabase/server";
import { getOrScoreMatches } from "@/lib/match/score-batch";
import { isDevSampleMode, SAMPLE_JOBS } from "@/lib/dev/sample-data";
import { SampleDataBanner } from "@/components/dev/sample-banner";
import { AppShell } from "@/components/app-shell";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { JobCard, type JobRow } from "./job-card";

type SearchParams = {
  q?: string;
  location?: string;
  remote?: string;
  fresher?: string;
  posted?: string;
};

function daysAgoIso(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

const POSTED_OPTIONS = [
  { value: "any", label: "Any time" },
  { value: "1", label: "Last 24 hours" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
];

function filterSampleJobs(jobs: JobRow[], params: SearchParams) {
  const q = params.q?.trim().toLowerCase() ?? "";
  const location = params.location?.trim().toLowerCase() ?? "";
  const remoteOnly = params.remote === "on";
  const fresherOnly = params.fresher === "on";
  const posted = params.posted ?? "any";
  const cutoff = posted !== "any" ? Date.now() - Number(posted) * 86_400_000 : null;

  return jobs.filter((job) => {
    if (q && !`${job.title} ${job.company_name}`.toLowerCase().includes(q)) return false;
    if (location && !job.location.toLowerCase().includes(location)) return false;
    if (remoteOnly && !job.is_remote) return false;
    if (fresherOnly && !job.is_fresher_friendly) return false;
    if (cutoff && job.posted_at && new Date(job.posted_at).getTime() < cutoff) return false;
    return true;
  });
}

function FilterForm({ q, location, posted, remoteOnly, fresherOnly }: {
  q: string;
  location: string;
  posted: string;
  remoteOnly: boolean;
  fresherOnly: boolean;
}) {
  return (
    <form className="flex flex-col gap-4 rounded-xl bg-card p-4 shadow-soft">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="q" className="text-xs font-medium text-muted-foreground">
          Search
        </label>
        <input
          id="q"
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Title or company"
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="location" className="text-xs font-medium text-muted-foreground">
          Location
        </label>
        <input
          id="location"
          type="text"
          name="location"
          defaultValue={location}
          placeholder="City"
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="posted" className="text-xs font-medium text-muted-foreground">
          Posted
        </label>
        <select
          id="posted"
          name="posted"
          defaultValue={posted}
          className="h-9 rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {POSTED_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="remote" defaultChecked={remoteOnly} className="size-4 accent-primary" />
        Remote only
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="fresher" defaultChecked={fresherOnly} className="size-4 accent-primary" />
        Fresher-friendly only
      </label>
      <Button type="submit" size="sm">
        Apply filters
      </Button>
    </form>
  );
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const location = params.location?.trim() ?? "";
  const remoteOnly = params.remote === "on";
  const fresherOnly = params.fresher === "on";
  const posted = params.posted ?? "any";

  const configError = supabaseNotConfiguredError();
  const usingSampleData = Boolean(configError) && isDevSampleMode;

  let jobs: JobRow[] = [];
  let loadError: string | null = configError && !usingSampleData ? configError : null;
  let claims: Awaited<ReturnType<typeof getAuthClaims>> = null;

  if (usingSampleData) {
    jobs = filterSampleJobs(SAMPLE_JOBS, params);
  } else if (!configError) {
    const supabase = await createClient();
    let query = supabase
      .from("jobs")
      .select(
        "id, company_name, title, location, is_remote, is_fresher_friendly, url, posted_at"
      )
      .eq("status", "open")
      .order("posted_at", { ascending: false })
      .limit(100);

    if (q) query = query.or(`title.ilike.%${q}%,company_name.ilike.%${q}%`);
    if (location) query = query.ilike("location", `%${location}%`);
    if (remoteOnly) query = query.eq("is_remote", true);
    if (fresherOnly) query = query.eq("is_fresher_friendly", true);
    if (posted !== "any") {
      query = query.gte("posted_at", daysAgoIso(Number(posted)));
    }

    const { data, error } = await query;
    if (error) loadError = "Couldn't load jobs right now. Please try again.";
    jobs = data ?? [];

    claims = await getAuthClaims();
    if (claims && jobs.length > 0) {
      const matches = await getOrScoreMatches(
        supabase,
        claims.userId,
        jobs.map((job) => job.id)
      );

      if (matches.size > 0) {
        jobs = jobs
          .map((job) => ({ ...job, match: matches.get(job.id) ?? null }))
          .sort((a, b) => {
            if (a.match && b.match) return b.match.score - a.match.score;
            if (a.match) return -1;
            if (b.match) return 1;
            return 0;
          });
      }
    }
  }

  const filterForm = (
    <FilterForm q={q} location={location} posted={posted} remoteOnly={remoteOnly} fresherOnly={fresherOnly} />
  );

  const content = (
    <div className="flex flex-col gap-6 px-6 py-8 sm:px-10">
      {usingSampleData && <SampleDataBanner />}

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Jobs</h1>
        <p className="mt-1 text-muted-foreground">
          From company career pages only — Greenhouse, Lever and Ashby.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="hidden lg:block">{filterForm}</div>

        <details className="group rounded-xl bg-card shadow-soft lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal className="size-4" /> Filters
          </summary>
          <div className="border-t border-border/60 p-4 pt-4">{filterForm}</div>
        </details>

        <div className="flex flex-col gap-4">
          {loadError ? (
            <p className="text-muted-foreground">{loadError}</p>
          ) : jobs.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl bg-card py-16 text-center shadow-soft">
              <SearchX className="size-8 text-muted-foreground" />
              <p className="font-medium">No jobs match those filters</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Try widening your search, or check back after the next sync.
              </p>
              <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/jobs" />}>
                Clear filters
              </Button>
            </div>
          ) : (
            jobs.map((job) => <JobCard key={job.id} job={job} />)
          )}
        </div>
      </div>
    </div>
  );

  if (claims || usingSampleData) {
    return (
      <AppShell userEmail={claims?.email ?? "preview@jobsathi.dev"}>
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
        <nav className="flex items-center gap-2">
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/login" />}>
            Log in
          </Button>
          <Button size="sm" nativeButton={false} render={<Link href="/signup" />}>
            Sign up
          </Button>
        </nav>
      </header>
      {content}
    </div>
  );
}
