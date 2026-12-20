"use client";

import { useActionState, useEffect } from "react";
import { uploadResumeAction, type UploadActionState } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SubmitButton } from "@/components/auth/submit-button";

const initialState: UploadActionState = {};

export function UploadForm({
  hasResume,
  onUploaded,
}: {
  hasResume: boolean;
  onUploaded?: () => void;
}) {
  const [state, formAction] = useActionState(uploadResumeAction, initialState);

  // Only used by the onboarding wizard, to advance to the next step.
  useEffect(() => {
    if (state.success) onUploaded?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 rounded-xl border bg-card p-5"
    >
      <Label htmlFor="file">
        {hasResume ? "Re-upload your resume" : "Upload your resume"}
      </Label>
      <Input id="file" name="file" type="file" accept="application/pdf" required />
      <p className="text-xs text-muted-foreground">PDF only, max 2 MB.</p>

      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
      {state.success && (
        <Alert>
          <AlertDescription>
            Resume saved. Fill in the structured version below yourself for
            now — connecting your own Claude to auto-fill it is coming soon.
          </AlertDescription>
        </Alert>
      )}

      <SubmitButton>{hasResume ? "Re-upload" : "Upload"}</SubmitButton>
    </form>
  );
}
