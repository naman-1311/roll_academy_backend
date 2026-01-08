"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Video = {
  id: string;
  title: string;
  url: string;
  visibility: string;
  createdAt: string;
};

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchVideos() {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/videos", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch videos");

      const data = await res.json();
      setVideos(data);
    } catch (err) {
      console.error(err);
      setError("Could not load videos. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchVideos();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this video?")) return;

    try {
      const res = await fetch(`/api/videos/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete");

      fetchVideos();
    } catch (err) {
      console.error("DELETE ERROR:", err);
      alert("Could not delete video. Try again.");
    }
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.headerRow}>
        <div>
          <h2 style={styles.title}>Video library</h2>
          <p style={styles.subtitle}>
            Manage all uploaded lessons, adjust visibility, and quickly edit details.
          </p>
        </div>

        <Link href="/admin/videos/upload" style={styles.primaryBtnLink}>
          <button style={styles.primaryBtn}>➕ Upload video</button>
        </Link>
      </div>

      <div style={styles.card}>
        {loading && (
          <div style={styles.centerState}>
            <div style={styles.spinner} />
            <p style={{ marginTop: 8, fontSize: 14, color: "#64748b" }}>
              Loading videos…
            </p>
          </div>
        )}

        {!loading && error && (
          <div style={styles.errorBox}>
            {error}
            <button style={styles.retryBtn} onClick={fetchVideos}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && videos && videos.length === 0 && (
          <div style={styles.emptyState}>
            <p style={styles.emptyTitle}>No videos yet</p>
            <p style={styles.emptyText}>
              Start building your training library by uploading your first lesson.
            </p>
            <Link href="/admin/videos/upload">
              <button style={styles.emptyBtn}>Upload your first video</button>
            </Link>
          </div>
        )}

        {!loading && !error && videos && videos.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Title</th>
                  <th style={styles.th}>Visibility</th>
                  <th style={styles.th}>Created</th>
                  <th style={styles.thRight}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {videos.map((v) => (
                  <tr key={v.id} style={styles.tr}>
                    <td style={styles.tdTitle}>
                      <div style={{ fontWeight: 500, color: "#0f172a" }}>
                        {v.title}
                      </div>
                      <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
                        {v.id.slice(0, 8)}…
                      </div>
                    </td>

                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          ...(v.visibility === "PUBLIC"
                            ? styles.badgeGreen
                            : styles.badgeGray),
                        }}
                      >
                        {v.visibility === "PUBLIC" ? "Public" : "Private"}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <span style={styles.dateText}>
                        {new Date(v.createdAt).toLocaleString()}
                      </span>
                    </td>

                    <td style={styles.tdRight}>
                      <div style={styles.actions}>
                        <a
                          href={v.url}
                          target="_blank"
                          rel="noreferrer"
                          style={styles.linkBtn}
                        >
                          Preview
                        </a>

                        <Link href={`/admin/videos/${v.id}`}>
                          <button style={styles.secondaryBtn}>Edit</button>
                        </Link>

                        <button
                          style={styles.dangerBtn}
                          onClick={() => handleDelete(v.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ——————————————————————————
   STYLES (FULL COPY)
—————————————————————————— */
const styles: Record<string, React.CSSProperties> = {
  wrapper: { display: "flex", flexDirection: "column", gap: 18 },

  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
  },

  title: { margin: 0, fontSize: 20, fontWeight: 600, color: "#0f172a" },
  subtitle: { margin: "4px 0 0", fontSize: 13, color: "#6b7280" },

  primaryBtnLink: { textDecoration: "none" },
  primaryBtn: {
    padding: "9px 16px",
    borderRadius: 999,
    border: "none",
    background: "linear-gradient(90deg,#0284c7,#0ea5e9)",
    color: "white",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  /* Card */
  card: {
    background: "white",
    borderRadius: 14,
    padding: 18,
    border: "1px solid #e5e7eb",
    boxShadow: "0 6px 18px rgba(15,23,42,0.06)",
  },

  centerState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: 30,
  },

  spinner: {
    width: 26,
    height: 26,
    borderRadius: "50%",
    border: "3px solid #e5e7eb",
    borderTopColor: "#0ea5e9",
    animation: "spin 0.8s linear infinite",
  },

  errorBox: {
    padding: 14,
    borderRadius: 10,
    background: "#fef2f2",
    color: "#991b1b",
    fontSize: 13,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },

  retryBtn: {
    padding: "6px 10px",
    borderRadius: 999,
    border: "none",
    background: "#fee2e2",
    fontSize: 12,
    cursor: "pointer",
  },

  /* Empty State */
  emptyState: { textAlign: "center", padding: "26px 10px" },
  emptyTitle: { margin: 0, fontSize: 18, fontWeight: 600 },
  emptyText: { margin: "8px 0 14px", fontSize: 14, color: "#6b7280" },
  emptyBtn: {
    padding: "9px 16px",
    borderRadius: 999,
    border: "none",
    background: "linear-gradient(90deg,#22c55e,#16a34a)",
    color: "white",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
  },

  /* Table */
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },

  th: {
    textAlign: "left",
    padding: "10px 8px",
    fontSize: 12,
    fontWeight: 600,
    color: "#6b7280",
    borderBottom: "1px solid #e5e7eb",
  },

  thRight: {
    textAlign: "right",
    padding: "10px 8px",
    fontSize: 12,
    fontWeight: 600,
    color: "#6b7280",
    borderBottom: "1px solid #e5e7eb",
  },

  tr: { borderBottom: "1px solid #f1f5f9" },
  td: { padding: "10px 8px", verticalAlign: "middle" },

  tdTitle: {
    padding: "10px 8px",
    verticalAlign: "middle",
    maxWidth: 320,
  },

  tdRight: {
    padding: "10px 8px",
    textAlign: "right",
    verticalAlign: "middle",
  },

  badge: {
    padding: "3px 10px",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 500,
  },

  badgeGreen: {
    background: "#ecfdf3",
    color: "#166534",
    border: "1px solid #bbf7d0",
  },

  badgeGray: {
    background: "#f3f4f6",
    color: "#4b5563",
    border: "1px solid #e5e7eb",
  },

  dateText: { fontSize: 13, color: "#4b5563" },

  actions: {
    display: "inline-flex",
    gap: 8,
    alignItems: "center",
  },

  linkBtn: {
    fontSize: 12,
    textDecoration: "none",
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #e5e7eb",
    background: "#f9fafb",
    color: "#0f172a",
  },

  secondaryBtn: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #e5e7eb",
    background: "white",
    cursor: "pointer",
  },

  dangerBtn: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #fecaca",
    background: "#fee2e2",
    color: "#991b1b",
    cursor: "pointer",
  },
};
