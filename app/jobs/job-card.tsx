import { ExternalLink } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type JobRow = {
  id: string;
  company_name: string;
  title: string;
  location: string;
  is_remote: boolean;
  is_fresher_friendly: boolean;
  url: string;
  posted_at: string | null;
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
            <CardTitle className="text-base">{job.title}</CardTitle>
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
            View <ExternalLink />
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {job.is_fresher_friendly && <Badge>Fresher-friendly</Badge>}
          {job.is_remote && <Badge variant="secondary">Remote</Badge>}
          <span className="text-xs text-muted-foreground">
            Posted {timeAgo(job.posted_at)}
          </span>
        </div>
      </CardHeader>
    </Card>
  );
}
