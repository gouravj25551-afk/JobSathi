"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2, Copy, Check, TriangleAlert } from "lucide-react";
import { saveApplicationAction, markAsAppliedAction } from "./actions";
import { isTextFlagged } from "@/lib/application/highlight";
import type { StructuredResume } from "@/lib/resume/schema";
import type { ScreeningAnswers, TruthCheckResult, TruthCheckStatus } from "@/lib/application/schema";
import type { ApplicationStatus } from "@/lib/application/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

const FLAGGED_CLASS = "border-warm bg-warm-subtle/60 focus-visible:ring-warm/30";

function FlaggedNote() {
  return (
    <p className="mt-1 flex items-center gap-1 text-xs text-warm-subtle-foreground">
      <TriangleAlert className="size-3" /> May not be supported by your resume — check before applying.
    </p>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Copy to clipboard"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check className="text-success" /> : <Copy />}
    </Button>
  );
}

const TABS = ["resume", "cover-letter", "screening"] as const;
type Tab = (typeof TABS)[number];
const TAB_LABELS: Record<Tab, string> = {
  resume: "Resume",
  "cover-letter": "Cover letter",
  screening: "Screening answers",
};

export function ApplicationForm({
  applicationId,
  initialResume,
  initialCoverLetter,
  initialScreeningAnswers,
  truthCheck,
  truthCheckStatus,
  initialStatus,
  readOnly = false,
}: {
  applicationId: string;
  initialResume: StructuredResume;
  initialCoverLetter: string;
  initialScreeningAnswers: ScreeningAnswers;
  truthCheck: TruthCheckResult;
  truthCheckStatus: TruthCheckStatus;
  initialStatus: ApplicationStatus;
  readOnly?: boolean;
}) {
  const [tab, setTab] = useState<Tab>("resume");
  const [resume, setResume] = useState(initialResume);
  const [coverLetter, setCoverLetter] = useState(initialCoverLetter);
  const [screeningAnswers, setScreeningAnswers] = useState(initialScreeningAnswers);
  const [status, setStatus] = useState(initialStatus);
  const [isPending, startTransition] = useTransition();
  const [isMarkingApplied, startMarkingApplied] = useTransition();
  const [result, setResult] = useState<{ error?: string; success?: boolean }>({});

  const flagCount =
    truthCheck.flaggedResumeBullets.length +
    truthCheck.flaggedCoverLetterPhrases.length +
    truthCheck.flaggedScreeningPhrases.length;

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
      {truthCheckStatus === "not_checked" && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertDescription>
            <strong>The truth check didn&apos;t run</strong> for this application (the AI was
            unavailable) — nothing below has been verified against your resume. Read every
            line yourself before applying, especially the cover letter and any numbers.
          </AlertDescription>
        </Alert>
      )}
      {truthCheckStatus === "flagged" && flagCount > 0 && (
        <Alert className="border-warm/30 bg-warm-subtle/50">
          <TriangleAlert className="text-warm-subtle-foreground" />
          <AlertDescription className="text-warm-subtle-foreground">
            {flagCount} {flagCount === 1 ? "line" : "lines"} highlighted below may not be fully
            supported by your original resume — a truth check compares every AI-written line
            against what you actually uploaded. Edit or remove anything that doesn&apos;t sound
            like you before applying.
          </AlertDescription>
        </Alert>
      )}
      {truthCheckStatus === "passed" && (
        <Alert className="border-success/30 bg-success-subtle/50">
          <Check className="text-success-subtle-foreground" />
          <AlertDescription className="text-success-subtle-foreground">
            Truth-checked — every line matched what&apos;s on your real resume.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex gap-1 rounded-lg bg-muted p-1">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === t ? "bg-card text-foreground shadow-soft-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {tab === "resume" && (
        <section className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-soft">
          {resume.projects.map((project, pIndex) => (
            <div key={pIndex} className="flex flex-col gap-2 border-t border-border/60 pt-4 first:border-t-0 first:pt-0">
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
                      disabled={readOnly}
                      className={flagged ? FLAGGED_CLASS : undefined}
                      onChange={(e) => {
                        const nextProjects = [...resume.projects];
                        const nextBullets = [...project.bullets];
                        nextBullets[bIndex] = e.target.value;
                        nextProjects[pIndex] = { ...project, bullets: nextBullets };
                        setResume({ ...resume, projects: nextProjects });
                      }}
                    />
                    {!readOnly && (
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
                    )}
                  </div>
                );
              })}
              {truthCheck.flaggedResumeBullets.some((f) =>
                project.bullets.some((b) => isTextFlagged(b, [f]))
              ) && <FlaggedNote />}
              {!readOnly && (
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
              )}
            </div>
          ))}

          {resume.experience.map((exp, eIndex) => (
            <div key={eIndex} className="flex flex-col gap-2 border-t border-border/60 pt-4">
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
                      disabled={readOnly}
                      className={flagged ? FLAGGED_CLASS : undefined}
                      onChange={(e) => {
                        const nextExperience = [...resume.experience];
                        const nextBullets = [...exp.bullets];
                        nextBullets[bIndex] = e.target.value;
                        nextExperience[eIndex] = { ...exp, bullets: nextBullets };
                        setResume({ ...resume, experience: nextExperience });
                      }}
                    />
                    {!readOnly && (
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
                    )}
                  </div>
                );
              })}
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            nativeButton={false}
            render={<a href={`/api/applications/${applicationId}/pdf`} />}
            className="w-fit"
          >
            Download tailored resume (PDF)
          </Button>
        </section>
      )}

      {tab === "cover-letter" && (
        <section className="flex flex-col gap-3 rounded-xl bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <Label htmlFor="coverLetter">Cover letter</Label>
            <CopyButton text={coverLetter} />
          </div>
          <textarea
            id="coverLetter"
            disabled={readOnly}
            className={`min-h-48 w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3 ${
              coverLetterFlagged ? FLAGGED_CLASS : "border-input focus-visible:ring-ring/50"
            }`}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
          />
          {coverLetterFlagged && <FlaggedNote />}
        </section>
      )}

      {tab === "screening" && (
        <section className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-soft">
          {(
            [
              ["whyThisCompany", "Why this company?"],
              ["noticePeriod", "Notice period"],
              ["expectedSalary", "Expected salary"],
              ["relocation", "Open to relocation?"],
            ] as const
          ).map(([key, label]) => {
            const flagged = isTextFlagged(screeningAnswers[key], truthCheck.flaggedScreeningPhrases);
            return (
              <div key={key} className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor={key}>{label}</Label>
                  <CopyButton text={screeningAnswers[key]} />
                </div>
                <textarea
                  id={key}
                  disabled={readOnly}
                  className={`min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3 ${
                    flagged ? FLAGGED_CLASS : "border-input focus-visible:ring-ring/50"
                  }`}
                  value={screeningAnswers[key]}
                  onChange={(e) => setScreeningAnswers({ ...screeningAnswers, [key]: e.target.value })}
                />
                {flagged && <FlaggedNote />}
              </div>
            );
          })}
        </section>
      )}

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
        <Button onClick={handleSave} disabled={isPending || readOnly} title={readOnly ? "Preview mode — sign up to save edits" : undefined}>
          {isPending ? "Saving…" : "Save changes"}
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
            disabled={isMarkingApplied || readOnly}
            title={readOnly ? "Preview mode — sign up to track applications" : undefined}
          >
            {isMarkingApplied ? "Marking…" : "Mark as applied"}
          </Button>
        )}
      </div>
    </div>
  );
}
