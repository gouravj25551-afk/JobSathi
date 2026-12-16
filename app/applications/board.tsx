"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { X, ExternalLink } from "lucide-react";
import { updateApplicationStatusAction, updateApplicationNotesAction } from "./actions";
import { APPLICATION_STATUSES, STATUS_LABELS, type ApplicationStatus } from "@/lib/application/status";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export type BoardApplication = {
  id: string;
  status: ApplicationStatus;
  notes: string;
  jobTitle: string;
  companyName: string;
};

const STATUS_DOT: Record<ApplicationStatus, string> = {
  saved: "bg-muted-foreground",
  preparing: "bg-warm",
  applied: "bg-accent-foreground",
  interview: "bg-primary",
  offer: "bg-success",
  rejected: "bg-destructive",
};

export function Board({
  initialApplications,
}: {
  initialApplications: BoardApplication[];
}) {
  const [applications, setApplications] = useState(initialApplications);
  const [dragOverStatus, setDragOverStatus] = useState<ApplicationStatus | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileStatus, setMobileStatus] = useState<ApplicationStatus>("saved");

  function moveApplication(id: string, status: ApplicationStatus) {
    const previousStatus = applications.find((a) => a.id === id)?.status;
    setApplications((prev) => prev.map((app) => (app.id === id ? { ...app, status } : app)));
    updateApplicationStatusAction(id, status).then((res) => {
      if (res.error && previousStatus) {
        setApplications((prev) =>
          prev.map((app) => (app.id === id ? { ...app, status: previousStatus } : app))
        );
      }
    });
  }

  const activeApp = applications.find((a) => a.id === activeId) ?? null;

  return (
    <div className="flex flex-col gap-4">
      {/* Mobile: stages become tabs instead of a horizontally-scrolling board. */}
      <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {APPLICATION_STATUSES.map((status) => {
          const count = applications.filter((a) => a.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setMobileStatus(status)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${
                mobileStatus === status
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <span className={`size-1.5 rounded-full ${STATUS_DOT[status]}`} />
              {STATUS_LABELS[status]} ({count})
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-3 lg:hidden">
        {applications.filter((a) => a.status === mobileStatus).length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Nothing in this stage yet.</p>
        ) : (
          applications
            .filter((a) => a.status === mobileStatus)
            .map((app) => (
              <BoardCard key={app.id} app={app} onOpen={() => setActiveId(app.id)} />
            ))
        )}
      </div>

      {/* Desktop: full kanban with native drag-and-drop. */}
      <div className="hidden gap-4 overflow-x-auto pb-4 lg:flex">
        {APPLICATION_STATUSES.map((status) => {
          const columnApps = applications.filter((app) => app.status === status);
          return (
            <div
              key={status}
              className={`flex w-64 shrink-0 flex-col gap-3 rounded-xl p-3 transition-colors ${
                dragOverStatus === status ? "bg-accent/50 ring-2 ring-primary/30" : "bg-muted/30"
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
              <h2 className="flex items-center gap-2 px-1 text-sm font-medium">
                <span className={`size-2 rounded-full ${STATUS_DOT[status]}`} />
                {STATUS_LABELS[status]}
                <span className="text-muted-foreground">({columnApps.length})</span>
              </h2>

              {columnApps.map((app) => (
                <div
                  key={app.id}
                  draggable
                  onDragStart={(e) => {
                    setDraggingId(app.id);
                    e.dataTransfer.setData("text/application-id", app.id);
                  }}
                  onDragEnd={() => setDraggingId(null)}
                  className={`transition-all ${draggingId === app.id ? "scale-95 opacity-50" : ""}`}
                >
                  <BoardCard app={app} onOpen={() => setActiveId(app.id)} draggable />
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {activeApp && (
        <ApplicationDrawer
          app={activeApp}
          onClose={() => setActiveId(null)}
          onMove={(status) => {
            moveApplication(activeApp.id, status);
            setActiveId(null);
          }}
        />
      )}
    </div>
  );
}

function BoardCard({
  app,
  onOpen,
  draggable,
}: {
  app: BoardApplication;
  onOpen: () => void;
  draggable?: boolean;
}) {
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className={`p-3 text-left transition-shadow hover:shadow-soft-lg ${
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
      }`}
    >
      <p className="text-sm font-medium">{app.jobTitle}</p>
      <p className="text-xs text-muted-foreground">{app.companyName}</p>
      {app.notes && (
        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{app.notes}</p>
      )}
    </Card>
  );
}

function ApplicationDrawer({
  app,
  onClose,
  onMove,
}: {
  app: BoardApplication;
  onClose: () => void;
  onMove: (status: ApplicationStatus) => void;
}) {
  const [notes, setNotes] = useState(app.notes);
  const [, startTransition] = useTransition();

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-foreground/20 animate-fade-in" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-sm flex-col gap-5 bg-card p-5 shadow-soft-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-medium">{app.jobTitle}</h2>
            <p className="text-sm text-muted-foreground">{app.companyName}</p>
          </div>
          <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
            <X />
          </Button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="drawer-status" className="text-xs font-medium text-muted-foreground">
            Stage
          </label>
          <select
            id="drawer-status"
            defaultValue={app.status}
            onChange={(e) => onMove(e.target.value as ApplicationStatus)}
            className="h-9 rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor="drawer-notes" className="text-xs font-medium text-muted-foreground">
            Notes
          </label>
          <textarea
            id="drawer-notes"
            value={notes}
            placeholder="Add a note…"
            className="min-h-32 w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => {
              if (notes !== app.notes) {
                startTransition(() => {
                  updateApplicationNotesAction(app.id, notes);
                });
              }
            }}
          />
        </div>

        <Button variant="outline" nativeButton={false} render={<Link href={`/applications/${app.id}`} />}>
          View full application <ExternalLink />
        </Button>
      </div>
    </div>
  );
}
