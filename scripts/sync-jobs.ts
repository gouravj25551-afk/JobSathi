// Manually fetch + store jobs from every configured company, without
// needing the dev server running. Run with:
//
//   npm run sync-jobs
//
// (which loads .env.local via Node's --env-file and runs this through tsx).
// Safe to run repeatedly — see lib/ats/sync.ts for how duplicates/closures
// are handled.
import { syncAllJobs } from "../lib/ats/sync";

async function main() {
  const result = await syncAllJobs();

  console.log(`Synced ${result.companiesSynced} companies.`);
  console.log(
    `Upserted ${result.jobsUpserted} jobs, closed ${result.jobsClosed} stale postings.`
  );

  if (result.companiesFailed.length > 0) {
    console.log("Failed companies:");
    for (const failure of result.companiesFailed) {
      console.log(`  - ${failure.slug}: ${failure.error}`);
    }
    process.exitCode = 1;
  }
}

main();
