// app/admin/videos/upload/page.tsx
"use client";

import { useState, useEffect, type CSSProperties, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Visibility = "PUBLIC" | "PRIVATE";

interface Gym {
  id: string;
  name: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("PRIVATE");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gym and User selection states
  const [selectedGymId, setSelectedGymId] = useState("");
  const [selectedGymName, setSelectedGymName] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingGyms, setLoadingGyms] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const router = useRouter();

  // Fetch gyms on component mount
  useEffect(() => {
    async function fetchGyms() {
      try {
        setLoadingGyms(true);
        const res = await fetch("/api/gyms");
        if (!res.ok) throw new Error("Failed to fetch gyms");
        const data = await res.json();
        setGyms(data);
      } catch (err) {
        console.error("Error fetching gyms:", err);
        setError("Failed to load gyms. Please refresh the page.");
      } finally {
        setLoadingGyms(false);
      }
    }
    fetchGyms();
  }, []);

  // Fetch users when gym is selected
  useEffect(() => {
    async function fetchUsers() {
      if (!selectedGymId) {
        setUsers([]);
        setSelectedUserId("");
        return;
      }

      try {
        setLoadingUsers(true);
        console.log("Fetching users for gymId:", selectedGymId);
        const res = await fetch(`/api/admin/users/by-gym?gymId=${selectedGymId}`);
        if (!res.ok) {
          const errorText = await res.text();
          console.error("API error:", errorText);
          throw new Error("Failed to fetch users");
        }
        const data = await res.json();
        console.log("Fetched users:", data);
        setUsers(data);
        setSelectedUserId(""); // Reset user selection when gym changes
      } catch (err) {
        console.error("Error fetching users:", err);
        setError("Failed to load users for selected gym.");
        setUsers([]);
      } finally {
        setLoadingUsers(false);
      }
    }
    fetchUsers();
  }, [selectedGymId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (!file || !trimmedTitle) {
      alert("Please provide a title and select a video file.");
      return;
    }

    if (!selectedGymId || !selectedUserId) {
      alert("Please select both a gym and a user.");
      return;
    }

    try {
      setBusy(true);
      setError(null);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", trimmedTitle);
      formData.append("description", description);
      formData.append("visibility", visibility);
      formData.append("gymId", selectedGymId);
      formData.append("targetedId", selectedUserId);
      formData.append("uploadedById", selectedUserId); // Keep for backward compatibility

      const res = await fetch("/api/videos/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        console.error(await res.text());
        throw new Error("Upload failed");
      }

      router.push("/admin/videos");
    } catch (err) {
      console.error(err);
      setError("Something went wrong while uploading. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div style={styles.wrapper}>
      {/* HEADER */}
      <div style={styles.headerRow}>
        <div>
          <h2 style={styles.title}>Upload new video</h2>
          <p style={styles.subtitle}>
            Add a new lesson to your Roll Academy library. You can start private
            and make it public later.
          </p>
        </div>
      </div>

      {/* CARD */}
      <div style={styles.card}>
        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            Title
            <input
              style={styles.input}
              placeholder="e.g. Side Control Escapes – Fundamentals"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={busy}
              required
            />
          </label>

          <label style={styles.label}>
            Description <span style={styles.optional}>(optional)</span>
            <textarea
              style={styles.textarea}
              placeholder="Short summary of what this lesson covers…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={busy}
              rows={3}
            />
          </label>

          <label style={styles.label}>
            Gym
            <select
              style={styles.select}
              value={selectedGymId}
              onChange={(e) => {
                const gymId = e.target.value;
                setSelectedGymId(gymId);
                const selectedGym = gyms.find(g => g.id === gymId);
                setSelectedGymName(selectedGym?.name || "");
              }}
              disabled={busy || loadingGyms}
              required
            >
              <option value="">
                {loadingGyms ? "Loading gyms..." : "Select a gym..."}
              </option>
              {gyms.map((gym) => (
                <option key={gym.id} value={gym.id}>
                  {gym.name}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            Student/User
            <select
              style={styles.select}
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              disabled={busy || !selectedGymId || loadingUsers}
              required
            >
              <option value="">
                {!selectedGymId
                  ? "Select a gym first..."
                  : loadingUsers
                    ? "Loading users..."
                    : "Select a user..."}
              </option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name || user.email} ({user.role})
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            Visibility
            <select
              style={styles.select}
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as Visibility)}
              disabled={busy}
            >
              <option value="PRIVATE">Private (only admins)</option>
              <option value="PUBLIC">Public (visible to students)</option>
            </select>
          </label>

          <label style={styles.label}>
            Video file
            <input
              type="file"
              accept="video/*"
              style={styles.fileInput}
              onChange={(e) =>
                setFile(
                  e.target.files && e.target.files[0]
                    ? e.target.files[0]
                    : null
                )
              }
              disabled={busy}
            />
          </label>

          <div style={styles.actionsRow}>
            <button type="submit" style={styles.primaryBtn} disabled={busy}>
              {busy ? "Uploading…" : "Upload video"}
            </button>
            <button
              type="button"
              style={styles.secondaryBtn}
              onClick={() => router.push("/admin/videos")}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </form>

        <div style={styles.helpBox}>
          <div style={styles.helpTitle}>How this works</div>
          <p style={styles.helpText}>
            The file is uploaded to the server, stored under <code>/public/uploads</code>,
            and registered in your <code>Video</code> table. Public videos will appear
            on the Training page automatically.
          </p>
        </div>
      </div>
    </div >
  );
}

const styles: Record<string, CSSProperties> = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: 18,
    maxWidth: 720,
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

  errorBox: {
    marginBottom: 14,
    padding: 10,
    borderRadius: 10,
    background: "#fef2f2",
    color: "#991b1b",
    fontSize: 13,
  },

  form: {
    display: "grid",
    gap: 14,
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
  textarea: {
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    padding: "8px 12px",
    fontSize: 14,
    resize: "vertical",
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
  fileInput: {
    fontSize: 13,
  },

  actionsRow: {
    display: "flex",
    gap: 10,
    marginTop: 6,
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
  secondaryBtn: {
    padding: "9px 16px",
    borderRadius: 999,
    border: "1px solid #e5e7eb",
    background: "white",
    fontSize: 13,
    cursor: "pointer",
  },

  helpBox: {
    marginTop: 20,
    padding: 12,
    borderRadius: 12,
    background: "#f9fafb",
    border: "1px dashed #e5e7eb",
    fontSize: 12,
    color: "#4b5563",
  },
  helpTitle: {
    fontWeight: 600,
    marginBottom: 4,
  },
  helpText: {
    margin: "0 0 6px",
  },
  helpList: {
    margin: 0,
    paddingLeft: 18,
  },
};

