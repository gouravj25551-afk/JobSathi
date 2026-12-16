import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { isDevSampleMode, SAMPLE_PROFILE } from "@/lib/dev/sample-data";
import { SampleDataBanner } from "@/components/dev/sample-banner";
import { ProfileForm } from "./profile-form";
import { DeleteAccount } from "./delete-account";

export default async function ProfilePage() {
  const claims = await getAuthClaims();
  const usingSampleData = !claims && isDevSampleMode;
  if (!claims && !usingSampleData) return null;

  const defaultValues = usingSampleData
    ? SAMPLE_PROFILE
    : await (async () => {
        const supabase = await createClient();
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", claims!.userId)
          .single();

        return {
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
      })();

  return (
    <div className="flex flex-col gap-6 px-6 py-8 sm:px-10">
      {usingSampleData && <SampleDataBanner />}
      <div className="mx-auto w-full max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight">My profile</h1>
        <p className="mt-1 text-muted-foreground">
          This is what we use to tailor your applications.
        </p>
        <ProfileForm defaultValues={defaultValues} />
        <DeleteAccount />
      </div>
    </div>
  );
}
