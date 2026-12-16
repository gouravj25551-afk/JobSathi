"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

const POSTED_OPTIONS = [
  { value: "any", label: "Any time" },
  { value: "1", label: "Last 24 hours" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
];

type Filters = {
  q: string;
  location: string;
  posted: string;
  remote: boolean;
  fresher: boolean;
};

const EMPTY: Filters = { q: "", location: "", posted: "any", remote: false, fresher: false };

function filtersToParams(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.location) params.set("location", filters.location);
  if (filters.posted !== "any") params.set("posted", filters.posted);
  if (filters.remote) params.set("remote", "on");
  if (filters.fresher) params.set("fresher", "on");
  return params;
}

// Applies filters instantly as you type/click — text fields are debounced
// (so we're not re-rendering the page on every keystroke), checkboxes and
// the "posted" dropdown navigate right away. Filter state lives in the URL
// (so results are shareable/bookmarkable and the back button works), not
// in a separate client-only state — this component just debounces how
// often it pushes a new URL.
export function JobsFilters({
  initial,
  idPrefix,
}: {
  initial: Filters;
  // This renders twice on the page at once (the always-visible desktop
  // column and the mobile <details> panel) — duplicate `id`s would be
  // invalid HTML and break label associations, so each instance needs its
  // own prefix.
  idPrefix: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState(initial);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep local state in sync whenever the URL's search params change — from
  // this component's own debounced navigation, the other filter instance
  // (desktop column vs. the mobile <details> panel both render one of
  // these), the "Clear filters" link, or browser back/forward. This is a
  // deliberate prop/URL -> state sync, not a derived-state anti-pattern:
  // the controlled inputs below need local state to stay responsive during
  // the debounce window (an input bound straight to the URL would lag a
  // keystroke behind until the navigation commits).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilters({
      q: searchParams.get("q") ?? "",
      location: searchParams.get("location") ?? "",
      posted: searchParams.get("posted") ?? "any",
      remote: searchParams.get("remote") === "on",
      fresher: searchParams.get("fresher") === "on",
    });
  }, [searchParams]);

  function navigate(next: Filters) {
    const params = filtersToParams(next);
    router.push(params.size > 0 ? `/jobs?${params}` : "/jobs", { scroll: false });
  }

  function updateDebounced(next: Filters) {
    setFilters(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => navigate(next), 350);
  }

  function updateImmediately(next: Filters) {
    setFilters(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    navigate(next);
  }

  const hasActiveFilters =
    filters.q || filters.location || filters.posted !== "any" || filters.remote || filters.fresher;

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-card p-4 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Filters</span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => updateImmediately(EMPTY)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="size-3" /> Clear filters
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-q`} className="text-xs font-medium text-muted-foreground">
          Search
        </label>
        <input
          id={`${idPrefix}-q`}
          type="text"
          value={filters.q}
          onChange={(e) => updateDebounced({ ...filters, q: e.target.value })}
          placeholder="Title or company"
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-location`} className="text-xs font-medium text-muted-foreground">
          Location
        </label>
        <input
          id={`${idPrefix}-location`}
          type="text"
          value={filters.location}
          onChange={(e) => updateDebounced({ ...filters, location: e.target.value })}
          placeholder="City"
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-posted`} className="text-xs font-medium text-muted-foreground">
          Posted
        </label>
        <select
          id={`${idPrefix}-posted`}
          value={filters.posted}
          onChange={(e) => updateImmediately({ ...filters, posted: e.target.value })}
          className="h-9 rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {POSTED_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={filters.remote}
          onChange={(e) => updateImmediately({ ...filters, remote: e.target.checked })}
          className="size-4 accent-primary"
        />
        Remote only
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={filters.fresher}
          onChange={(e) => updateImmediately({ ...filters, fresher: e.target.checked })}
          className="size-4 accent-primary"
        />
        Fresher-friendly only
      </label>
    </div>
  );
}
