import Link from "next/link";
import { Database, Eye, ShieldOff, UserCog } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export const metadata = { title: "Privacy — JobSathi" };

const SECTIONS = [
  {
    icon: Database,
    title: "What we store",
    body: "Your email and password (managed by Supabase Auth — we never see your password in plain text), your profile details (name, phone, college, links), your uploaded resume file and the structured data extracted from it, the job listings you see (not tied to you), any applications you prepare (tailored resume, cover letter, screening answers, notes), and basic usage logs used only to enforce the free monthly limit and rate limits.",
  },
  {
    icon: Eye,
    title: "How we use it",
    body: "Your resume and profile are used only to tailor applications for you and to show you job matches. We send your resume content and job descriptions to Google's Gemini API to generate match scores and draft applications — nothing else is shared with any third party. We never sell your data or use it for advertising.",
  },
  {
    icon: ShieldOff,
    title: "What we never do",
    list: [
      "We never apply on your behalf or submit anything for you.",
      "We never scrape or log into LinkedIn, Naukri, Indeed or any other job site.",
      "We never invent skills or experience you don't have.",
    ],
  },
  {
    icon: UserCog,
    title: "Your data, your control",
    body: "You can edit or remove anything in your profile or resume anytime.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/">
          <Logo />
        </Link>
        <Link href="/dashboard" className="text-sm hover:underline">
          Dashboard
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8 sm:px-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Privacy</h1>
          <p className="mt-1 text-muted-foreground">
            What we store, how we use it, and how to stay in control of it.
          </p>
        </div>

        {SECTIONS.map((section) => (
          <Card key={section.title}>
            <CardHeader>
              <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <section.icon className="size-5" />
              </div>
              <CardTitle className="text-base">{section.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {section.body && (
                <p className="text-sm text-muted-foreground">{section.body}</p>
              )}
              {section.list && (
                <ul className="list-inside list-disc text-sm text-muted-foreground">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ))}

        <Card className="border-destructive/30 bg-destructive-subtle/40">
          <CardContent>
            <p className="text-sm text-muted-foreground">
              If you want to leave entirely, go to <strong>My Profile</strong> and use{" "}
              <strong>Delete my account and data</strong> at the bottom — it permanently
              deletes your account, profile, resume file, and every application and note
              you&apos;ve created. This cannot be undone.
            </p>
            <Button variant="outline" className="mt-4" nativeButton={false} render={<Link href="/profile" />}>
              Go to My Profile
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
