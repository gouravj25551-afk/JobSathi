import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { ProfileForm } from "./profile-form";
import { DeleteAccount } from "./delete-account";

export default async function ProfilePage() {
  const claims = await getAuthClaims();
  if (!claims) return null;

  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", claims.userId)
    .single();

  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">My Profile</h1>
      <p className="mt-1 text-muted-foreground">
        This is what we use to tailor your applications.
      </p>
      <ProfileForm
        defaultValues={{
          fullName: profile?.full_name ?? "",
          phone: profile?.phone ?? "",
          email: profile?.email ?? claims.email ?? "",
          college: profile?.college ?? "",
          degree: profile?.degree ?? "",
          graduationYear: profile?.graduation_year?.toString() ?? "",
          city: profile?.city ?? "",
          linkedinUrl: profile?.linkedin_url ?? "",
          githubUrl: profile?.github_url ?? "",
          portfolioUrl: profile?.portfolio_url ?? "",
        }}
      />
      <DeleteAccount />
    </div>
  );
}
