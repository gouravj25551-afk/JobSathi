"use server";

import { revalidatePath } from "next/cache";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { StructuredResumeSchema, type StructuredResume } from "@/lib/resume/schema";
import { ScreeningAnswersSchema, type ScreeningAnswers } from "@/lib/application/schema";
import { updateApplicationStatusAction, type ActionResult } from "../actions";

export type SaveApplicationState = { error?: string; success?: boolean };

export async function saveApplicationAction(
  applicationId: string,
  updates: {
    tailoredResume: StructuredResume;
    coverLetter: string;
    screeningAnswers: ScreeningAnswers;
  }
): Promise<SaveApplicationState> {
  const claims = await getAuthClaims();
  if (!claims) return { error: "Your session expired. Please log in again." };

  const tailoredResume = StructuredResumeSchema.safeParse(updates.tailoredResume);
  const screeningAnswers = ScreeningAnswersSchema.safeParse(updates.screeningAnswers);
  if (!tailoredResume.success || !screeningAnswers.success) {
    return { error: "That doesn't look right — please check your edits." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("applications")
    .update({
      tailored_resume: tailoredResume.data,
      cover_letter: updates.coverLetter,
      screening_answers: screeningAnswers.data,
    })
    .eq("id", applicationId)
    .eq("user_id", claims.userId);

  if (error) {
    console.error("saveApplicationAction:", error);
    return { error: "Couldn't save your edits. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function markAsAppliedAction(applicationId: string): Promise<ActionResult> {
  const result = await updateApplicationStatusAction(applicationId, "applied");
  if (result.success) revalidatePath(`/applications/${applicationId}`);
  return result;
}
