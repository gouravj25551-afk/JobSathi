import { NextResponse, type NextRequest } from "next/server";
import { createClient, getAuthClaims } from "@/lib/supabase/server";
import { renderResumePdf } from "@/lib/resume/render-pdf";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const claims = await getAuthClaims();
  if (!claims) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  const { data: application } = await supabase
    .from("applications")
    .select("tailored_resume")
    .eq("id", id)
    .eq("user_id", claims.userId)
    .single();

  if (!application) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, phone, city, linkedin_url, github_url, portfolio_url")
    .eq("id", claims.userId)
    .single();

  const pdfBytes = await renderResumePdf(
    {
      fullName: profile?.full_name ?? "",
      email: profile?.email ?? claims.email ?? "",
      phone: profile?.phone ?? "",
      city: profile?.city ?? undefined,
      linkedinUrl: profile?.linkedin_url ?? undefined,
      githubUrl: profile?.github_url ?? undefined,
      portfolioUrl: profile?.portfolio_url ?? undefined,
    },
    application.tailored_resume
  );

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="tailored-resume.pdf"',
    },
  });
}
