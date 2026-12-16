import Link from "next/link";
import { ShieldCheck, Target, KanbanSquare } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";

const PANEL_POINTS = [
  { icon: Target, text: "Real match scores against your actual resume" },
  { icon: ShieldCheck, text: "Every AI-written line truth-checked before you apply" },
  { icon: KanbanSquare, text: "One tracker for every application, start to offer" },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row">
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <Link href="/" className="mb-8 lg:hidden">
          <Logo />
        </Link>
        <div className="w-full max-w-sm">{children}</div>
      </div>

      <div className="relative hidden w-full max-w-md flex-col justify-between overflow-hidden bg-primary px-10 py-12 text-primary-foreground lg:flex">
        <div className="absolute -top-16 -right-16 size-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 -left-10 size-64 rounded-full bg-white/10" />

        <Link href="/" className="relative z-10">
          <span className="inline-flex items-center gap-2">
            <LogoMark className="size-8" />
            <span className="text-lg font-semibold tracking-tight">JobSathi</span>
          </span>
        </Link>

        <div className="relative z-10 flex flex-col gap-6">
          <p className="text-2xl font-semibold tracking-tight">
            Job hunting that stays honest — and still gets you seen.
          </p>
          <ul className="flex flex-col gap-4">
            {PANEL_POINTS.map((point) => (
              <li key={point.text} className="flex items-start gap-3">
                <point.icon className="mt-0.5 size-5 shrink-0" />
                <span className="text-sm text-primary-foreground/90">{point.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-primary-foreground/70">
          Built for Indian freshers and interns.
        </p>
      </div>
    </div>
  );
}
