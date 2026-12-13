import Link from "next/link";
import { Target, FileText, KanbanSquare, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

const FEATURES = [
  {
    icon: Target,
    title: "See your match score",
    description:
      "Every job is scored against your real resume — matching skills, missing skills, and a plain-English reason, so you know where to focus.",
  },
  {
    icon: FileText,
    title: "Tailored applications",
    description:
      "A resume, cover letter and screening answers rewritten for each job — using only what's actually on your resume. Nothing invented.",
  },
  {
    icon: KanbanSquare,
    title: "Track every application",
    description:
      "Saved, Applied, Interview, Offer, Rejected — one board so you always know what's happening with every job you've gone after.",
  },
];

const NEVER_DO = [
  "Apply on your behalf, or click Submit for you — you review and submit every application yourself.",
  "Scrape LinkedIn, Naukri, Indeed or Internshala, or run bots that log into job sites.",
  "Invent skills, experience or degrees you don't have — every AI-written line is checked against your real resume.",
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <span className="text-lg font-semibold tracking-tight">
          Job<span className="text-primary">Sathi</span>
        </span>
        <nav className="flex items-center gap-2">
          <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
            Log in
          </Button>
          <Button nativeButton={false} render={<Link href="/signup" />}>
            Sign up
          </Button>
        </nav>
      </header>

      <main className="flex flex-1 flex-col items-center">
        <section className="flex w-full max-w-3xl flex-col items-center gap-6 px-6 py-20 text-center sm:py-28">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Your AI sathi for job hunting
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            JobSathi finds real jobs from company career pages, shows you how
            well you match, and helps you write honest, tailored applications
            for Indian freshers and interns.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="h-11 px-6 text-base"
              nativeButton={false}
              render={<Link href="/signup" />}
            >
              Sign up free
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-11 px-6 text-base"
              nativeButton={false}
              render={<Link href="/login" />}
            >
              Log in
            </Button>
          </div>
        </section>

        <section className="w-full max-w-5xl px-6 py-12 sm:py-16">
          <div className="grid gap-6 sm:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <CardHeader>
                  <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-5" />
                  </div>
                  <CardTitle className="text-base">{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            ))}
          </div>
        </section>

        <section className="w-full max-w-3xl px-6 py-12 sm:py-16">
          <div className="rounded-xl border bg-card p-6 sm:p-10">
            <h2 className="text-center text-2xl font-semibold tracking-tight">
              What we never do
            </h2>
            <ul className="mt-6 flex flex-col gap-4">
              {NEVER_DO.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="flex flex-col items-center gap-2 px-6 py-8 text-center text-sm text-muted-foreground">
        <span>Built for Indian freshers and interns.</span>
        <Link href="/privacy" className="hover:underline">
          Privacy
        </Link>
      </footer>
    </div>
  );
}
