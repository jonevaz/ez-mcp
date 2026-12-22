"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, users } from "@/db";
import { createSession, destroySession, hasAnyUser } from "@/lib/auth";
import { getDummyHash, hashPassword, verifyPassword, MIN_PASSWORD_LENGTH } from "@/lib/password";
import { loginThrottle } from "@/lib/login-throttle";
import { safeNextPath } from "@/lib/safe-redirect";

export type AuthFormState = { error?: string; username?: string };

const INVALID_CREDENTIALS = "Invalid username or password.";

// Calcula o hash fictício já na carga do módulo, para que nem a primeira
// tentativa com usuário inexistente responda mais rápido que as outras.
void getDummyHash();

export async function setupAdmin(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (hasAnyUser()) redirect("/login");

  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");

  if (!/^[A-Za-z0-9._@-]{3,64}$/.test(username)) {
    return { error: "Username must be 3–64 characters: letters, digits, . _ @ -", username };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`, username };
  }
  if (password !== confirm) {
    return { error: "Passwords do not match.", username };
  }

  const passwordHash = await hashPassword(password);
  // Checa de novo dentro da mesma transação síncrona para evitar dois setups concorrentes.
  const userId = db.transaction((tx) => {
    const existing = tx.select({ id: users.id }).from(users).limit(1).all()[0];
    if (existing) return null;
    return tx
      .insert(users)
      .values({ username, passwordHash, createdAt: Date.now() })
      .returning({ id: users.id })
      .get().id;
  });
  if (userId === null) redirect("/login");

  await createSession(userId);
  redirect("/");
}

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");
  const next = safeNextPath(formData.get("next"));

  if (!username || !password) return { error: INVALID_CREDENTIALS, username };

  const lockedMs = loginThrottle.lockedFor(username);
  if (lockedMs > 0) {
    const minutes = Math.ceil(lockedMs / 60000);
    return { error: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`, username };
  }

  const user = db.select().from(users).where(eq(users.username, username)).all()[0];
  // Sem usuário, verifica contra um hash fictício para não revelar a diferença pelo tempo.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()));

  if (!user || !ok) {
    loginThrottle.recordFailure(username);
    return { error: INVALID_CREDENTIALS, username };
  }

  loginThrottle.recordSuccess(username);
  await createSession(user.id);
  redirect(next);
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}
