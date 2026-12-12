// Generates test-data/sample-resume.pdf — a fake resume for a made-up
// person, used to test PDF upload + text extraction + AI structuring
// without ever touching a real person's data. Run with:
//   node scripts/generate-sample-resume.mjs
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { writeFile } from "node:fs/promises";

const LINES = [
  { text: "Ananya Sharma", size: 18, bold: true },
  {
    text: "ananya.sharma.dev@gmail.com | +91 98765 43210 | Bengaluru, India",
    size: 10,
  },
  {
    text: "linkedin.com/in/ananya-sharma-dev | github.com/ananyasharma",
    size: 10,
  },
  { text: "", size: 6 },
  { text: "EDUCATION", size: 13, bold: true },
  {
    text: "SRM Institute of Science and Technology — B.Tech, Computer Science",
    size: 11,
  },
  { text: "2021 - 2025, CGPA: 8.7/10", size: 10 },
  { text: "", size: 6 },
  { text: "SKILLS", size: 13, bold: true },
  { text: "Languages: Python, JavaScript, Java, SQL", size: 10 },
  { text: "Frameworks: React, Node.js, Express", size: 10 },
  { text: "Tools: Git, Docker, Postman", size: 10 },
  { text: "", size: 6 },
  { text: "PROJECTS", size: 13, bold: true },
  {
    text: "Campus Event Finder — React, Node.js, MongoDB",
    size: 11,
  },
  {
    text: "- Built a web app for students to discover and RSVP to campus events, used by 400+ students",
    size: 10,
  },
  {
    text: "- Added search and filters by category and date, cutting average search time from 2 min to 20 sec",
    size: 10,
  },
  { text: "", size: 4 },
  { text: "Expense Splitter CLI — Python", size: 11 },
  {
    text: "- Wrote a command-line tool to split shared expenses among roommates and export a summary CSV",
    size: 10,
  },
  { text: "", size: 6 },
  { text: "EXPERIENCE", size: 13, bold: true },
  {
    text: "Software Development Intern, NimbusTech Labs — Jun 2024 - Aug 2024",
    size: 11,
  },
  {
    text: "- Implemented 3 REST API endpoints for the internal admin dashboard using Express and PostgreSQL",
    size: 10,
  },
  {
    text: "- Fixed 12 bugs reported in the issue tracker during the internship, reviewed by senior engineers",
    size: 10,
  },
  { text: "", size: 6 },
  { text: "ACHIEVEMENTS", size: 13, bold: true },
  { text: "- Finalist, Smart India Hackathon 2023 (Software Edition)", size: 10 },
  { text: "- 3-star rating on CodeChef (competitive programming)", size: 10 },
  { text: "", size: 6 },
  { text: "CERTIFICATIONS", size: 13, bold: true },
  { text: "- AWS Cloud Practitioner (in progress)", size: 10 },
];

const doc = await PDFDocument.create();
const page = doc.addPage([612, 792]); // US Letter
const font = await doc.embedFont(StandardFonts.Helvetica);
const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

let y = 740;
const left = 56;

for (const line of LINES) {
  if (line.text) {
    page.drawText(line.text, {
      x: left,
      y,
      size: line.size,
      font: line.bold ? fontBold : font,
      color: rgb(0.08, 0.08, 0.08),
    });
  }
  y -= line.size + 6;
}

const bytes = await doc.save();
await writeFile(new URL("../test-data/sample-resume.pdf", import.meta.url), bytes);
console.log("Wrote test-data/sample-resume.pdf");
