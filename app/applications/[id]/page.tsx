import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { EMPTY_TRUTH_CHECK } from "@/lib/application/schema";
import { ApplicationForm } from "./application-form";

export const instant = false;

export default async function ApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const claims = await getAuthClaims();
  if (!claims) notFound();

  const supabase = await createClient();
  const { data: application } = await supabase
    .from("applications")
    .select(
      "id, job_id, tailored_resume, cover_letter, screening_answers, truth_check, status"
    )
    .eq("id", id)
    .eq("user_id", claims.userId)
    .single();

  if (!application) notFound();

  const { data: job } = await supabase
    .from("jobs")
    .select("title, company_name, url")
    .eq("id", application.job_id)
    .single();

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Job<span className="text-primary">Sathi</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/applications" className="hover:underline">
            Tracker
          </Link>
          <Link href={`/jobs/${application.job_id}`} className="hover:underline">
            Back to job
          </Link>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8 sm:px-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Application: {job?.title ?? "Job"}
          </h1>
          <p className="mt-1 text-muted-foreground">{job?.company_name}</p>
        </div>

        <ApplicationForm
          applicationId={application.id}
          initialResume={application.tailored_resume}
          initialCoverLetter={application.cover_letter}
          initialScreeningAnswers={application.screening_answers}
          truthCheck={application.truth_check ?? EMPTY_TRUTH_CHECK}
          initialStatus={application.status}
        />
      </main>
    </div>
  );
}
