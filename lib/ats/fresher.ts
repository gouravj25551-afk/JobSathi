// Looks for the usual signals that a posting is open to freshers/interns,
// in the title first (more reliable) and falls back to the description.
//
// Single words like "intern" need a word-boundary match — plain substring
// matching flags almost every job at companies whose boilerplate mentions
// "the internet" (seen for real: Stripe's standard blurb "increase the GDP
// of the internet" matched every single one of their postings).
const WORD_BOUNDARY_KEYWORDS = [
  "intern",
  "internship",
  "graduate",
  "campus",
  "trainee",
  "fresher",
];

const PHRASE_KEYWORDS = [
  "new grad",
  "entry level",
  "entry-level",
  "0-1 year",
  "0-1 years",
];

const KEYWORD_REGEXES = [
  ...WORD_BOUNDARY_KEYWORDS.map((word) => new RegExp(`\\b${word}\\b`, "i")),
  ...PHRASE_KEYWORDS.map(
    (phrase) => new RegExp(phrase.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&"), "i")
  ),
];

export function isFresherFriendly(title: string, description: string): boolean {
  if (KEYWORD_REGEXES.some((regex) => regex.test(title))) {
    return true;
  }
  return KEYWORD_REGEXES.some((regex) => regex.test(description));
}
