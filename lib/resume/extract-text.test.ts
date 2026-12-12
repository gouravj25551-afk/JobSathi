import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { extractTextFromPdf } from "./extract-text";

describe("extractTextFromPdf", () => {
  it("extracts readable text from the sample resume PDF", async () => {
    const bytes = await readFile(
      path.resolve(__dirname, "../../test-data/sample-resume.pdf")
    );
    const text = await extractTextFromPdf(new Uint8Array(bytes));

    expect(text).toContain("Ananya Sharma");
    expect(text).toContain("ananya.sharma.dev@gmail.com");
    expect(text).toContain("SRM Institute of Science and Technology");
    expect(text).toContain("Campus Event Finder");
  });
});
