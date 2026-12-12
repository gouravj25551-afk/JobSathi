// Whether a block of text (a resume bullet, a cover-letter paragraph, a
// screening answer) contains one of the truth check's flagged phrases —
// used to decide what to highlight yellow in the editor.
export function isTextFlagged(text: string, flags: string[]): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  return flags.some(
    (flag) => flag.trim().length > 0 && lower.includes(flag.trim().toLowerCase())
  );
}
