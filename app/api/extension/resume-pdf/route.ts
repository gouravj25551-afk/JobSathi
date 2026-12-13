import { NextResponse, type NextRequest } from "next/server";
import { getBearerUser } from "@/lib/supabase/bearer";
import { renderResumePdf } from "@/lib/resume/render-pdf";

export async function GET(request: NextRequest) {
  const user = await getBearerUser(request);
  if (!user) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  const applicationId = new URL(request.url).searchParams.get("applicationId");
  if (!applicationId) {
    return NextResponse.json({ error: "Missing applicationId." }, { status: 400 });
  }

  const { data: application } = await user.supabase
    .from("applications")
    .select("tailored_resume")
    .eq("id", applicationId)
    .eq("user_id", user.userId)
    .single();

  if (!application) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  const { data: profile } = await user.supabase
    .from("profiles")
    .select("full_name, email, phone, city, linkedin_url, github_url, portfolio_url")
    .eq("id", user.userId)
    .single();

  const pdfBytes = await renderResumePdf(
    {
      fullName: profile?.full_name ?? "",
      email: profile?.email ?? user.email,
      phone: profile?.phone ?? "",
      city: profile?.city ?? undefined,
      linkedinUrl: profile?.linkedin_url ?? undefined,
      githubUrl: profile?.github_url ?? undefined,
      portfolioUrl: profile?.portfolio_url ?? undefined,
    },
    application.tailored_resume
  );

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: { "Content-Type": "application/pdf" },
  });
}
