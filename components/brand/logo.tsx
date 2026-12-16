import { cn } from "@/lib/utils";

// JobSathi's mark: a rounded squircle holding a speech bubble (sathi = a
// friend who talks you through it) with a checkmark inside (every
// AI-written line is truth-checked before it reaches a real application).
// Pure shapes, no borrowed iconography — safe to reuse as the favicon too.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-8", className)}
      role="img"
      aria-label="JobSathi"
    >
      <rect width="40" height="40" rx="12" fill="var(--primary)" />
      <path
        d="M10 14c0-2.21 1.79-4 4-4h12c2.21 0 4 1.79 4 4v8c0 2.21-1.79 4-4 4H17l-4.5 3.8c-.63.53-1.5.08-1.5-.7V26h-1c-2.21 0-4-1.79-4-4z"
        fill="var(--primary-foreground)"
        opacity="0.96"
      />
      <path
        d="M15.5 18.2l2.6 2.6 5.4-5.6"
        fill="none"
        stroke="var(--warm)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  className,
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className={markClassName} />
      <span className="text-lg font-semibold tracking-tight">
        Job<span className="text-primary">Sathi</span>
      </span>
    </span>
  );
}
