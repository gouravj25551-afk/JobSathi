import Link from "next/link";
import Image from "next/image";
import {
  Target,
  FileText,
  KanbanSquare,
  XCircle,
  Upload,
  Sparkles,
  Send,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

const HOW_IT_WORKS = [
  {
    icon: Upload,
    title: "Upload your resume",
    description:
      "One PDF. We turn it into a structured, editable profile — the single source of truth for everything written after this.",
  },
  {
    icon: Target,
    title: "See your match score",
    description:
      "Every job pulled from real company career pages gets scored against your actual resume, with a plain-English reason why.",
  },
  {
    icon: Sparkles,
    title: "Prepare an honest application",
    description:
      "A tailored resume, cover letter and screening answers — truth-checked against your resume before you see them.",
  },
  {
    icon: Send,
    title: "You review and submit",
    description:
      "Our Chrome extension fills the form on the company's own site. You read it over and click Submit yourself. Always.",
  },
];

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

const FOR_FRESHERS = [
  {
    icon: MapPin,
    title: "India-first job sources",
    description:
      "Jobs come from public Greenhouse, Lever and Ashby boards, filtered to roles that are India-based or remote — not a global firehose.",
  },
  {
    icon: GraduationCap,
    title: "Fresher-friendly detection",
    description:
      "Listings are checked for actual entry-level language, so a role asking for 3+ years doesn't get mixed in with your internship search.",
  },
  {
    icon: ShieldCheck,
    title: "Nothing fabricated, ever",
    description:
      "If you don't have a skill on your resume, we don't claim you do — even if it would make a cover letter read better.",
  },
];

const FAQS = [
  {
    q: "Does JobSathi apply to jobs for me?",
    a: "No. Our Chrome extension fills in the application form on the company's own site using what you prepared, but you always review it and click Submit yourself. We never auto-submit anything.",
  },
  {
    q: "Where do the job listings come from?",
    a: "Only public, unauthenticated APIs from Greenhouse, Lever and Ashby — company career-page platforms. We never scrape or log into LinkedIn, Naukri, Indeed or Internshala.",
  },
  {
    q: "Will the AI make up things I haven't done?",
    a: "Every AI-written resume, cover letter and screening answer goes through a truth-check step that compares it against your original uploaded resume and flags anything that isn't clearly supported, so you can fix it before applying.",
  },
  {
    q: "Is it free?",
    a: "Yes — browsing jobs, match scores and your tracker are free. Preparing a tailored application is free up to a limit each month, shown on your dashboard.",
  },
  {
    q: "What happens to my resume and data?",
    a: "It's used only to match you to jobs and tailor your applications. You can edit or delete your resume, profile or entire account at any time — see our Privacy page for details.",
  },
];

const IN_ACTION = [
  {
    src: "/screenshots/dashboard-preview.png",
    alt: "The JobSathi dashboard, showing match stats, top job matches and recent activity",
    title: "Your dashboard, at a glance",
    description:
      "Jobs matched, applications prepared, interviews — and your top matches, ranked by score.",
  },
  {
    src: "/screenshots/job-detail-preview.png",
    alt: "A job detail page showing an 88% match score with matching and missing skill chips",
    title: "See exactly why you match",
    description:
      "Matching skills, missing skills, and a plain-English reason — before you spend time preparing an application.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/60 bg-background/80 px-6 py-4 backdrop-blur-sm sm:px-10">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
            Log in
          </Button>
          <Button nativeButton={false} render={<Link href="/signup" />}>
            Sign up
          </Button>
        </nav>
      </header>

      <main className="flex flex-1 flex-col items-center">
        {/* Hero */}
        <section className="relative w-full overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,var(--color-accent),transparent)] opacity-60 dark:opacity-30"
          />
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-16 sm:py-24 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-32 lg:px-10">
            <div className="flex flex-col items-start gap-7 animate-fade-in">
              <Badge className="bg-warm-subtle text-warm-subtle-foreground">
                Built for Indian freshers &amp; interns
              </Badge>
              <h1 className="text-5xl font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
                Your AI sathi for job hunting
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground lg:text-xl">
                JobSathi finds real jobs from company career pages, shows you how well you
                match, and helps you write honest, tailored applications — you stay in
                control of every click.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" className="h-12 px-7 text-base" nativeButton={false} render={<Link href="/signup" />}>
                  Sign up free
                </Button>
                <Button variant="outline" size="lg" className="h-12 px-7 text-base" nativeButton={false} render={<Link href="/login" />}>
                  Log in
                </Button>
              </div>
            </div>

            <HeroMockup />
          </div>
        </section>

        {/* How it works */}
        <div className="w-full bg-muted/40">
          <section className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20 lg:px-10">
            <SectionHeading
              eyebrow="How it works"
              title="From resume to review-ready application"
              description="Four steps, and you're always the one who clicks Submit."
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS.map((step, i) => (
                <Card key={step.title}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <step.icon className="size-5" />
                      </div>
                      <span className="text-sm font-medium text-muted-foreground">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <CardTitle className="text-base">{step.title}</CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* Features */}
        <section className="w-full max-w-6xl px-6 py-16 sm:py-20 lg:px-10">
          <SectionHeading
            eyebrow="What you get"
            title="Everything to go from job post to applied"
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <CardHeader>
                  <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-5" />
                  </div>
                  <CardTitle className="text-base">{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {/* See it in action */}
        <div className="w-full bg-accent/20">
          <section className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20 lg:px-10">
            <SectionHeading
              eyebrow="See it in action"
              title="The real product, not a mockup"
              description="Actual screenshots from the app — shown here in preview mode, since this is a fresh account with no Supabase project connected."
            />
            <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-8">
              {IN_ACTION.map((shot) => (
                <div key={shot.src} className="flex flex-col gap-4">
                  <BrowserFrame>
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      width={1280}
                      height={800}
                      className="h-auto w-full"
                      sizes="(min-width: 1024px) 560px, 100vw"
                    />
                  </BrowserFrame>
                  <div className="text-center">
                    <h3 className="font-medium">{shot.title}</h3>
                    <p className="text-sm text-muted-foreground">{shot.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* What we never do */}
        <section className="w-full max-w-3xl px-6 py-16 sm:py-20">
          <div className="rounded-xl bg-card p-6 shadow-soft sm:p-10">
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

        {/* Built for Indian freshers */}
        <div className="w-full bg-warm-subtle/30">
          <section className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20 lg:px-10">
            <SectionHeading
              eyebrow="Why JobSathi"
              title="Built for the Indian fresher job search specifically"
              description="Not a global job board with an India filter bolted on."
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {FOR_FRESHERS.map((item) => (
                <div key={item.title} className="flex flex-col gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-warm text-warm-foreground">
                    <item.icon className="size-5" />
                  </div>
                  <h3 className="font-medium">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* FAQ */}
        <section className="w-full max-w-3xl px-6 py-16 sm:py-20">
          <SectionHeading eyebrow="FAQ" title="Questions you might have" />
          <div className="mt-8 flex flex-col divide-y divide-border/60 rounded-xl bg-card shadow-soft">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="w-full px-6 py-16 sm:py-20">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 rounded-2xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-16">
            <h2 className="text-3xl font-semibold tracking-tight">
              Ready to see your match scores?
            </h2>
            <p className="max-w-lg text-primary-foreground/90">
              Free to start. Upload your resume and see where you actually stand in a
              few minutes.
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="h-11 px-6 text-base"
              nativeButton={false}
              render={<Link href="/signup" />}
            >
              Sign up free
            </Button>
          </div>
        </section>
      </main>

      <footer className="flex flex-col items-center gap-4 border-t border-border/60 px-6 py-10 text-center text-sm text-muted-foreground">
        <LogoMark className="size-7" />
        <span>Built for Indian freshers and interns.</span>
        <div className="flex gap-4">
          <Link href="/privacy" className="hover:underline">
            Privacy
          </Link>
          <Link href="/login" className="hover:underline">
            Log in
          </Link>
          <Link href="/signup" className="hover:underline">
            Sign up
          </Link>
        </div>
      </footer>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span className="text-sm font-medium text-primary">{eyebrow}</span>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      {description && <p className="max-w-xl text-muted-foreground">{description}</p>}
    </div>
  );
}

// Shared "browser window" chrome (traffic-light dots) wrapping either the
// hand-built hero mockup or a real screenshot <img> — keeps both looking
// like the same product framed the same way.
function BrowserFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-soft-lg ring-1 ring-foreground/5">
      <div className="flex items-center gap-1.5 border-b border-border/60 px-4 py-3">
        <span className="size-2.5 rounded-full bg-destructive/60" />
        <span className="size-2.5 rounded-full bg-warm/60" />
        <span className="size-2.5 rounded-full bg-success/60" />
      </div>
      {children}
    </div>
  );
}

// A static mockup of the real dashboard, built from the app's actual Card/
// Badge/ProgressRing components (not a screenshot or stock image) — so it
// stays visually honest and in sync with the real UI automatically.
function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md animate-fade-in [animation-delay:150ms]">
      <BrowserFrame>
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Hi Ananya 👋</p>
              <p className="text-xs text-muted-foreground">Here&apos;s where things stand.</p>
            </div>
            <ProgressRing value={85} tone="auto" size={40} strokeWidth={4}>
              <span className="text-xs font-semibold">85%</span>
            </ProgressRing>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Card size="sm">
              <CardContent className="px-3 py-1">
                <p className="text-lg font-semibold">12</p>
                <p className="text-[0.65rem] text-muted-foreground">Jobs matched</p>
              </CardContent>
            </Card>
            <Card size="sm">
              <CardContent className="px-3 py-1">
                <p className="text-lg font-semibold">3</p>
                <p className="text-[0.65rem] text-muted-foreground">Interviews</p>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-2 rounded-lg bg-muted/40 p-3">
            <p className="text-xs font-medium text-muted-foreground">Top match</p>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">Frontend Engineer Intern</p>
                <p className="truncate text-xs text-muted-foreground">Zylker · Bengaluru</p>
              </div>
              <ProgressRing value={88} tone="auto" size={36} strokeWidth={4}>
                <span className="text-[0.65rem] font-semibold">88</span>
              </ProgressRing>
            </div>
            <div className="flex gap-1.5">
              <Badge className="bg-success-subtle text-success-subtle-foreground">React</Badge>
              <Badge className="bg-warm-subtle text-warm-subtle-foreground">Fresher-friendly</Badge>
            </div>
          </div>
        </div>
      </BrowserFrame>

      <div className="absolute -bottom-4 -left-4 hidden rounded-xl bg-card px-3 py-2 shadow-soft-lg ring-1 ring-foreground/5 sm:flex sm:items-center sm:gap-2">
        <ShieldCheck className="size-4 text-success" />
        <span className="text-xs font-medium">Truth-checked before you apply</span>
      </div>
    </div>
  );
}
