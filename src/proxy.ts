import { NextResponse, type NextRequest } from "next/server";

/**
 * Checagem otimista: sem cookie de sessão, manda para o login. A validação
 * real (sessão existe e não venceu) fica em `requireUser()`, em cada página e
 * server action — o proxy não consulta o banco.
 *
 * Fica de fora: o endpoint MCP (protegido pelo token Bearer de cada MCP),
 * assets do Next e arquivos estáticos.
 */

const SESSION_COOKIE = "ez_session"; // mesmo nome de src/lib/auth.ts
const PUBLIC_PATHS = ["/login", "/setup"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_PATHS.includes(pathname)) return NextResponse.next();
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const url = new URL("/login", request.url);
  if (pathname !== "/") url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api/mcp|_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)$).*)"],
};
