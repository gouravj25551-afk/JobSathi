"use client";

import { useActionState } from "react";
import { prepareApplicationAction, type PrepareActionState } from "./actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SubmitButton } from "@/components/auth/submit-button";

const initialState: PrepareActionState = {};

export function PrepareButton({ jobId }: { jobId: string }) {
  const [state, formAction] = useActionState(
    prepareApplicationAction.bind(null, jobId),
    initialState
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <SubmitButton>Prepare Application</SubmitButton>
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
    </form>
  );
}
