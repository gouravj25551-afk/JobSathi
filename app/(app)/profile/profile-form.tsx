"use client";

import { useActionState } from "react";
import { saveProfileAction, type ProfileActionState } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { SubmitButton } from "@/components/auth/submit-button";

type Values = {
  fullName: string;
  phone: string;
  email: string;
  college: string;
  degree: string;
  graduationYear: string;
  city: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
};

const initialState: ProfileActionState = {};

function Field({
  id,
  label,
  defaultValue,
  error,
  type = "text",
  required,
}: {
  id: keyof Values;
  label: string;
  defaultValue: string;
  error?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={id}
        type={type}
        defaultValue={defaultValue}
        required={required}
        aria-invalid={Boolean(error)}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function ProfileForm({ defaultValues }: { defaultValues: Values }) {
  const [state, formAction] = useActionState(saveProfileAction, initialState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-5">
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
      {state.success && (
        <Alert>
          <AlertDescription>Profile saved.</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Basic details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field
            id="fullName"
            label="Full name"
            defaultValue={defaultValues.fullName}
            error={errors.fullName}
            required
          />
          <Field
            id="phone"
            label="Phone"
            defaultValue={defaultValues.phone}
            error={errors.phone}
            required
          />
          <Field
            id="email"
            label="Email"
            type="email"
            defaultValue={defaultValues.email}
            error={errors.email}
            required
          />
          <Field
            id="city"
            label="City"
            defaultValue={defaultValues.city}
            error={errors.city}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Education</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field
            id="college"
            label="College"
            defaultValue={defaultValues.college}
            error={errors.college}
          />
          <Field
            id="degree"
            label="Degree"
            defaultValue={defaultValues.degree}
            error={errors.degree}
          />
          <Field
            id="graduationYear"
            label="Graduation year"
            defaultValue={defaultValues.graduationYear}
            error={errors.graduationYear}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Links</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field
            id="linkedinUrl"
            label="LinkedIn URL"
            defaultValue={defaultValues.linkedinUrl}
            error={errors.linkedinUrl}
          />
          <Field
            id="githubUrl"
            label="GitHub URL"
            defaultValue={defaultValues.githubUrl}
            error={errors.githubUrl}
          />
          <Field
            id="portfolioUrl"
            label="Portfolio URL"
            defaultValue={defaultValues.portfolioUrl}
            error={errors.portfolioUrl}
          />
        </CardContent>
      </Card>

      <SubmitButton>Save profile</SubmitButton>
    </form>
  );
}
