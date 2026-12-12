"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { updateApplicationStatusAction, updateApplicationNotesAction } from "./actions";
import { APPLICATION_STATUSES, STATUS_LABELS, type ApplicationStatus } from "@/lib/application/status";
import { Card } from "@/components/ui/card";

export type BoardApplication = {
  id: string;
  status: ApplicationStatus;
  notes: string;
  jobTitle: string;
  companyName: string;
};

function NotesField({ application }: { application: BoardApplication }) {
  const [notes, setNotes] = useState(application.notes);
  const [, startTransition] = useTransition();

  return (
    <textarea
      value={notes}
      placeholder="Notes…"
      className="mt-2 min-h-12 w-full resize-none rounded-md border bg-transparent px-2 py-1 text-xs"
      onChange={(e) => setNotes(e.target.value)}
      onBlur={() => {
        if (notes !== application.notes) {
          startTransition(() => {
            updateApplicationNotesAction(application.id, notes);
          });
        }
      }}
    />
  );
}

export function Board({
  initialApplications,
}: {
  initialApplications: BoardApplication[];
}) {
  const [applications, setApplications] = useState(initialApplications);
  const [, startTransition] = useTransition();
  const [dragOverStatus, setDragOverStatus] = useState<ApplicationStatus | null>(null);

  function moveApplication(id: string, status: ApplicationStatus) {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app))
    );
    startTransition(async () => {
      const res = await updateApplicationStatusAction(id, status);
      if (res.error) {
        // Revert on failure — the server didn't accept the move.
        setApplications((prev) =>
          prev.map((app) =>
            app.id === id
              ? { ...app, status: initialApplications.find((a) => a.id === id)!.status }
              : app
          )
        );
      }
    });
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {APPLICATION_STATUSES.map((status) => {
        const columnApps = applications.filter((app) => app.status === status);
        return (
          <div
            key={status}
            className={`flex w-64 shrink-0 flex-col gap-3 rounded-xl border p-3 ${
              dragOverStatus === status ? "bg-accent/40" : "bg-muted/20"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverStatus(status);
            }}
            onDragLeave={() => setDragOverStatus(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverStatus(null);
              const id = e.dataTransfer.getData("text/application-id");
              if (id) moveApplication(id, status);
            }}
          >
            <h2 className="text-sm font-medium">
              {STATUS_LABELS[status]}{" "}
              <span className="text-muted-foreground">({columnApps.length})</span>
            </h2>

            {columnApps.map((app) => (
              <Card
                key={app.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/application-id", app.id);
                }}
                className="cursor-grab p-3 active:cursor-grabbing"
              >
                <Link
                  href={`/applications/${app.id}`}
                  className="text-sm font-medium hover:underline"
                >
                  {app.jobTitle}
                </Link>
                <p className="text-xs text-muted-foreground">{app.companyName}</p>
                <NotesField application={app} />
              </Card>
            ))}
          </div>
        );
      })}
    </div>
  );
}
