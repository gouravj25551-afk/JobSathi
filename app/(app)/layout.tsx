import { redirect } from "next/navigation";
import { getAuthClaims, createClient } from "@/lib/supabase/server";
import { getMonthlyApplicationUsage } from "@/lib/application/quota";
import { getDisplayName } from "@/lib/profile/get-display-name";
import { isDevSampleMode, SAMPLE_USAGE, SAMPLE_PROFILE } from "@/lib/dev/sample-data";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const claims = await getAuthClaims();
  if (!claims && !isDevSampleMode) redirect("/login");

  let usage = SAMPLE_USAGE;
  let userName: string = SAMPLE_PROFILE.fullName;

  if (claims) {
    const supabase = await createClient();
    [usage, userName] = await Promise.all([
      getMonthlyApplicationUsage(supabase, claims.userId),
      getDisplayName(supabase, claims.userId, claims.email),
    ]);
  }

  return (
    <AppShell userEmail={claims?.email ?? "preview@jobsathi.dev"} userName={userName} usage={usage}>
      {children}
    </AppShell>
  );
}
