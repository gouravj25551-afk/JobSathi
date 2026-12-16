import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { isDevSampleMode, SAMPLE_PROFILE } from "@/lib/dev/sample-data";
import { SampleDataBanner } from "@/components/dev/sample-banner";
import { Logo } from "@/components/brand/logo";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";

export default async function OnboardingPage() {
  const claims = await getAuthClaims();
  const usingSampleData = !claims && isDevSampleMode;
  if (!claims && !usingSampleData) redirect("/login");

  let initialProfile;
  let hasResume: boolean;

  if (usingSampleData) {
    initialProfile = { ...SAMPLE_PROFILE, fullName: "", phone: "", city: "" };
    hasResume = false;
  } else {
    const supabase = await createClient();
    const [{ data: profile }, { count: resumeCount }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", claims!.userId).single(),
      supabase
        .from("resumes")
        .select("id", { count: "exact", head: true })
        .eq("user_id", claims!.userId),
    ]);

    initialProfile = {
      fullName: profile?.full_name ?? "",
      phone: profile?.phone ?? "",
      email: profile?.email ?? claims!.email ?? "",
      college: profile?.college ?? "",
      degree: profile?.degree ?? "",
      graduationYear: profile?.graduation_year?.toString() ?? "",
      city: profile?.city ?? "",
      linkedinUrl: profile?.linkedin_url ?? "",
      githubUrl: profile?.github_url ?? "",
      portfolioUrl: profile?.portfolio_url ?? "",
    };
    hasResume = Boolean(resumeCount && resumeCount > 0);
  }

  return (
    <div className="flex min-h-full flex-1 flex-col items-center px-6 py-12">
      <div className="mb-8 flex w-full max-w-lg items-center justify-between">
        <Logo />
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:underline">
          Skip to dashboard
        </Link>
      </div>
      {usingSampleData && <div className="mb-6 w-full max-w-lg"><SampleDataBanner /></div>}
      <OnboardingWizard initialProfile={initialProfile} hasResume={hasResume} readOnly={usingSampleData} />
    </div>
  );
}
