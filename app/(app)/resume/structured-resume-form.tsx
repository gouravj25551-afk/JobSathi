"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveStructuredResumeAction } from "./actions";
import type { StructuredResume } from "@/lib/resume/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Bullets / comma-separated skill lists are edited as plain multi-line text
// and split back into arrays on save — simplest editable shape for free-form
// lists like this.
const toLines = (items: string[]) => items.join("\n");
const fromLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const toCsv = (items: string[]) => items.join(", ");
const fromCsv = (text: string) =>
  text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

function Section({
  title,
  children,
  onAdd,
  addLabel,
}: {
  title: string;
  children: React.ReactNode;
  onAdd?: () => void;
  addLabel?: string;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">{title}</h2>
        {onAdd && (
          <Button type="button" variant="outline" size="sm" onClick={onAdd}>
            <Plus /> {addLabel}
          </Button>
        )}
      </div>
      {children}
    </section>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={onClick}
      aria-label="Remove"
    >
      <Trash2 className="text-destructive" />
    </Button>
  );
}

export function StructuredResumeForm({
  initialValue,
}: {
  initialValue: StructuredResume;
}) {
  const [value, setValue] = useState(initialValue);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ error?: string; success?: boolean }>({});

  function handleSave() {
    startTransition(async () => {
      const res = await saveStructuredResumeAction(value);
      setResult(res);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <Section title="Skills">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <Label>Languages</Label>
            <Input
              value={toCsv(value.skills.languages)}
              onChange={(e) =>
                setValue({
                  ...value,
                  skills: { ...value.skills, languages: fromCsv(e.target.value) },
                })
              }
              placeholder="Python, JavaScript"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Frameworks</Label>
            <Input
              value={toCsv(value.skills.frameworks)}
              onChange={(e) =>
                setValue({
                  ...value,
                  skills: { ...value.skills, frameworks: fromCsv(e.target.value) },
                })
              }
              placeholder="React, Next.js"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Tools</Label>
            <Input
              value={toCsv(value.skills.tools)}
              onChange={(e) =>
                setValue({
                  ...value,
                  skills: { ...value.skills, tools: fromCsv(e.target.value) },
                })
              }
              placeholder="Git, Docker"
            />
          </div>
        </div>
      </Section>

      <Section
        title="Education"
        addLabel="Add education"
        onAdd={() =>
          setValue({
            ...value,
            education: [
              ...value.education,
              {
                institution: "",
                degree: "",
                field: "",
                startYear: "",
                endYear: "",
                details: "",
              },
            ],
          })
        }
      >
        {value.education.map((edu, i) => (
          <div key={i} className="flex flex-col gap-3 border-t pt-4 first:border-t-0 first:pt-0">
            <div className="flex items-start justify-between gap-2">
              <div className="grid flex-1 gap-3 sm:grid-cols-2">
                <Input
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...value.education];
                    next[i] = { ...edu, institution: e.target.value };
                    setValue({ ...value, education: next });
                  }}
                />
                <Input
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) => {
                    const next = [...value.education];
                    next[i] = { ...edu, degree: e.target.value };
                    setValue({ ...value, education: next });
                  }}
                />
                <Input
                  placeholder="Field"
                  value={edu.field}
                  onChange={(e) => {
                    const next = [...value.education];
                    next[i] = { ...edu, field: e.target.value };
                    setValue({ ...value, education: next });
                  }}
                />
                <div className="flex gap-2">
                  <Input
                    placeholder="Start year"
                    value={edu.startYear}
                    onChange={(e) => {
                      const next = [...value.education];
                      next[i] = { ...edu, startYear: e.target.value };
                      setValue({ ...value, education: next });
                    }}
                  />
                  <Input
                    placeholder="End year"
                    value={edu.endYear}
                    onChange={(e) => {
                      const next = [...value.education];
                      next[i] = { ...edu, endYear: e.target.value };
                      setValue({ ...value, education: next });
                    }}
                  />
                </div>
              </div>
              <RemoveButton
                onClick={() =>
                  setValue({
                    ...value,
                    education: value.education.filter((_, j) => j !== i),
                  })
                }
              />
            </div>
          </div>
        ))}
        {value.education.length === 0 && (
          <p className="text-sm text-muted-foreground">No education added yet.</p>
        )}
      </Section>

      <Section
        title="Projects"
        addLabel="Add project"
        onAdd={() =>
          setValue({
            ...value,
            projects: [
              ...value.projects,
              { name: "", tech: [], bullets: [], links: [] },
            ],
          })
        }
      >
        {value.projects.map((project, i) => (
          <div key={i} className="flex flex-col gap-3 border-t pt-4 first:border-t-0 first:pt-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-1 flex-col gap-3">
                <Input
                  placeholder="Project name"
                  value={project.name}
                  onChange={(e) => {
                    const next = [...value.projects];
                    next[i] = { ...project, name: e.target.value };
                    setValue({ ...value, projects: next });
                  }}
                />
                <Input
                  placeholder="Tech (comma separated)"
                  value={toCsv(project.tech)}
                  onChange={(e) => {
                    const next = [...value.projects];
                    next[i] = { ...project, tech: fromCsv(e.target.value) };
                    setValue({ ...value, projects: next });
                  }}
                />
                <textarea
                  className="min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
                  placeholder="One bullet per line"
                  value={toLines(project.bullets)}
                  onChange={(e) => {
                    const next = [...value.projects];
                    next[i] = { ...project, bullets: fromLines(e.target.value) };
                    setValue({ ...value, projects: next });
                  }}
                />
                <Input
                  placeholder="Links (comma separated)"
                  value={toCsv(project.links)}
                  onChange={(e) => {
                    const next = [...value.projects];
                    next[i] = { ...project, links: fromCsv(e.target.value) };
                    setValue({ ...value, projects: next });
                  }}
                />
              </div>
              <RemoveButton
                onClick={() =>
                  setValue({
                    ...value,
                    projects: value.projects.filter((_, j) => j !== i),
                  })
                }
              />
            </div>
          </div>
        ))}
        {value.projects.length === 0 && (
          <p className="text-sm text-muted-foreground">No projects added yet.</p>
        )}
      </Section>

      <Section
        title="Experience"
        addLabel="Add experience"
        onAdd={() =>
          setValue({
            ...value,
            experience: [
              ...value.experience,
              { role: "", organization: "", startDate: "", endDate: "", bullets: [] },
            ],
          })
        }
      >
        {value.experience.map((exp, i) => (
          <div key={i} className="flex flex-col gap-3 border-t pt-4 first:border-t-0 first:pt-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-1 flex-col gap-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    placeholder="Role"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...value.experience];
                      next[i] = { ...exp, role: e.target.value };
                      setValue({ ...value, experience: next });
                    }}
                  />
                  <Input
                    placeholder="Organization"
                    value={exp.organization}
                    onChange={(e) => {
                      const next = [...value.experience];
                      next[i] = { ...exp, organization: e.target.value };
                      setValue({ ...value, experience: next });
                    }}
                  />
                  <Input
                    placeholder="Start date"
                    value={exp.startDate}
                    onChange={(e) => {
                      const next = [...value.experience];
                      next[i] = { ...exp, startDate: e.target.value };
                      setValue({ ...value, experience: next });
                    }}
                  />
                  <Input
                    placeholder="End date"
                    value={exp.endDate}
                    onChange={(e) => {
                      const next = [...value.experience];
                      next[i] = { ...exp, endDate: e.target.value };
                      setValue({ ...value, experience: next });
                    }}
                  />
                </div>
                <textarea
                  className="min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
                  placeholder="One bullet per line"
                  value={toLines(exp.bullets)}
                  onChange={(e) => {
                    const next = [...value.experience];
                    next[i] = { ...exp, bullets: fromLines(e.target.value) };
                    setValue({ ...value, experience: next });
                  }}
                />
              </div>
              <RemoveButton
                onClick={() =>
                  setValue({
                    ...value,
                    experience: value.experience.filter((_, j) => j !== i),
                  })
                }
              />
            </div>
          </div>
        ))}
        {value.experience.length === 0 && (
          <p className="text-sm text-muted-foreground">No experience added yet.</p>
        )}
      </Section>

      <Section title="Achievements">
        <textarea
          className="min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
          placeholder="One per line"
          value={toLines(value.achievements)}
          onChange={(e) =>
            setValue({ ...value, achievements: fromLines(e.target.value) })
          }
        />
      </Section>

      <Section title="Certifications">
        <textarea
          className="min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
          placeholder="One per line"
          value={toLines(value.certifications)}
          onChange={(e) =>
            setValue({ ...value, certifications: fromLines(e.target.value) })
          }
        />
      </Section>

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

      <Button onClick={handleSave} disabled={isPending} className="w-fit">
        {isPending ? "Saving…" : "Save resume"}
      </Button>
    </div>
  );
}
