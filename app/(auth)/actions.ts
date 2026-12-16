"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, supabaseNotConfiguredError } from "@/lib/supabase/server";
import { friendlyAuthError } from "@/lib/supabase/auth-errors";

export type ActionState = { error?: string; message?: string };

async function getOrigin() {
  const originHeader = (await headers()).get("origin");
  return originHeader ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export async function signUpAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please fill in both fields." };
  }

  const configError = supabaseNotConfiguredError();
  if (configError) return { error: configError };

  const supabase = await createClient();
  const origin = await getOrigin();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/confirm?next=/onboarding` },
  });

  if (error) return { error: friendlyAuthError(error) };

  return {
    message:
      "Check your email for a confirmation link to finish signing up, then come back and log in.",
  };
}

export async function logInAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please fill in both fields." };
  }

  const configError = supabaseNotConfiguredError();
  if (configError) return { error: configError };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: friendlyAuthError(error) };

  const next = String(formData.get("next") ?? "/dashboard");
  redirect(next.startsWith("/") ? next : "/dashboard");
}

export async function logOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function forgotPasswordAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Please enter your email." };

  const configError = supabaseNotConfiguredError();
  if (configError) return { error: configError };

  const supabase = await createClient();
  const origin = await getOrigin();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?next=/reset-password`,
  });

  if (error) return { error: friendlyAuthError(error) };

  return {
    message: "If an account exists for that email, a reset link has been sent.",
  };
}

export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const password = String(formData.get("password") ?? "");
  if (!password) return { error: "Please enter a new password." };

  const configError = supabaseNotConfiguredError();
  if (configError) return { error: configError };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) return { error: friendlyAuthError(error) };

  redirect("/dashboard");
}
