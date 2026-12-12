import { LoginForm } from "./login-form";

// Reads searchParams (next/error) on every request — no static shell worth
// prerendering ahead of that.
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  const initialError =
    params.error === "confirmation_failed"
      ? "That confirmation link is invalid or has expired. Please try again."
      : undefined;

  return (
    <LoginForm next={params.next ?? "/dashboard"} initialError={initialError} />
  );
}
