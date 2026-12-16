import { Info } from "lucide-react";

// Shown whenever a page is rendering lib/dev/sample-data.ts instead of a
// real Supabase query (see isDevSampleMode) — makes it obvious this is
// preview content, never something a real signed-in user would see live.
export function SampleDataBanner() {
  return (
    <div className="mx-6 mt-4 flex items-start gap-2 rounded-lg bg-warm-subtle px-3 py-2 text-sm text-warm-subtle-foreground sm:mx-10">
      <Info className="mt-0.5 size-4 shrink-0" />
      <p>
        Preview data — connect Supabase (see <code>WAITING_FOR_YOU.md</code>) to
        see your real jobs, resume and applications here.
      </p>
    </div>
  );
}
