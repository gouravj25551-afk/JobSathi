import Link from "next/link";
import {
  LayoutDashboard,
  Briefcase,
  KanbanSquare,
  FileText,
  UserRound,
  LogOut,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Button } from "@/components/ui/button";
import { logOutAction } from "@/app/(auth)/actions";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/applications", label: "Tracker", icon: KanbanSquare },
  { href: "/resume", label: "Resume", icon: FileText },
  { href: "/profile", label: "Profile", icon: UserRound },
] as const;

type Usage = { used: number; limit: number };

// Shared chrome for every signed-in-feeling page (dashboard, profile,
// resume, jobs, tracker): a desktop sidebar, a mobile bottom tab bar, and a
// user menu + usage counter wherever there's room for them. Not a Next.js
// layout file on purpose — /jobs and /jobs/[id] stay reachable while signed
// out (no match scores, no usage counter), so each page decides for itself
// whether to pass `userEmail`/`usage`, instead of one layout forcing a
// redirect for routes that are intentionally public.
export function AppShell({
  children,
  userEmail,
  userName,
  usage,
}: {
  children: React.ReactNode;
  userEmail?: string | null;
  userName?: string | null;
  usage?: Usage | null;
}) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      {/*
        The <aside> itself has no fixed height — in the outer flex row it
        stretches (default align-items: stretch) to match whatever the main
        column's natural height is, so its bg-sidebar background always
        covers the full page length on long content, not just one viewport.
        The actual nav content lives in an inner `sticky top-0 h-dvh`
        wrapper, which is what stays pinned to the viewport while scrolling.
      */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border/60 bg-sidebar lg:flex">
        <div className="sticky top-0 flex h-dvh flex-col overflow-y-auto px-4 py-6">
          <Link href="/dashboard" className="px-2">
            <Logo />
          </Link>

          <nav className="mt-8 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Button
                key={item.href}
                variant="ghost"
                nativeButton={false}
                render={<Link href={item.href} />}
                className="h-10 justify-start gap-3 px-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                <item.icon className="size-4" />
                {item.label}
              </Button>
            ))}
          </nav>

          <div className="mt-auto flex flex-col gap-3">
            {usage && (
              <div className="rounded-lg bg-sidebar-accent/60 px-3 py-2.5">
                <p className="text-xs font-medium text-sidebar-accent-foreground">
                  {usage.used} of {usage.limit} free applications
                </p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sidebar-border">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{
                      width: `${Math.min(100, (usage.used / usage.limit) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 px-1">
              <ThemeToggle />
              {userEmail && <UserMenu email={userEmail} name={userName} />}
            </div>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border/60 bg-background/80 px-4 py-3 backdrop-blur-sm lg:hidden">
          <Link href="/dashboard" aria-label="JobSathi dashboard">
            <LogoMark className="size-8" />
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            {userEmail && <UserMenu email={userEmail} name={userName} />}
          </div>
        </header>

        <main className="flex flex-1 flex-col pb-20 lg:pb-0">{children}</main>

        <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-border/60 bg-background/95 py-1.5 backdrop-blur-sm lg:hidden">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <item.icon className="size-5" />
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

// Native <details>/<summary> disclosure — zero JS needed for the open/close
// behaviour, keyboard- and screen-reader-accessible by default, and the
// log-out button inside is a plain server action form either way.
function UserMenu({ email, name }: { email: string; name?: string | null }) {
  const initial = (name?.trim()?.[0] ?? email[0] ?? "?").toUpperCase();

  return (
    <details className="group relative">
      <summary
        className="flex size-8 cursor-pointer list-none items-center justify-center rounded-full bg-accent text-sm font-medium text-accent-foreground [&::-webkit-details-marker]:hidden"
        aria-label="Account menu"
      >
        {initial}
      </summary>
      <div className="absolute right-0 bottom-full z-30 mb-2 w-56 rounded-lg bg-popover p-2 text-popover-foreground shadow-soft-lg ring-1 ring-foreground/5 lg:bottom-auto lg:top-full lg:mb-0 lg:mt-2">
        {name && <p className="truncate px-2 pt-1.5 text-sm font-medium">{name}</p>}
        <p className="truncate px-2 pb-1.5 text-xs text-muted-foreground">{email}</p>
        <form action={logOutAction}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-4" /> Log out
          </Button>
        </form>
      </div>
    </details>
  );
}
