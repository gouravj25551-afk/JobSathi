import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { getMonthlyApplicationUsage } from "@/lib/application/quota";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const claims = await getAuthClaims();
  // The layout above already redirects to /login when signed out; this just
  // avoids a noisy Supabase error during the brief window before that
  // redirect resolves (e.g. Supabase not configured yet).
  if (!claims) return null;

  const supabase = await createClient();

  const [{ data: profile }, { count: resumeCount }, usage] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", claims.userId)
      .single(),
    supabase
      .from("resumes")
      .select("id", { count: "exact", head: true })
      .eq("user_id", claims.userId),
    getMonthlyApplicationUsage(supabase, claims.userId),
  ]);

  const hasProfile = Boolean(profile?.full_name);
  const hasResume = Boolean(resumeCount && resumeCount > 0);
  const displayName = profile?.full_name || claims.email;

  const checklist = [
    { label: "Complete your profile", done: hasProfile, href: "/profile" },
    { label: "Upload your resume", done: hasResume, href: "/resume" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Hi {displayName} 👋
        </h1>
        <p className="mt-1 text-muted-foreground">
          Here&apos;s where things stand.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        {checklist.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 text-sm hover:underline"
          >
            {item.done ? (
              <CheckCircle2 className="size-5 shrink-0 text-primary" />
            ) : (
              <Circle className="size-5 shrink-0 text-muted-foreground" />
            )}
            {item.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Link href="/jobs">
          <Card className="transition-colors hover:bg-accent/40">
            <CardHeader>
              <CardTitle>Jobs</CardTitle>
              <CardDescription>
                Browse jobs from Greenhouse, Lever and Ashby
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/applications">
          <Card className="transition-colors hover:bg-accent/40">
            <CardHeader>
              <CardTitle>Tracker</CardTitle>
              <CardDescription>Track your applications end to end</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>

      <p className="text-sm text-muted-foreground">
        {usage.used} of {usage.limit} free prepared applications used this
        month.
      </p>

      {!hasResume && (
        <Button render={<Link href="/resume" />} nativeButton={false} className="w-fit">
          Upload your resume
        </Button>
      )}
    </div>
  );
}
