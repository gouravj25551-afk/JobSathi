import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import type { JobMatch } from "@/lib/match/score-batch";

export type JobRow = {
  id: string;
  company_name: string;
  title: string;
  location: string;
  is_remote: boolean;
  is_fresher_friendly: boolean;
  url: string;
  posted_at: string | null;
  match?: JobMatch | null;
};

function timeAgo(iso: string | null) {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

// The whole card is clickable (a single stretched <Link> layered behind
// everything via position:absolute+inset-0) rather than just the title, so
// tapping anywhere opens the job detail page. The "Original posting"
// button is lifted above it with `relative z-10` so it stays independently
// clickable — without that it'd be unreachable, since an absolutely
// positioned sibling with the default z-index paints above static in-flow
// content regardless of DOM order.
export function JobCard({ job }: { job: JobRow }) {
  return (
    <Card className="relative transition-shadow hover:shadow-soft-lg">
      <Link
        href={`/jobs/${job.id}`}
        className="absolute inset-0 rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label={`${job.title} at ${job.company_name}`}
      />
      <CardContent className="flex items-start gap-4">
        <div
          className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-base font-semibold text-accent-foreground"
          aria-hidden
        >
          {job.company_name[0]?.toUpperCase() ?? "?"}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium">{job.title}</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                {job.company_name}
                {job.location && (
                  <>
                    <span aria-hidden>·</span>
                    <MapPin className="size-3" /> {job.location}
                  </>
                )}
              </p>
            </div>

            {job.match && (
              <ProgressRing value={job.match.score} tone="auto" size={44} strokeWidth={4} className="shrink-0">
                <span className="text-xs font-semibold">{job.match.score}</span>
              </ProgressRing>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {job.is_fresher_friendly && (
              <Badge className="bg-warm-subtle text-warm-subtle-foreground">Fresher-friendly</Badge>
            )}
            {job.is_remote && <Badge variant="secondary">Remote</Badge>}
            <span className="text-xs text-muted-foreground">Posted {timeAgo(job.posted_at)}</span>
          </div>

          {job.match && (
            <p className="mt-2 text-sm text-muted-foreground">{job.match.reason}</p>
          )}

          <Button
            size="sm"
            variant="outline"
            className="relative z-10 mt-3"
            nativeButton={false}
            render={<a href={job.url} target="_blank" rel="noopener noreferrer" />}
          >
            Original posting <ExternalLink />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
