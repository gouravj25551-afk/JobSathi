"use server";

import { revalidatePath } from "next/cache";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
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
