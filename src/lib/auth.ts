import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import { eq, lt, sql } from "drizzle-orm";
import { db, users, sessions } from "@/db";

/**
 * Camada de autenticação do painel. Toda página e server action
 * administrativa chama `requireUser()`; o proxy só faz a checagem otimista.
 */

export const SESSION_COOKIE = "ez_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type SessionUser = { id: number; username: string };

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function hasAnyUser(): boolean {
  const row = db.select({ n: sql<number>`count(*)` }).from(users).all()[0];
  return (row?.n ?? 0) > 0;
}

export async function createSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;

  // Aproveita para limpar sessões vencidas.
  db.delete(sessions).where(lt(sessions.expiresAt, now)).run();
  db.insert(sessions).values({ id: hashToken(token), userId, expiresAt, createdAt: now }).run();

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) db.delete(sessions).where(eq(sessions.id, hashToken(token))).run();
  store.delete(SESSION_COOKIE);
}

/** Usuário da sessão atual, ou null. Memoizado por requisição. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const id = hashToken(token);
  const row = db
    .select({ expiresAt: sessions.expiresAt, userId: users.id, username: users.username })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, id))
    .all()[0];

  if (!row) return null;
  if (row.expiresAt <= Date.now()) {
    db.delete(sessions).where(eq(sessions.id, id)).run();
    return null;
  }
  return { id: row.userId, username: row.username };
});

/** Exige sessão válida; sem ela, redireciona para o login (ou setup). */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(hasAnyUser() ? "/login" : "/setup");
  return user;
}
