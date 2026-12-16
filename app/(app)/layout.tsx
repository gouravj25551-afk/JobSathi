import { redirect } from "next/navigation";
import { getAuthClaims } from "@/lib/supabase/server";
import { getMonthlyApplicationUsage } from "@/lib/application/quota";
import { createClient } from "@/lib/supabase/server";
import { isDevSampleMode, SAMPLE_USAGE } from "@/lib/dev/sample-data";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const claims = await getAuthClaims();
  if (!claims && !isDevSampleMode) redirect("/login");

  const usage = claims
    ? await getMonthlyApplicationUsage(await createClient(), claims.userId)
    : SAMPLE_USAGE;

  return (
    <AppShell userEmail={claims?.email ?? "preview@jobsathi.dev"} usage={usage}>
      {children}
    </AppShell>
  );
}
