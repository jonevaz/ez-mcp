import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { getCurrentUser, hasAnyUser } from "@/lib/auth";
import { login } from "@/lib/auth-actions";
import { safeNextPath } from "@/lib/safe-redirect";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(next);

  if (!hasAnyUser()) redirect("/setup");
  if (await getCurrentUser()) redirect(nextPath);

  return (
    <AuthForm
      title="Sign in"
      submitLabel="Sign in"
      action={login}
      hidden={{ next: nextPath }}
      fields={[
        { name: "username", label: "Username", type: "text", autoComplete: "username" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]}
    />
  );
}
