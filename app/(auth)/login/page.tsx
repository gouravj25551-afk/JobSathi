import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  const initialError =
    params.error === "confirmation_failed"
      ? "We couldn't log you in from that link. Your email may already be confirmed, so try logging in below. If you were resetting your password, request a new link."
      : undefined;

  return (
    <LoginForm next={params.next ?? "/dashboard"} initialError={initialError} />
  );
}
