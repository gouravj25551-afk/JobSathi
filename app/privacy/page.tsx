import Link from "next/link";

export const metadata = { title: "Privacy — JobSathi" };

export default function PrivacyPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Job<span className="text-primary">Sathi</span>
        </Link>
        <Link href="/dashboard" className="text-sm hover:underline">
          Dashboard
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8 sm:px-10">
        <h1 className="text-2xl font-semibold tracking-tight">Privacy</h1>

        <section className="flex flex-col gap-2">
          <h2 className="font-medium">What we store</h2>
          <p className="text-sm text-muted-foreground">
            Your email and password (managed by Supabase Auth — we never see
            your password in plain text), your profile details (name, phone,
            college, links), your uploaded resume file and the structured
            data extracted from it, the job listings you see (not tied to
            you), any applications you prepare (tailored resume, cover
            letter, screening answers, notes), and basic usage logs used only
            to enforce the free monthly limit and rate limits.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-medium">How we use it</h2>
          <p className="text-sm text-muted-foreground">
            Your resume and profile are used only to tailor applications for
            you and to show you job matches. We send your resume content and
            job descriptions to Google&apos;s Gemini API to generate match
            scores and draft applications — nothing else is shared with any
            third party. We never sell your data or use it for advertising.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-medium">What we never do</h2>
          <ul className="list-inside list-disc text-sm text-muted-foreground">
            <li>We never apply on your behalf or submit anything for you.</li>
            <li>We never scrape or log into LinkedIn, Naukri, Indeed or any other job site.</li>
            <li>We never invent skills or experience you don&apos;t have.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-medium">Your data, your control</h2>
          <p className="text-sm text-muted-foreground">
            You can edit or remove anything in your profile or resume
            anytime. If you want to leave entirely, go to{" "}
            <Link href="/profile" className="underline">
              My Profile
            </Link>{" "}
            and use <strong>Delete my account and data</strong> at the
            bottom of the page — it permanently deletes your account, profile,
            resume file, and every application and note you&apos;ve created.
            This cannot be undone.
          </p>
        </section>
      </main>
    </div>
  );
}
