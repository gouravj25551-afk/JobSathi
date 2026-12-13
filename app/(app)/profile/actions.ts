"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ProfileFormSchema } from "@/lib/profile/schema";

export type ProfileActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function saveProfileAction(
  _prev: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const claims = await getAuthClaims();
  if (!claims) return { error: "Your session expired. Please log in again." };

  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    college: String(formData.get("college") ?? ""),
    degree: String(formData.get("degree") ?? ""),
    graduationYear: String(formData.get("graduationYear") ?? ""),
    city: String(formData.get("city") ?? ""),
    linkedinUrl: String(formData.get("linkedinUrl") ?? ""),
    githubUrl: String(formData.get("githubUrl") ?? ""),
    portfolioUrl: String(formData.get("portfolioUrl") ?? ""),
  };

  const parsed = ProfileFormSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  const values = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: values.fullName,
      phone: values.phone,
      email: values.email,
      college: values.college || null,
      degree: values.degree || null,
      graduation_year: values.graduationYear
        ? Number(values.graduationYear)
        : null,
      city: values.city || null,
      linkedin_url: values.linkedinUrl || null,
      github_url: values.githubUrl || null,
      portfolio_url: values.portfolioUrl || null,
    })
    .eq("id", claims.userId);

  if (error) {
    console.error("saveProfileAction:", error);
    return { error: "Couldn't save your profile. Please try again." };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { success: true };
}

export type DeleteAccountState = { error?: string };

// Permanently deletes the signed-in user's account and every row that
// references it. profiles/resumes/applications/job_matches/ai_rate_limits
// all have `on delete cascade` to auth.users, so deleting the auth user
// wipes all of them in one step — we only need to separately delete their
// resume file in storage (not covered by SQL foreign keys) and the auth
// user itself, both of which require the service-role admin client since a
// user can't delete their own auth.users row through the normal client.
export async function deleteAccountAction(): Promise<DeleteAccountState> {
  const claims = await getAuthClaims();
  if (!claims) redirect("/login");

  const admin = createAdminClient();

  const { error: storageError } = await admin.storage
    .from("resumes")
    .remove([`${claims.userId}/resume.pdf`]);
  if (storageError) {
    console.error("deleteAccountAction (storage):", storageError);
    // Not fatal — proceed with deleting the account regardless.
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(claims.userId);
  if (deleteError) {
    console.error("deleteAccountAction (auth):", deleteError);
    return { error: "Couldn't delete your account. Please try again." };
  }

  const supabase = await createClient();
  await supabase.auth.signOut();

  redirect("/");
}
