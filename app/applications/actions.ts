"use server";

import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/application/status";

export type ActionResult = { error?: string; success?: boolean };

export async function updateApplicationStatusAction(
  applicationId: string,
  status: ApplicationStatus
): Promise<ActionResult> {
  if (!APPLICATION_STATUSES.includes(status)) {
    return { error: "Not a valid status." };
  }

  const claims = await getAuthClaims();
  if (!claims) return { error: "Your session expired. Please log in again." };

  const supabase = await createClient();

  // Only stamp applied_at the first time a card reaches "applied" — moving
  // it onward to interview/offer/rejected (or back) shouldn't erase when it
  // was actually applied to.
  const { data: existing } = await supabase
    .from("applications")
    .select("applied_at")
    .eq("id", applicationId)
    .eq("user_id", claims.userId)
    .single();

  const updates: { status: ApplicationStatus; applied_at?: string } = { status };
  if (status === "applied" && !existing?.applied_at) {
    updates.applied_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("applications")
    .update(updates)
    .eq("id", applicationId)
    .eq("user_id", claims.userId);

  if (error) {
    console.error("updateApplicationStatusAction:", error);
    return { error: "Couldn't update status. Please try again." };
  }

  return { success: true };
}

export async function updateApplicationNotesAction(
  applicationId: string,
  notes: string
): Promise<ActionResult> {
  const claims = await getAuthClaims();
  if (!claims) return { error: "Your session expired. Please log in again." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("applications")
    .update({ notes })
    .eq("id", applicationId)
    .eq("user_id", claims.userId);

  if (error) {
    console.error("updateApplicationNotesAction:", error);
    return { error: "Couldn't save your note. Please try again." };
  }

  return { success: true };
}
