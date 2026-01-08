// app/admin/layout.tsx
import type { ReactNode, CSSProperties } from "react";
import Link from "next/link";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div style={styles.page}>
      {/* SIDEBAR */}
     <aside style={styles.sidebar}>
  <div style={styles.brand}>
    <span style={styles.logoDot} />
    <div>
      <div style={styles.brandTitle}>
        Roll<span style={{ color: "#facc15" }}>Academy</span>
      </div>
      <div style={styles.brandSubtitle}>Admin Console</div>
    </div>
  </div>

  {/* Removed nav items */}

  <div style={styles.sidebarFooter}>
    <div style={styles.sidebarHint}>
      <div style={{ fontSize: 12, opacity: 0.9 }}>Quick tip</div>
      <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>
        Use this panel to manage teachers, upload new lessons, and keep your library fresh.
      </div>
    </div>

    <Link href="/" style={styles.backLink}>
      ← Back to site
    </Link>
  </div>
</aside>

      {/* MAIN AREA */}
      <div style={styles.mainArea}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.headerTitle}>Admin dashboard</h1>
            <p style={styles.headerSubtitle}>
              Control your content, instructors, and video library from one place.
            </p>
          </div>
          <div style={styles.adminBadge}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: "#22c55e", marginRight: 6 }} />
            <span>Signed in as admin</span>
          </div>
        </header>

        <main style={styles.content}>{children}</main>

        <footer style={styles.footer}>
          © {new Date().getFullYear()} Roll Academy • Admin
        </footer>
      </div>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    background: "#020617",
  },

  /* SIDEBAR */
  sidebar: {
    width: 260,
    padding: "24px 20px",
    borderRight: "1px solid rgba(148,163,184,0.25)",
    background:
      "linear-gradient(180deg, #020617 0%, #020617 40%, #020617 100%)",
    color: "#e5e7eb",
    display: "flex",
    flexDirection: "column",
    gap: 24,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "8px 10px",
    borderRadius: 999,
    border: "1px solid rgba(148,163,184,0.5)",
    background: "radial-gradient(circle at 0% 0%, #1d4ed8 0, transparent 60%)",
  },
  logoDot: {
    width: 26,
    height: 26,
    borderRadius: 999,
    background:
      "radial-gradient(circle at 30% 30%, #facc15 0, #ea580c 42%, #0f172a 90%)",
    boxShadow: "0 0 18px rgba(250,204,21,0.45)",
  },
  brandTitle: {
    fontWeight: 700,
    letterSpacing: 0.3,
    fontSize: 16,
  },
  brandSubtitle: {
    fontSize: 11,
    opacity: 0.7,
  },

  nav: {
    marginTop: 10,
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    padding: "9px 10px",
    borderRadius: 10,
    fontSize: 14,
    textDecoration: "none",
    color: "#e5e7eb",
    opacity: 0.9,
    border: "1px solid transparent",
    cursor: "pointer",
    transition:
      "background 0.18s ease, transform 0.12s ease, border-color 0.18s ease",
  },
  sidebarFooter: {
    marginTop: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    fontSize: 12,
  },
  sidebarHint: {
    padding: 10,
    borderRadius: 12,
    border: "1px dashed rgba(148,163,184,0.6)",
    background: "rgba(15,23,42,0.8)",
  },
  backLink: {
    fontSize: 12,
    color: "#93c5fd",
    textDecoration: "none",
    opacity: 0.9,
  },

  /* MAIN AREA */
  mainArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    background: "linear-gradient(180deg,#f3f4f6 0%,#e5e7eb 40%,#e5e7eb 100%)",
  },
  header: {
    padding: "20px 28px 10px",
    borderBottom: "1px solid rgba(148,163,184,0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  headerTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 600,
    color: "#0f172a",
  },
  headerSubtitle: {
    margin: "4px 0 0",
    fontSize: 13,
    color: "#6b7280",
  },
  adminBadge: {
    display: "inline-flex",
    alignItems: "center",
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    background: "#ecfdf3",
    color: "#166534",
    border: "1px solid #bbf7d0",
    whiteSpace: "nowrap",
  },

  content: {
  flex: 1,
  padding: "32px 40px",
  maxWidth: "1200px",
  width: "100%",
  fontSize: 14,
  color: "#111827",
},



  footer: {
    padding: "10px 28px 16px",
    fontSize: 11,
    color: "#6b7280",
    borderTop: "1px solid rgba(148,163,184,0.35)",
  },
};

// Add hover/active styles via global CSS (optional):
// .admin-nav-link:hover { ... }
