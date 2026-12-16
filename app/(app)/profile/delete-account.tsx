"use client";

import { useState, useTransition } from "react";
import { TriangleAlert } from "lucide-react";
import { deleteAccountAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function DeleteAccount() {
  const [confirmText, setConfirmText] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteAccountAction();
      if (result?.error) setError(result.error);
    });
  }

  return (
    <section className="mt-10 flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive-subtle/40 p-5">
      <h2 className="flex items-center gap-2 font-medium text-destructive">
        <TriangleAlert className="size-4" /> Danger zone
      </h2>
      <p className="text-sm text-muted-foreground">
        Permanently deletes your account, profile, resume, and every
        application and note you&apos;ve created. This cannot be undone.
      </p>

      <div className="flex flex-col gap-2 sm:max-w-xs">
        <Label htmlFor="confirm-delete">
          Type <strong>DELETE</strong> to confirm
        </Label>
        <Input
          id="confirm-delete"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
        />
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button
        variant="destructive"
        className="w-fit"
        disabled={confirmText !== "DELETE" || isPending}
        onClick={handleDelete}
      >
        {isPending ? "Deleting…" : "Delete my account and data"}
      </Button>
    </section>
  );
}
