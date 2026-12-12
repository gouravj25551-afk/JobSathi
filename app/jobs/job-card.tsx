import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

const SHOULD_APPLY_LABEL: Record<JobMatch["shouldApply"], string> = {
  yes: "Should apply",
  maybe: "Maybe apply",
  no: "Lower priority",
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

export function JobCard({ job }: { job: JobRow }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              <Link href={`/jobs/${job.id}`} className="hover:underline">
                {job.title}
              </Link>
            </CardTitle>
            <CardDescription>
              {job.company_name} · {job.location || "Location not listed"}
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<a href={job.url} target="_blank" rel="noopener noreferrer" />}
          >
            Original posting <ExternalLink />
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {job.is_fresher_friendly && <Badge>Fresher-friendly</Badge>}
          {job.is_remote && <Badge variant="secondary">Remote</Badge>}
          <span className="text-xs text-muted-foreground">
            Posted {timeAgo(job.posted_at)}
          </span>
        </div>

        {job.match && (
          <div className="mt-3 flex flex-col gap-2 rounded-lg border bg-muted/30 p-3">
            <div className="flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${job.match.score}%` }}
                />
              </div>
              <span className="text-sm font-medium">{job.match.score}%</span>
              <Badge
                variant={job.match.shouldApply === "no" ? "outline" : "default"}
              >
                {SHOULD_APPLY_LABEL[job.match.shouldApply]}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{job.match.reason}</p>
            {job.match.matchingSkills.length > 0 && (
              <p className="text-xs">
                <span className="text-muted-foreground">You match: </span>
                {job.match.matchingSkills.join(", ")}
              </p>
            )}
            {job.match.missingSkills.length > 0 && (
              <p className="text-xs">
                <span className="text-muted-foreground">Missing: </span>
                {job.match.missingSkills.join(", ")}
              </p>
            )}
          </div>
        )}
      </CardHeader>
    </Card>
  );
}
