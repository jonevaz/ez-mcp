import { AppSidebar } from "@/components/AppSidebar";
import { getCurrentUser } from "@/lib/auth";

/**
 * Layout do painel. Não faz checagem de acesso aqui (layouts não re-renderizam
 * na navegação): cada página chama `requireUser()`. Aqui só lemos o usuário
 * para mostrar na sidebar.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <AppSidebar username={user?.username ?? null} />
      <main
        style={{
          flex: 1,
          minWidth: 0,
          background: "var(--surface-muted)",
          padding: "var(--space-10) var(--space-12)",
        }}
      >
        <div style={{ maxWidth: "var(--container-lg)", margin: "0 auto" }}>{children}</div>
      </main>
    </div>
  );
}
