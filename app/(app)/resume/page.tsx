import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { EMPTY_STRUCTURED_RESUME } from "@/lib/resume/schema";
import { UploadForm } from "./upload-form";
import { StructuredResumeForm } from "./structured-resume-form";

export default async function ResumePage() {
  const claims = await getAuthClaims();
  if (!claims) return null;

  const supabase = await createClient();

  const { data: resume } = await supabase
    .from("resumes")
    .select("structured_json, updated_at")
    .eq("user_id", claims.userId)
    .eq("is_primary", true)
    .maybeSingle();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Resume</h1>
        <p className="mt-1 text-muted-foreground">
          Upload a PDF and we&apos;ll turn it into an editable, structured
          resume — this is what every tailored application is built from.
        </p>
      </div>

      <UploadForm hasResume={Boolean(resume)} />

      {resume && (
        <>
          <p className="text-sm text-muted-foreground">
            Last updated{" "}
            {new Date(resume.updated_at as string).toLocaleString("en-IN")}
          </p>
          <StructuredResumeForm
            initialValue={resume.structured_json ?? EMPTY_STRUCTURED_RESUME}
          />
        </>
      )}
    </div>
  );
}
