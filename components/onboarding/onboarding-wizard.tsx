"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { ProfileForm } from "@/app/(app)/profile/profile-form";
import { UploadForm } from "@/app/(app)/resume/upload-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProfileValues = Parameters<typeof ProfileForm>[0]["defaultValues"];

const STEPS = ["Profile", "Resume", "Preferences"] as const;

export function OnboardingWizard({
  initialProfile,
  hasResume,
  readOnly,
}: {
  initialProfile: ProfileValues;
  hasResume: boolean;
  readOnly?: boolean;
}) {
  const [step, setStep] = useState(0);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-8">
      <div className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 flex-col items-center gap-2">
            <div
              className={`flex size-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                i < step
                  ? "bg-success text-success-foreground"
                  : i === step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {i < step ? <Check className="size-4" /> : i + 1}
            </div>
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>

      {step === 0 && (
        <Step title="Tell us about yourself" description="This is what we use to tailor every application.">
          <ProfileForm defaultValues={initialProfile} onSaved={() => setStep(1)} />
          <SkipLink onClick={() => setStep(1)} readOnly={readOnly} />
        </Step>
      )}

      {step === 1 && (
        <Step title="Upload your resume" description="One PDF — we'll structure it so it's ready to tailor for any job.">
          <UploadForm hasResume={hasResume} onUploaded={() => setStep(2)} />
          <SkipLink onClick={() => setStep(2)} readOnly={readOnly} />
        </Step>
      )}

      {step === 2 && <PreferencesStep onBack={() => setStep(1)} />}
    </div>
  );
}

function Step({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      <div className="text-center">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

function SkipLink({ onClick, readOnly }: { onClick: () => void; readOnly?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mx-auto text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
    >
      {readOnly ? "Continue (preview mode)" : "Skip for now"}
    </button>
  );
}

// Role/remote preference have no database column (adding one would be a
// schema change, out of scope for this UI pass) — kept client-side only
// and forwarded to /jobs as a starting filter instead of persisted.
function PreferencesStep({ onBack }: { onBack: () => void }) {
  const router = useRouter();
  const [role, setRole] = useState("");
  const [remote, setRemote] = useState<"yes" | "no" | "">("");

  function finish() {
    try {
      localStorage.setItem("jobsathi-preferences", JSON.stringify({ role, remote }));
    } catch {
      // Private browsing or storage disabled — not essential, just skip.
    }
    const query = new URLSearchParams();
    if (role) query.set("q", role);
    if (remote === "yes") query.set("remote", "on");
    router.push(`/jobs?${query.toString()}`);
  }

  return (
    <Step title="What are you looking for?" description="We'll use this to start you off on the Jobs page — you can change it anytime.">
      <div className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-soft">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="role">Role you&apos;re targeting</Label>
          <Input
            id="role"
            placeholder="e.g. Frontend Developer"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Open to remote roles?</Label>
          <div className="flex gap-2">
            {(["yes", "no"] as const).map((opt) => (
              <Button
                key={opt}
                type="button"
                variant={remote === opt ? "default" : "outline"}
                size="sm"
                onClick={() => setRemote(opt)}
              >
                {opt === "yes" ? "Yes" : "On-site only"}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <Button type="button" variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button type="button" onClick={finish}>
          Finish
        </Button>
      </div>
    </Step>
  );
}
