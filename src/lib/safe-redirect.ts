/**
 * Aceita só caminhos internos para o redirecionamento pós-login, evitando
 * open redirect (`//evil.com`, `https://…`, `/\evil.com`).
 */
export function safeNextPath(next: unknown, fallback = "/"): string {
  if (typeof next !== "string" || next.length === 0) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f]/.test(next)) return fallback;
  if (next === "/login" || next.startsWith("/login?") || next === "/setup") return fallback;
  return next;
}
