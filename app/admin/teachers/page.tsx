"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";

type Role = "TEACHER" | "STAFF" | string;

type User = {
  id: string;
  email: string;
  name?: string | null;
  role: Role;
};

export default function TeachersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("TEACHER");
  const [creating, setCreating] = useState(false);

  async function fetchUsers() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/users", {
  credentials: "include",
});

      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error(err);
      setError("Could not load teachers. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  async function createUser(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      return alert("Email and password are required.");
    }

    try {
      setCreating(true);
      setError(null);

      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim(),
          role,
          password,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to create user");
      }

      setEmail("");
      setName("");
      setPassword("");
      setRole("TEACHER");
      fetchUsers();
    } catch (err) {
      console.error(err);
      setError("Could not create teacher. Please check the data and try again.");
    } finally {
      setCreating(false);
    }
  }

  async function deleteUser(id: string) {
    if (!confirm("Delete this user?")) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert("Could not delete user. Try again.");
    }
  }

  return (
    <div style={styles.wrapper}>
      {/* HEADER */}
      <div style={styles.headerRow}>
        <div>
          <h2 style={styles.title}>Teachers & staff</h2>
          <p style={styles.subtitle}>
            Invite new instructors and manage who has access to your admin tools.
          </p>
        </div>
      </div>

      {/* CREATE CARD */}
      <div style={styles.card}>
        {error && <div style={styles.errorBox}>{error}</div>}

        <h3 style={styles.cardTitle}>Add new teacher or staff</h3>
        <p style={styles.cardHint}>
          Create an account that can be used to sign in to the admin portal.
        </p>

        <form onSubmit={createUser} style={styles.form}>
          <label style={styles.label}>
            Email
            <input
              style={styles.input}
              placeholder="teacher@rollacademy.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={creating}
              required
            />
          </label>

          <label style={styles.label}>
            Name <span style={styles.optional}>(optional)</span>
            <input
              style={styles.input}
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={creating}
            />
          </label>

          <label style={styles.label}>
            Password
            <input
              style={styles.input}
              type="password"
              placeholder="Temporary password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={creating}
              required
            />
          </label>

          <label style={styles.label}>
            Role
            <select
              style={styles.select}
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              disabled={creating}
            >
              <option value="TEACHER">Teacher</option>
              <option value="STAFF">Staff</option>
            </select>
          </label>

          <div style={styles.actionsRow}>
            <button type="submit" style={styles.primaryBtn} disabled={creating}>
              {creating ? "Creating…" : "Create account"}
            </button>
          </div>
        </form>
      </div>

      {/* LIST CARD */}
      <div style={styles.card}>
        <div style={styles.listHeader}>
          <h3 style={styles.cardTitle}>Current team</h3>
          {loading && (
            <span style={styles.loadingText}>Refreshing list…</span>
          )}
        </div>

        {!loading && users.length === 0 && (
          <div style={styles.emptyState}>
            <p style={styles.emptyTitle}>No teachers yet</p>
            <p style={styles.emptyText}>
              Once you create a teacher or staff account, they will appear here.
            </p>
          </div>
        )}

        {!loading && users.length > 0 && (
          <ul style={styles.list}>
            {users.map((u) => (
              <li key={u.id} style={styles.listItem}>
                <div>
                  <div style={styles.userEmail}>{u.email}</div>
                  <div style={styles.userMeta}>
                    {u.name || "No name set"} •{" "}
                    <span style={styles.rolePill}>
                      {u.role === "TEACHER"
                        ? "Teacher"
                        : u.role === "STAFF"
                        ? "Staff"
                        : u.role}
                    </span>
                  </div>
                </div>

                <div style={styles.listActions}>
                  <button
                    style={styles.secondaryBtnSmall}
                    // TODO: wire to edit page later
                    onClick={() => {
                      alert("Edit screen not implemented yet.");
                    }}
                  >
                    Edit
                  </button>
                  <button
                    style={styles.dangerBtnSmall}
                    onClick={() => deleteUser(u.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {loading && (
          <div style={styles.loadingBox}>
            <p style={styles.loadingText}>Loading team members…</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: 18,
    maxWidth: 820,
  },

  headerRow: {
    marginBottom: 4,
  },
  title: {
    margin: 0,
    fontSize: 20,
    fontWeight: 600,
    color: "#0f172a",
  },
  subtitle: {
    margin: "4px 0 0",
    fontSize: 13,
    color: "#6b7280",
  },

  card: {
    background: "white",
    borderRadius: 14,
    padding: 20,
    border: "1px solid #e5e7eb",
    boxShadow: "0 6px 18px rgba(15,23,42,0.06)",
  },
  cardTitle: {
    margin: 0,
    fontSize: 16,
    fontWeight: 600,
    color: "#0f172a",
  },
  cardHint: {
    margin: "4px 0 14px",
    fontSize: 13,
    color: "#6b7280",
  },

  errorBox: {
    marginBottom: 10,
    padding: 10,
    borderRadius: 10,
    background: "#fef2f2",
    color: "#991b1b",
    fontSize: 13,
  },

  form: {
    display: "grid",
    gap: 12,
  },
  label: {
    fontSize: 13,
    color: "#374151",
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  optional: {
    fontSize: 11,
    color: "#9ca3af",
    marginLeft: 4,
  },
  input: {
    height: 42,
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    padding: "0 12px",
    fontSize: 14,
    outline: "none",
  },
  select: {
    height: 42,
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    padding: "0 12px",
    fontSize: 14,
    outline: "none",
    background: "white",
  },

  actionsRow: {
    marginTop: 4,
  },
  primaryBtn: {
    padding: "9px 18px",
    borderRadius: 999,
    border: "none",
    background: "linear-gradient(90deg,#0284c7,#0ea5e9)",
    color: "white",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    boxShadow: "0 5px 14px rgba(2,132,199,0.35)",
  },

  listHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 10,
  },

  list: {
    listStyle: "none",
    padding: 0,
    margin: 0,
  },
  listItem: {
    padding: "10px 4px",
    borderBottom: "1px solid #f1f5f9",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  userEmail: {
    fontSize: 14,
    fontWeight: 500,
    color: "#0f172a",
  },
  userMeta: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
  rolePill: {
    display: "inline-block",
    marginLeft: 4,
    padding: "2px 8px",
    borderRadius: 999,
    background: "#eff6ff",
    color: "#1d4ed8",
    fontSize: 11,
  },

  listActions: {
    display: "flex",
    gap: 8,
  },
  secondaryBtnSmall: {
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #e5e7eb",
    background: "white",
    fontSize: 12,
    cursor: "pointer",
  },
  dangerBtnSmall: {
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #fecaca",
    background: "#fee2e2",
    color: "#991b1b",
    fontSize: 12,
    cursor: "pointer",
  },

  emptyState: {
    padding: "18px 4px 4px",
    textAlign: "left",
  },
  emptyTitle: {
    margin: 0,
    fontSize: 15,
    fontWeight: 600,
    color: "#0f172a",
  },
  emptyText: {
    margin: "6px 0 0",
    fontSize: 13,
    color: "#6b7280",
  },

  loadingBox: {
    padding: 10,
  },
  loadingText: {
    fontSize: 12,
    color: "#6b7280",
  },
};
