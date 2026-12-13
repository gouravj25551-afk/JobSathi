"use server";

import { revalidatePath } from "next/cache";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { extractTextFromPdf } from "@/lib/resume/extract-text";
import { structureResumeFromText } from "@/lib/ai";
import {
  StructuredResumeSchema,
  type StructuredResume,
} from "@/lib/resume/schema";
import { checkAndRecordRateLimit } from "@/lib/rate-limit";

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export type UploadActionState = { error?: string; success?: boolean };

export async function uploadResumeAction(
  _prev: UploadActionState,
  formData: FormData
): Promise<UploadActionState> {
  const claims = await getAuthClaims();
  if (!claims) return { error: "Your session expired. Please log in again." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose a PDF file to upload." };
  }
  if (file.type !== "application/pdf") {
    return { error: "Only PDF files are supported." };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { error: "That file is too big — please keep it under 2 MB." };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const supabase = await createClient();
  const filePath = `${claims.userId}/resume.pdf`;

  const { error: uploadError } = await supabase.storage
    .from("resumes")
    .upload(filePath, bytes, { contentType: "application/pdf", upsert: true });

  if (uploadError) {
    console.error("uploadResumeAction (storage):", uploadError);
    return { error: "Couldn't upload your file. Please try again." };
  }

  let rawText: string;
  try {
    rawText = await extractTextFromPdf(bytes);
  } catch (error) {
    console.error("uploadResumeAction (extract):", error);
    return {
      error:
        "We couldn't read text from that PDF. Make sure it's a text-based PDF, not a scanned image.",
    };
  }

  if (!rawText || rawText.trim().length < 20) {
    return {
      error:
        "That PDF doesn't seem to have readable text in it. Try exporting it differently.",
    };
  }

  const rateLimit = await checkAndRecordRateLimit(claims.userId, "resume-structure");
  if (!rateLimit.allowed) return { error: rateLimit.error };

  let structured: StructuredResume;
  try {
    structured = await structureResumeFromText(rawText);
  } catch (error) {
    console.error("uploadResumeAction (ai):", error);
    return {
      error:
        "The AI couldn't structure your resume right now. Your file was saved — please try again in a moment.",
    };
  }

  const { data: existing } = await supabase
    .from("resumes")
    .select("id")
    .eq("user_id", claims.userId)
    .eq("is_primary", true)
    .maybeSingle();

  const row = {
    user_id: claims.userId,
    file_path: filePath,
    raw_text: rawText,
    structured_json: structured,
    is_primary: true,
  };

  const { error: dbError } = existing
    ? await supabase.from("resumes").update(row).eq("id", existing.id)
    : await supabase.from("resumes").insert(row);

  if (dbError) {
    console.error("uploadResumeAction (db):", dbError);
    return { error: "Couldn't save your resume. Please try again." };
  }

  revalidatePath("/resume");
  revalidatePath("/dashboard");
  return { success: true };
}

export type SaveStructuredState = { error?: string; success?: boolean };

export async function saveStructuredResumeAction(
  structured: StructuredResume
): Promise<SaveStructuredState> {
  const claims = await getAuthClaims();
  if (!claims) return { error: "Your session expired. Please log in again." };

  const parsed = StructuredResumeSchema.safeParse(structured);
  if (!parsed.success) {
    return { error: "That doesn't look right — please check your edits." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("resumes")
    .update({ structured_json: parsed.data })
    .eq("user_id", claims.userId)
    .eq("is_primary", true);

  if (error) {
    console.error("saveStructuredResumeAction:", error);
    return { error: "Couldn't save your edits. Please try again." };
  }

  revalidatePath("/resume");
  return { success: true };
}
