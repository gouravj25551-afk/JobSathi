// The "next" value in our login/confirmation links says where to go
// afterwards. Anyone can edit a link, so only allow pages on our own site —
// otherwise "?next=//evil.com" would send a freshly logged-in user to a
// stranger's website (an "open redirect").
export function safeNextPath(
  next: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!next || !next.startsWith("/")) return fallback;

  // Let the URL parser decide, since browsers treat "//evil.com" and
  // "/\evil.com" as other websites even though they start with "/".
  const base = "http://jobsathi.invalid";
  try {
    const url = new URL(next, base);
    if (url.origin !== base) return fallback;
    // Dots can collapse into "//evil.com" after parsing ("/.//evil.com").
    if (url.pathname.startsWith("//")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
