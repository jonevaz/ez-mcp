import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { hasAnyUser } from "@/lib/auth";
import { setupAdmin } from "@/lib/auth-actions";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";

export const dynamic = "force-dynamic";

export default function SetupPage() {
  if (hasAnyUser()) redirect("/login");

  return (
    <AuthForm
      title="Create the admin account"
      description="This page is only available until the first account exists. Anyone who can reach it can claim the instance, so finish this step right after starting ez-mcp."
      submitLabel="Create account"
      action={setupAdmin}
      fields={[
        { name: "username", label: "Username", type: "text", autoComplete: "username" },
        {
          name: "password",
          label: "Password",
          type: "password",
          autoComplete: "new-password",
          hint: `At least ${MIN_PASSWORD_LENGTH} characters.`,
        },
        { name: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" },
      ]}
    />
  );
}
