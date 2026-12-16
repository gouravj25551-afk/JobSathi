import { cn } from "@/lib/utils";

// Circular progress ring used for the dashboard's profile/resume completion
// ring and each job card's match-score ring. `tone` picks the stroke color;
// "auto" maps a 0-100 score to destructive/warm/success the same way every
// score badge in the app does, so the ring and the number next to it always
// agree.
type Tone = "primary" | "success" | "warm" | "destructive" | "auto";

function toneForScore(value: number): Exclude<Tone, "auto"> {
  if (value >= 70) return "success";
  if (value >= 40) return "warm";
  return "destructive";
}

const STROKE_CLASS: Record<Exclude<Tone, "auto">, string> = {
  primary: "stroke-primary",
  success: "stroke-success",
  warm: "stroke-warm",
  destructive: "stroke-destructive",
};

export function ProgressRing({
  value,
  max = 100,
  size = 56,
  strokeWidth = 5,
  tone = "primary",
  className,
  children,
}: {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  tone?: Tone;
  className?: string;
  children?: React.ReactNode;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, max === 0 ? 0 : value / max));
  const offset = circumference * (1 - pct);
  const resolvedTone = tone === "auto" ? toneForScore((value / max) * 100) : tone;

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("transition-[stroke-dashoffset] duration-700 ease-out", STROKE_CLASS[resolvedTone])}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
