import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { getDisplayName } from "@/lib/profile/get-display-name";
import { EMPTY_TRUTH_CHECK, type TruthCheckStatus } from "@/lib/application/schema";
import { isDevSampleMode, SAMPLE_PROFILE, SAMPLE_APPLICATION_DETAIL } from "@/lib/dev/sample-data";
import { SampleDataBanner } from "@/components/dev/sample-banner";
import { AppShell } from "@/components/app-shell";
import { ApplicationForm } from "./application-form";

export default async function ApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const claims = await getAuthClaims();
  const sample = !claims && isDevSampleMode ? SAMPLE_APPLICATION_DETAIL[id as keyof typeof SAMPLE_APPLICATION_DETAIL] : undefined;

  if (!claims && !sample) notFound();

  let jobTitle: string;
  let companyName: string;
  let tailoredResume;
  let coverLetter: string;
  let screeningAnswers;
  let truthCheck;
  let truthCheckStatus: TruthCheckStatus;
  let initialStatus;
  let userName: string = SAMPLE_PROFILE.fullName;

  if (sample) {
    jobTitle = sample.jobTitle;
    companyName = sample.companyName;
    tailoredResume = sample.content.tailoredResume;
    coverLetter = sample.content.coverLetter;
    screeningAnswers = sample.content.screeningAnswers;
    truthCheck = sample.truthCheck;
    truthCheckStatus = sample.truthCheckStatus;
    initialStatus = sample.status;
  } else {
    const supabase = await createClient();
    userName = await getDisplayName(supabase, claims!.userId, claims!.email);
    const { data: application } = await supabase
      .from("applications")
      .select(
        "id, job_id, tailored_resume, cover_letter, screening_answers, truth_check, truth_check_status, status"
      )
      .eq("id", id)
      .eq("user_id", claims!.userId)
      .single();

    if (!application) notFound();

    const { data: job } = await supabase
      .from("jobs")
      .select("title, company_name, url")
      .eq("id", application.job_id)
      .single();

    jobTitle = job?.title ?? "Job";
    companyName = job?.company_name ?? "";
    tailoredResume = application.tailored_resume;
    coverLetter = application.cover_letter;
    screeningAnswers = application.screening_answers;
    truthCheck = application.truth_check ?? EMPTY_TRUTH_CHECK;
    truthCheckStatus = application.truth_check_status ?? "not_checked";
    initialStatus = application.status;
  }

  return (
    <AppShell userEmail={claims?.email ?? "preview@jobsathi.dev"} userName={userName}>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-6 py-8 sm:px-10">
        {sample && <SampleDataBanner />}

        <div>
          <Link href="/applications" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="size-4" /> Back to tracker
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{jobTitle}</h1>
          <p className="mt-1 text-muted-foreground">{companyName}</p>
        </div>

        <ApplicationForm
          applicationId={id}
          initialResume={tailoredResume}
          initialCoverLetter={coverLetter}
          initialScreeningAnswers={screeningAnswers}
          truthCheck={truthCheck}
          truthCheckStatus={truthCheckStatus}
          initialStatus={initialStatus}
          readOnly={Boolean(sample)}
        />
      </div>
    </AppShell>
  );
}
