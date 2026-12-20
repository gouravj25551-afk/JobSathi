import { extractText } from "unpdf";

// Uses unpdf rather than pdf-parse: pdf-parse needs a separate "worker"
// file that goes missing once Next.js bundles the app, so uploads failed in
// the real app even though the unit test passed. unpdf has everything in
// one file and is made for serverless hosts like Cloudflare Workers.
export async function extractTextFromPdf(bytes: Uint8Array): Promise<string> {
  // Pages stay separate here because unpdf's own "merge" option removes the
  // line breaks, which make a resume much easier to read.
  const { text: pages } = await extractText(bytes, { mergePages: false });
  return pages.join("\n\n").trim();
}
