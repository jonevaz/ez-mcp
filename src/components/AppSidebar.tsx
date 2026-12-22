"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Database, Server, LogOut } from "lucide-react";
import { logout } from "@/lib/auth-actions";

const NAV = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/sources", label: "Sources", icon: Database },
  { href: "/mcps", label: "MCPs", icon: Server },
];

export function AppSidebar({ username }: { username: string | null }) {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 232,
        flex: "none",
        background: "var(--surface-dark)",
        borderRight: "1px solid var(--border-on-dark)",
        display: "flex",
        flexDirection: "column",
        padding: "var(--space-6) var(--space-4)",
        position: "sticky",
        top: 0,
        height: "100vh",
      }}
    >
      {/* Wordmark — stand-in tipográfico do logo (Poppins bold) */}
      <Link
        href="/"
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 8,
          padding: "0 var(--space-2) var(--space-6)",
          textDecoration: "none",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: 28,
            lineHeight: 1,
            color: "var(--white)",
            letterSpacing: "var(--ls-tight)",
          }}
        >
          ez-mcp
        </span>
      </Link>

      <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontSize: 14,
                color: active ? "var(--white)" : "var(--text-on-dark-muted)",
                background: active ? "var(--brand-primary)" : "transparent",
              }}
            >
              <Icon size={17} strokeWidth={2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div
        style={{
          marginTop: "auto",
          padding: "var(--space-4) var(--space-2) 0",
          borderTop: "1px solid var(--border-on-dark)",
          font: "var(--type-body-sm)",
          fontSize: 12,
          color: "var(--text-on-dark-faint)",
        }}
      >
        {username && (
          <form
            action={logout}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: "var(--space-3)",
            }}
          >
            <span
              title={username}
              style={{
                color: "var(--text-on-dark-muted)",
                fontSize: 13,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {username}
            </span>
            <button
              type="submit"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "transparent",
                border: "none",
                padding: 0,
                cursor: "pointer",
                color: "var(--text-on-dark-muted)",
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              <LogOut size={15} strokeWidth={2} />
              Sign out
            </button>
          </form>
        )}
        We turn your APIs into MCP servers.
      </div>
    </aside>
  );
}
