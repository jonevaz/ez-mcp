export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--surface-dark)",
        padding: "var(--space-6)",
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: 32,
            lineHeight: 1,
            color: "var(--white)",
            letterSpacing: "var(--ls-tight)",
            textAlign: "center",
            marginBottom: "var(--space-8)",
          }}
        >
          ez-mcp
        </div>
        {children}
      </div>
    </main>
  );
}
