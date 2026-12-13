import { NextResponse, type NextRequest } from "next/server";
import { getBearerUser } from "@/lib/supabase/bearer";

// Given the ATS/company/job identifiers the content script parsed out of
// the current page's URL, finds the matching job and the user's prepared
// application for it (if any) — everything the extension needs to fill a
// form, minus the resume file itself (see resume-pdf/route.ts for that).
export async function GET(request: NextRequest) {
  const user = await getBearerUser(request);
  if (!user) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const source = searchParams.get("source");
  const companySlug = searchParams.get("companySlug");
  const externalId = searchParams.get("externalId");

  if (!source || !companySlug || !externalId) {
    return NextResponse.json({ error: "Missing job identifiers." }, { status: 400 });
  }

  const { data: job } = await user.supabase
    .from("jobs")
    .select("id")
    .eq("source", source)
    .eq("company_slug", companySlug)
    .eq("external_id", externalId)
    .maybeSingle();

  if (!job) return NextResponse.json({ found: false });

  const { data: application } = await user.supabase
    .from("applications")
    .select("id, cover_letter, screening_answers")
    .eq("job_id", job.id)
    .eq("user_id", user.userId)
    .maybeSingle();

  if (!application) return NextResponse.json({ found: false });

  const { data: profile } = await user.supabase
    .from("profiles")
    .select("full_name, email, phone, linkedin_url, github_url, portfolio_url")
    .eq("id", user.userId)
    .single();

  return NextResponse.json({
    found: true,
    applicationId: application.id,
    coverLetter: application.cover_letter,
    screeningAnswers: application.screening_answers,
    profile: {
      fullName: profile?.full_name ?? "",
      email: profile?.email ?? user.email,
      phone: profile?.phone ?? "",
      linkedinUrl: profile?.linkedin_url ?? "",
      githubUrl: profile?.github_url ?? "",
      portfolioUrl: profile?.portfolio_url ?? "",
    },
  });
}
