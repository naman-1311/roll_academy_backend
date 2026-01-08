"use client";

import { useEffect, useState } from "react";

type Stats = {
  totalVideos: number;
  instructors: number;
  students: number;
};

export default function AdminHome() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch("/api/admin/stats", {
          cache: "no-store",
        });

        if (!res.ok) throw new Error("Failed to fetch stats");

        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  return (
    <div style={styles.wrapper}>
      {/* ================= TOP CARDS ================= */}
      <div style={styles.grid}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>Total Videos</div>
          <div style={styles.cardValue}>
            {loading ? "—" : stats?.totalVideos ?? 0}
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>Instructors</div>
          <div style={styles.cardValue}>
            {loading ? "—" : stats?.instructors ?? 0}
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>Active Students</div>
          <div style={styles.cardValue}>
            {loading ? "—" : stats?.students ?? 0}
          </div>
        </div>
      </div>

      {/* ================= RECENT ACTIVITY ================= */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Recent Activity</h3>
        <div style={styles.activityBox}>
          <p style={styles.activityItem}>📦 New video uploaded recently</p>
          <p style={styles.activityItem}>👨‍🏫 Instructor onboarding active</p>
          <p style={styles.activityItem}>🎯 Students actively joining</p>
        </div>
      </div>

      {/* ================= QUICK ACTIONS ================= */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Quick Actions</h3>

        <div style={styles.actions}>
          <a href="/admin/videos/upload" style={styles.actionBtn}>
            ➕ Upload New Video
          </a>

          <a href="/admin/teachers" style={styles.actionBtn}>
            👨‍🏫 Manage Instructors
          </a>

          <a href="/admin/videos" style={styles.actionBtn}>
            🎞️ Manage Videos
          </a>

          <a href="/admin/subscriptions" style={styles.actionBtn}>
            💳 View Subscriptions
          </a>

          {/* ✅ NEW FEATURE */}
          <a href="/admin/gyms" style={styles.actionBtn}>
            🏋️ Manage Gyms
          </a>

          {/* ✅ NEW FEATURE */}
          <a href="/admin/users" style={styles.actionBtn}>
            👥 View Users
          </a>
        </div>
      </div>
    </div>
  );
}

/* ================= STYLES (UNCHANGED) ================= */

const styles: Record<string, React.CSSProperties> = {
  wrapper: { display: "flex", flexDirection: "column", gap: 32 },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 20,
  },

  card: {
    background: "white",
    borderRadius: 14,
    padding: "20px 22px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    border: "1px solid #e5e7eb",
  },

  cardTitle: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 6,
  },

  cardValue: {
    fontSize: 28,
    fontWeight: 700,
    color: "#0f172a",
  },

  section: { marginTop: 12 },

  sectionTitle: {
    margin: "0 0 14px 0",
    fontSize: 18,
    fontWeight: 600,
    color: "#0f172a",
  },

  activityBox: {
    background: "white",
    padding: 18,
    borderRadius: 12,
    boxShadow: "0 4px 16px rgba(0,0,0,0.04)",
    border: "1px solid #e5e7eb",
  },

  activityItem: {
    fontSize: 14,
    margin: "6px 0",
    color: "#334155",
  },

  actions: {
    display: "flex",
    gap: 16,
    flexWrap: "wrap",
  },

  actionBtn: {
    padding: "10px 18px",
    background: "linear-gradient(90deg,#0284c7,#0ea5e9)",
    color: "white",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 500,
    textDecoration: "none",
    boxShadow: "0 4px 10px rgba(2,132,199,0.3)",
  },
};
