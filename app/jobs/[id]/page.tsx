import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import {
  createClient,
  getAuthClaims,
  supabaseNotConfiguredError,
} from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { getMonthlyApplicationUsage } from "@/lib/application/quota";
import { PrepareButton } from "./prepare-button";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const configError = supabaseNotConfiguredError();

  if (configError) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-muted-foreground">{configError}</p>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: job } = await supabase
    .from("jobs")
    .select(
      "id, company_name, title, location, is_remote, description_html, url"
    )
    .eq("id", id)
    .single();

  if (!job) notFound();

  const claims = await getAuthClaims();
  let existingApplicationId: string | null = null;
  let usage: { used: number; limit: number } | null = null;

  if (claims) {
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
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Job<span className="text-primary">Sathi</span>
        </Link>
        <Link href="/jobs" className="text-sm hover:underline">
          Back to jobs
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8 sm:px-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{job.title}</h1>
          <p className="mt-1 text-muted-foreground">
            {job.company_name} · {job.location || "Location not listed"}
            {job.is_remote ? " · Remote" : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={job.url} target="_blank" rel="noopener noreferrer" />}
          >
            View original posting <ExternalLink />
          </Button>

          {existingApplicationId ? (
            <Button
              nativeButton={false}
              render={<Link href={`/applications/${existingApplicationId}`} />}
            >
              View your prepared application
            </Button>
          ) : (
            <PrepareButton jobId={job.id} />
          )}
        </div>

        {usage && (
          <p className="text-xs text-muted-foreground">
            {usage.used} of {usage.limit} free prepared applications used
            this month.
          </p>
        )}

        {/* Safe: description_html was sanitized by lib/ats/clean-html.ts
            before being stored, at ingestion time — not raw third-party
            HTML being rendered here. */}
        <div
          className="prose prose-sm max-w-none text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: job.description_html }}
        />
      </main>
    </div>
  );
}
