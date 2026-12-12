import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { StructuredResume } from "./schema";

export type ResumeContact = {
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
};

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 54;
const MAX_WIDTH = PAGE_WIDTH - MARGIN * 2;

// Plain one-column layout, standard font, no tables/graphics/columns — the
// kind of resume format that parses cleanly through ATS software.
export async function renderResumePdf(
  contact: ResumeContact,
  resume: StructuredResume
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  function ensureSpace(lineHeight: number) {
    if (y - lineHeight < MARGIN) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN;
    }
  }

  function wrapText(text: string, size: number, useFont: PDFFont): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = "";

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (useFont.widthOfTextAtSize(candidate, size) > MAX_WIDTH && current) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
    return lines.length > 0 ? lines : [""];
  }

  function drawLine(
    text: string,
    options: { size?: number; bold?: boolean; indent?: number; gap?: number } = {}
  ) {
    const size = options.size ?? 10;
    const useFont = options.bold ? fontBold : font;
    const indent = options.indent ?? 0;
    const gap = options.gap ?? 4;
    const lineHeight = size + gap;

    for (const line of wrapText(text, size, useFont)) {
      ensureSpace(lineHeight);
      page.drawText(line, {
        x: MARGIN + indent,
        y,
        size,
        font: useFont,
        color: rgb(0.1, 0.1, 0.1),
      });
      y -= lineHeight;
    }
  }

  function drawSpacer(amount = 8) {
    y -= amount;
  }

  function drawHeading(text: string) {
    drawSpacer(6);
    drawLine(text, { size: 12, bold: true, gap: 6 });
  }

  // --- Header ---
  drawLine(contact.fullName || "Your Name", { size: 18, bold: true, gap: 8 });
  const contactLine = [contact.email, contact.phone, contact.city]
    .filter(Boolean)
    .join(" | ");
  if (contactLine) drawLine(contactLine, { size: 9 });
  const links = [contact.linkedinUrl, contact.githubUrl, contact.portfolioUrl]
    .filter(Boolean)
    .join(" | ");
  if (links) drawLine(links, { size: 9 });

  // --- Education ---
  if (resume.education.length > 0) {
    drawHeading("EDUCATION");
    for (const edu of resume.education) {
      const title = [edu.institution, edu.degree, edu.field].filter(Boolean).join(" — ");
      if (title) drawLine(title, { bold: true });
      const years = [edu.startYear, edu.endYear].filter(Boolean).join(" - ");
      if (years) drawLine(years, { size: 9 });
      if (edu.details) drawLine(edu.details, { size: 9 });
    }
  }

  // --- Skills ---
  const { languages, frameworks, tools } = resume.skills;
  if (languages.length || frameworks.length || tools.length) {
    drawHeading("SKILLS");
    if (languages.length) drawLine(`Languages: ${languages.join(", ")}`);
    if (frameworks.length) drawLine(`Frameworks: ${frameworks.join(", ")}`);
    if (tools.length) drawLine(`Tools: ${tools.join(", ")}`);
  }

  // --- Projects ---
  if (resume.projects.length > 0) {
    drawHeading("PROJECTS");
    for (const project of resume.projects) {
      const title = project.tech.length
        ? `${project.name} — ${project.tech.join(", ")}`
        : project.name;
      drawLine(title, { bold: true });
      for (const bullet of project.bullets) {
        drawLine(`- ${bullet}`, { size: 9, indent: 8 });
      }
    }
  }

  // --- Experience ---
  if (resume.experience.length > 0) {
    drawHeading("EXPERIENCE");
    for (const exp of resume.experience) {
      const title = [exp.role, exp.organization].filter(Boolean).join(", ");
      drawLine(title, { bold: true });
      const dates = [exp.startDate, exp.endDate].filter(Boolean).join(" - ");
      if (dates) drawLine(dates, { size: 9 });
      for (const bullet of exp.bullets) {
        drawLine(`- ${bullet}`, { size: 9, indent: 8 });
      }
    }
  }

  // --- Achievements / certifications ---
  if (resume.achievements.length > 0) {
    drawHeading("ACHIEVEMENTS");
    for (const item of resume.achievements) drawLine(`- ${item}`, { size: 9 });
  }
  if (resume.certifications.length > 0) {
    drawHeading("CERTIFICATIONS");
    for (const item of resume.certifications) drawLine(`- ${item}`, { size: 9 });
  }

  return doc.save();
}
