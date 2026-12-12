"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { saveApplicationAction, markAsAppliedAction } from "./actions";
import { isTextFlagged } from "@/lib/application/highlight";
import type { StructuredResume } from "@/lib/resume/schema";
import type { ScreeningAnswers, TruthCheckResult } from "@/lib/application/schema";
import type { ApplicationStatus } from "@/lib/application/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

const FLAGGED_CLASS = "bg-yellow-100 dark:bg-yellow-900/40";

function FlaggedNote() {
  return (
    <p className="mt-1 text-xs text-yellow-700 dark:text-yellow-500">
      This may not be supported by your resume — check it before applying.
    </p>
  );
}

export function ApplicationForm({
  applicationId,
  initialResume,
  initialCoverLetter,
  initialScreeningAnswers,
  truthCheck,
  initialStatus,
}: {
  applicationId: string;
  initialResume: StructuredResume;
  initialCoverLetter: string;
  initialScreeningAnswers: ScreeningAnswers;
  truthCheck: TruthCheckResult;
  initialStatus: ApplicationStatus;
}) {
  const [resume, setResume] = useState(initialResume);
  const [coverLetter, setCoverLetter] = useState(initialCoverLetter);
  const [screeningAnswers, setScreeningAnswers] = useState(initialScreeningAnswers);
  const [status, setStatus] = useState(initialStatus);
  const [isPending, startTransition] = useTransition();
  const [isMarkingApplied, startMarkingApplied] = useTransition();
  const [result, setResult] = useState<{ error?: string; success?: boolean }>({});

  function handleSave() {
    startTransition(async () => {
      const res = await saveApplicationAction(applicationId, {
        tailoredResume: resume,
        coverLetter,
        screeningAnswers,
      });
      setResult(res);
    });
  }

  function handleMarkAsApplied() {
    startMarkingApplied(async () => {
      const res = await markAsAppliedAction(applicationId);
      if (res.success) setStatus("applied");
    });
  }

  const coverLetterFlagged = isTextFlagged(coverLetter, truthCheck.flaggedCoverLetterPhrases);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <h2 className="font-medium">Tailored resume</h2>

        {resume.projects.map((project, pIndex) => (
          <div key={pIndex} className="flex flex-col gap-2 border-t pt-4 first:border-t-0 first:pt-0">
            <p className="text-sm font-medium">
              {project.name}
              {project.tech.length > 0 && (
                <span className="font-normal text-muted-foreground"> — {project.tech.join(", ")}</span>
              )}
            </p>
            {project.bullets.map((bullet, bIndex) => {
              const flagged = isTextFlagged(bullet, truthCheck.flaggedResumeBullets);
              return (
                <div key={bIndex} className="flex items-center gap-2">
                  <Input
                    value={bullet}
                    className={flagged ? FLAGGED_CLASS : undefined}
                    onChange={(e) => {
                      const nextProjects = [...resume.projects];
                      const nextBullets = [...project.bullets];
                      nextBullets[bIndex] = e.target.value;
                      nextProjects[pIndex] = { ...project, bullets: nextBullets };
                      setResume({ ...resume, projects: nextProjects });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Remove bullet"
                    onClick={() => {
                      const nextProjects = [...resume.projects];
                      nextProjects[pIndex] = {
                        ...project,
                        bullets: project.bullets.filter((_, i) => i !== bIndex),
                      };
                      setResume({ ...resume, projects: nextProjects });
                    }}
                  >
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
              );
            })}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-fit"
              onClick={() => {
                const nextProjects = [...resume.projects];
                nextProjects[pIndex] = { ...project, bullets: [...project.bullets, ""] };
                setResume({ ...resume, projects: nextProjects });
              }}
            >
              <Plus /> Add bullet
            </Button>
          </div>
        ))}

        {resume.experience.map((exp, eIndex) => (
          <div key={eIndex} className="flex flex-col gap-2 border-t pt-4">
            <p className="text-sm font-medium">
              {exp.role}
              {exp.organization && (
                <span className="font-normal text-muted-foreground"> — {exp.organization}</span>
              )}
            </p>
            {exp.bullets.map((bullet, bIndex) => {
              const flagged = isTextFlagged(bullet, truthCheck.flaggedResumeBullets);
              return (
                <div key={bIndex} className="flex items-center gap-2">
                  <Input
                    value={bullet}
                    className={flagged ? FLAGGED_CLASS : undefined}
                    onChange={(e) => {
                      const nextExperience = [...resume.experience];
                      const nextBullets = [...exp.bullets];
                      nextBullets[bIndex] = e.target.value;
                      nextExperience[eIndex] = { ...exp, bullets: nextBullets };
                      setResume({ ...resume, experience: nextExperience });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Remove bullet"
                    onClick={() => {
                      const nextExperience = [...resume.experience];
                      nextExperience[eIndex] = {
                        ...exp,
                        bullets: exp.bullets.filter((_, i) => i !== bIndex),
                      };
                      setResume({ ...resume, experience: nextExperience });
                    }}
                  >
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
              );
            })}
          </div>
        ))}

        {truthCheck.flaggedResumeBullets.length > 0 && <FlaggedNote />}
      </section>

      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <Label htmlFor="coverLetter">Cover letter</Label>
        <textarea
          id="coverLetter"
          className={`min-h-48 w-full rounded-md border bg-transparent px-3 py-2 text-sm ${
            coverLetterFlagged ? FLAGGED_CLASS : ""
          }`}
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
        />
        {coverLetterFlagged && <FlaggedNote />}
      </section>

      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <h2 className="font-medium">Screening answers</h2>
        {(
          [
            ["whyThisCompany", "Why this company?"],
            ["noticePeriod", "Notice period"],
            ["expectedSalary", "Expected salary"],
            ["relocation", "Open to relocation?"],
          ] as const
        ).map(([key, label]) => {
          const flagged = isTextFlagged(
            screeningAnswers[key],
            truthCheck.flaggedScreeningPhrases
          );
          return (
            <div key={key} className="flex flex-col gap-2">
              <Label htmlFor={key}>{label}</Label>
              <textarea
                id={key}
                className={`min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-sm ${
                  flagged ? FLAGGED_CLASS : ""
                }`}
                value={screeningAnswers[key]}
                onChange={(e) =>
                  setScreeningAnswers({ ...screeningAnswers, [key]: e.target.value })
                }
              />
              {flagged && <FlaggedNote />}
            </div>
          );
        })}
      </section>

      {result.error && (
        <Alert variant="destructive">
          <AlertDescription>{result.error}</AlertDescription>
        </Alert>
      )}
      {result.success && (
        <Alert>
          <AlertDescription>Saved.</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving…" : "Save changes"}
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<a href={`/api/applications/${applicationId}/pdf`} />}
        >
          Download tailored resume (PDF)
        </Button>
        {status === "applied" ? (
          <span className="text-sm text-muted-foreground">
            Marked as applied — track it on your{" "}
            <Link href="/applications" className="underline">
              board
            </Link>
            .
          </span>
        ) : (
          <Button
            variant="outline"
            onClick={handleMarkAsApplied}
            disabled={isMarkingApplied}
          >
            {isMarkingApplied ? "Marking…" : "Mark as applied"}
          </Button>
        )}
      </div>
    </div>
  );
}
