const INDIA_LOCATION_KEYWORDS = [
  "india",
  "bangalore",
  "bengaluru",
  "hyderabad",
  "pune",
  "gurgaon",
  "gurugram",
  "mumbai",
  "chennai",
  "delhi",
  "noida",
];

// We only ingest jobs an Indian fresher could realistically apply to: based
// in India, or explicitly remote (global companies' country-locked "remote
// US only" roles get excluded by not matching either check).
export function isRelevantToIndia(location: string, isRemote: boolean): boolean {
  const normalized = location.toLowerCase();
  if (INDIA_LOCATION_KEYWORDS.some((keyword) => normalized.includes(keyword))) {
    return true;
  }
  return isRemote;
}
