"use server";

import { redirect } from "next/navigation";
import {
  createClient,
  getAuthClaims,
  supabaseNotConfiguredError,
} from "@/lib/supabase/server";
import { prepareApplication, runTruthCheck } from "@/lib/ai";
import { stripHtmlToText } from "@/lib/ats/clean-html";
import { EMPTY_STRUCTURED_RESUME } from "@/lib/resume/schema";
import { EMPTY_TRUTH_CHECK, deriveTruthCheckStatus } from "@/lib/application/schema";
import { getMonthlyApplicationUsage } from "@/lib/application/quota";
import { checkAndRecordRateLimit } from "@/lib/rate-limit";

export type PrepareActionState = { error?: string };

export async function prepareApplicationAction(
  jobId: string,
  _prev: PrepareActionState
): Promise<PrepareActionState> {
  const configError = supabaseNotConfiguredError();
  if (configError) return { error: configError };

  const claims = await getAuthClaims();
  if (!claims) redirect(`/login?next=/jobs/${jobId}`);

  const supabase = await createClient();

  const { data: resume } = await supabase
    .from("resumes")
    .select("id, structured_json")
    .eq("user_id", claims.userId)
    .eq("is_primary", true)
    .maybeSingle();

  if (!resume) {
    return {
      error: "Upload your resume first — we need it to prepare a tailored application.",
    };
  }

  const { data: job } = await supabase
    .from("jobs")
    .select("id, title, company_name, description_html")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "This job couldn't be found." };

  const { data: existingApplication } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", claims.userId)
    .eq("job_id", job.id)
    .maybeSingle();

  if (!existingApplication) {
    const usage = await getMonthlyApplicationUsage(supabase, claims.userId);
    if (usage.used >= usage.limit) {
      return {
        error: `You've used all ${usage.limit} free prepared applications this month. It resets on the 1st — or re-prepare one you've already started anytime.`,
      };
    }
  }

  const rateLimit = await checkAndRecordRateLimit(claims.userId, "prepare-application");
  if (!rateLimit.allowed) return { error: rateLimit.error };

  const sourceResume = resume.structured_json ?? EMPTY_STRUCTURED_RESUME;

  let content;
  try {
    content = await prepareApplication(sourceResume, {
      title: job.title,
      companyName: job.company_name,
      descriptionText: stripHtmlToText(job.description_html ?? ""),
    });
  } catch (error) {
    console.error("prepareApplicationAction (generate):", error);
    return { error: "Couldn't prepare your application right now. Please try again." };
  }

  // Hard rule: every AI-written application goes through a truth check. If
  // the check itself can't run (AI unavailable, rate limited, etc.) we must
  // NOT save that as "nothing flagged" — a silent pass looks identical to a
  // real one. Record 'not_checked' instead, so the UI can show an explicit
  // warning rather than a false all-clear.
  let truthCheck;
  let truthCheckStatus: "passed" | "flagged" | "not_checked";
  try {
    truthCheck = await runTruthCheck(content, sourceResume);
    truthCheckStatus = deriveTruthCheckStatus(truthCheck);
  } catch (error) {
    console.error("prepareApplicationAction (truth check):", error);
    truthCheck = EMPTY_TRUTH_CHECK;
    truthCheckStatus = "not_checked";
  }

  const { data: application, error: dbError } = await supabase
    .from("applications")
    .upsert(
      {
        user_id: claims.userId,
        job_id: job.id,
        resume_id: resume.id,
        tailored_resume: content.tailoredResume,
        cover_letter: content.coverLetter,
        screening_answers: content.screeningAnswers,
        truth_check: truthCheck,
        truth_check_status: truthCheckStatus,
      },
      { onConflict: "user_id,job_id" }
    )
    .select("id")
    .single();

  if (dbError || !application) {
    console.error("prepareApplicationAction (db):", dbError);
    return { error: "Couldn't save your application. Please try again." };
  }

  redirect(`/applications/${application.id}`);
}
