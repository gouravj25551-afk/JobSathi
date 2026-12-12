import Link from "next/link";
import {
  createClient,
  getAuthClaims,
  supabaseNotConfiguredError,
} from "@/lib/supabase/server";
import { getOrScoreMatches } from "@/lib/match/score-batch";
import { JobCard, type JobRow } from "./job-card";

export const instant = false; // reads searchParams every request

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
  let jobs: JobRow[] = [];
  let loadError: string | null = configError;

  if (!configError) {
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

    const claims = await getAuthClaims();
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

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-8 sm:px-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Jobs</h1>
          <p className="mt-1 text-muted-foreground">
            From company career pages only — Greenhouse, Lever and Ashby.
          </p>
        </div>

        <form className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-center">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search title or company"
            className="h-9 flex-1 min-w-40 rounded-md border bg-transparent px-3 text-sm"
          />
          <input
            type="text"
            name="location"
            defaultValue={location}
            placeholder="Location"
            className="h-9 w-40 rounded-md border bg-transparent px-3 text-sm"
          />
          <select
            name="posted"
            defaultValue={posted}
            className="h-9 rounded-md border bg-transparent px-2 text-sm"
          >
            {POSTED_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="remote" defaultChecked={remoteOnly} />
            Remote only
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="fresher" defaultChecked={fresherOnly} />
            Fresher-friendly only
          </label>
          <button
            type="submit"
            className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Filter
          </button>
        </form>

        {loadError ? (
          <p className="text-muted-foreground">{loadError}</p>
        ) : jobs.length === 0 ? (
          <p className="text-muted-foreground">
            No jobs match those filters yet. Try widening your search, or
            check back after the next sync.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
