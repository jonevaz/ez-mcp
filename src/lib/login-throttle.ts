/**
 * Bloqueio de tentativas de login, em memória (o ez-mcp roda como processo
 * único). Zera quando o processo reinicia — limitação aceita no ADR da story.
 */

export const MAX_FAILURES = 5;
export const WINDOW_MS = 15 * 60 * 1000;
export const LOCKOUT_MS = 15 * 60 * 1000;
/** Acima disso, entradas sem efeito são descartadas (evita crescer sem limite). */
export const PRUNE_THRESHOLD = 1000;

type Entry = { failures: number[]; lockedUntil: number };

export class LoginThrottle {
  private entries = new Map<string, Entry>();

  constructor(private now: () => number = Date.now) {}

  private key(username: string) {
    return username.trim().toLowerCase();
  }

  /** Milissegundos restantes de bloqueio, ou 0 se pode tentar. */
  lockedFor(username: string): number {
    const entry = this.entries.get(this.key(username));
    if (!entry) return 0;
    return Math.max(0, entry.lockedUntil - this.now());
  }

  recordFailure(username: string): void {
    const key = this.key(username);
    const now = this.now();
    const entry = this.entries.get(key) ?? { failures: [], lockedUntil: 0 };
    entry.failures = entry.failures.filter((t) => now - t < WINDOW_MS);
    entry.failures.push(now);
    if (entry.failures.length >= MAX_FAILURES) {
      entry.lockedUntil = now + LOCKOUT_MS;
      entry.failures = [];
    }
    this.entries.set(key, entry);
    if (this.entries.size > PRUNE_THRESHOLD) this.prune(now);
  }

  /** Remove entradas que já não bloqueiam nem têm falhas dentro da janela. */
  private prune(now: number): void {
    for (const [key, entry] of this.entries) {
      const active = entry.lockedUntil > now || entry.failures.some((t) => now - t < WINDOW_MS);
      if (!active) this.entries.delete(key);
    }
  }

  /** Quantos usuários estão sendo rastreados (para testes). */
  get size(): number {
    return this.entries.size;
  }

  recordSuccess(username: string): void {
    this.entries.delete(this.key(username));
  }
}

// Instância do processo, preservada no HMR do dev server.
const globalForThrottle = globalThis as unknown as { __ezMcpLoginThrottle?: LoginThrottle };
export const loginThrottle =
  globalForThrottle.__ezMcpLoginThrottle ??
  (globalForThrottle.__ezMcpLoginThrottle = new LoginThrottle());
