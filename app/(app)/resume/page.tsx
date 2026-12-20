import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { EMPTY_STRUCTURED_RESUME } from "@/lib/resume/schema";
import { isDevSampleMode, SAMPLE_RESUME } from "@/lib/dev/sample-data";
import { SampleDataBanner } from "@/components/dev/sample-banner";
import { UploadForm } from "./upload-form";
import { StructuredResumeForm } from "./structured-resume-form";

export default async function ResumePage() {
  const claims = await getAuthClaims();
  const usingSampleData = !claims && isDevSampleMode;
  if (!claims && !usingSampleData) return null;

  const resume = usingSampleData
    ? { structured_json: SAMPLE_RESUME, updated_at: new Date().toISOString() }
    : await (async () => {
        const supabase = await createClient();
        const { data } = await supabase
          .from("resumes")
          .select("structured_json, updated_at")
          .eq("user_id", claims!.userId)
          .eq("is_primary", true)
          .maybeSingle();
        return data;
      })();

  return (
    <div className="flex flex-col gap-6 px-6 py-8 sm:px-10">
      {usingSampleData && <SampleDataBanner />}
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My resume</h1>
          <p className="mt-1 text-muted-foreground">
            Upload a PDF — we save it and its text right away. Fill in the
            structured version below yourself (or connect your own Claude,
            coming soon) so it&apos;s ready for every tailored application.
          </p>
        </div>

        <UploadForm hasResume={Boolean(resume)} />

        {resume && (
          <>
            <p className="text-sm text-muted-foreground">
              Last updated {new Date(resume.updated_at as string).toLocaleString("en-IN")}
            </p>
            <StructuredResumeForm
              initialValue={resume.structured_json ?? EMPTY_STRUCTURED_RESUME}
            />
          </>
        )}
      </div>
    </div>
  );
}
