import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthClaims } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { logOutAction } from "../(auth)/actions";

// Every page under this layout needs the signed-in user — there's no
// meaningful static shell to show before that.
export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const claims = await getAuthClaims();
  if (!claims) redirect("/login");

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4 sm:px-10">
        <Link href="/dashboard" className="text-lg font-semibold tracking-tight">
          Job<span className="text-primary">Sathi</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="sm" render={<Link href="/dashboard" />} nativeButton={false}>
            Dashboard
          </Button>
          <Button variant="ghost" size="sm" render={<Link href="/profile" />} nativeButton={false}>
            Profile
          </Button>
          <Button variant="ghost" size="sm" render={<Link href="/resume" />} nativeButton={false}>
            Resume
          </Button>
          <form action={logOutAction}>
            <Button variant="outline" size="sm" type="submit">
              Log out
            </Button>
          </form>
        </nav>
      </header>
      <main className="flex flex-1 flex-col px-6 py-10 sm:px-10">
        {children}
      </main>
    </div>
  );
}
