// ─── API CONFIG ───────────────────────────────────────────────────────────────
export const API_BASE = process.env.REACT_APP_API_BASE || "https://api.cloudnotes.app/v1";
export const S3_BUCKET = process.env.REACT_APP_S3_BUCKET || "https://cloudnotes-bucket.s3.amazonaws.com";

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── MOCK NOTES DATA ──────────────────────────────────────────────────────────
export const mockNotes = [
  {
    id: "n1",
    title: "AWS Architecture Overview",
    content:
      "# AWS Architecture\n\nOur cloud infrastructure uses a multi-tier architecture:\n\n- **EC2** for compute\n- **S3** for object storage\n- **RDS** for relational data\n- **CloudFront** as CDN\n\nAll services communicate via VPC with strict security groups.",
    tags: ["cloud", "aws", "architecture"],
    color: "#6366f1",
    pinned: true,
    shared: true,
    sharedWith: ["alice@corp.com", "bob@corp.com"],
    attachments: [{ name: "arch-diagram.pdf", url: "#", size: 204800, type: "application/pdf" }],
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-20T14:30:00Z",
    category: "Work",
  },
  {
    id: "n2",
    title: "Q1 Product Roadmap",
    content:
      "# Q1 Goals\n\n1. Launch v2.0 of the API\n2. Implement real-time collaboration\n3. Mobile app beta release\n4. Security audit completion\n\n## Key Metrics\n- 10k new users\n- 99.9% uptime SLA\n- < 200ms p95 latency",
    tags: ["product", "roadmap", "planning"],
    color: "#ec4899",
    pinned: true,
    shared: false,
    sharedWith: [],
    attachments: [],
    createdAt: "2024-01-10T09:00:00Z",
    updatedAt: "2024-01-22T11:00:00Z",
    category: "Work",
  },
  {
    id: "n3",
    title: "React Performance Tips",
    content:
      "## Optimization Techniques\n\n- Use `React.memo` for pure components\n- `useMemo` for expensive computations\n- `useCallback` for stable function refs\n- Virtualize long lists with `react-window`\n- Code-split with `React.lazy`\n\n```js\nconst MemoComp = React.memo(({ data }) => <div>{data}</div>);\n```",
    tags: ["react", "performance", "frontend"],
    color: "#10b981",
    pinned: false,
    shared: true,
    sharedWith: ["dev-team@corp.com"],
    attachments: [{ name: "perf-audit.xlsx", url: "#", size: 51200, type: "application/xlsx" }],
    createdAt: "2024-01-08T15:00:00Z",
    updatedAt: "2024-01-18T16:00:00Z",
    category: "Tech",
  },
  {
    id: "n4",
    title: "Meeting Notes — Jan 25",
    content:
      "## Attendees\n- Sarah (PM)\n- Mike (Eng Lead)\n- Priya (Design)\n\n## Action Items\n- [ ] Update API docs by Friday\n- [ ] Review PR #447\n- [ ] Schedule design review\n\n## Decisions\nWe agreed to move the deadline to Feb 5th.",
    tags: ["meetings", "team"],
    color: "#f59e0b",
    pinned: false,
    shared: false,
    sharedWith: [],
    attachments: [],
    createdAt: "2024-01-25T13:00:00Z",
    updatedAt: "2024-01-25T14:00:00Z",
    category: "Meetings",
  },
  {
    id: "n5",
    title: "Book Notes — Atomic Habits",
    content:
      "# Atomic Habits — Key Takeaways\n\n> *You do not rise to the level of your goals, you fall to the level of your systems.*\n\n## The 4 Laws\n1. Make it obvious\n2. Make it attractive\n3. Make it easy\n4. Make it satisfying\n\n**Identity-based habits** are more powerful than outcome-based habits.",
    tags: ["books", "self-improvement", "habits"],
    color: "#8b5cf6",
    pinned: false,
    shared: false,
    sharedWith: [],
    attachments: [],
    createdAt: "2024-01-05T20:00:00Z",
    updatedAt: "2024-01-05T21:30:00Z",
    category: "Personal",
  },
  {
    id: "n6",
    title: "Database Schema Design",
    content:
      "## Tables\n\n```sql\nCREATE TABLE notes (\n  id UUID PRIMARY KEY,\n  user_id UUID REFERENCES users(id),\n  title VARCHAR(255),\n  content TEXT,\n  encrypted BOOLEAN DEFAULT true,\n  created_at TIMESTAMPTZ DEFAULT now()\n);\n```\n\nAll content is AES-256 encrypted at rest.",
    tags: ["database", "sql", "backend"],
    color: "#06b6d4",
    pinned: false,
    shared: true,
    sharedWith: ["backend@corp.com"],
    attachments: [],
    createdAt: "2024-01-12T11:00:00Z",
    updatedAt: "2024-01-19T10:00:00Z",
    category: "Tech",
  },
];

// ─── MOCK API ─────────────────────────────────────────────────────────────────
// Replace these with real fetch() calls to your backend REST API.
// Example: const res = await fetch(`${API_BASE}/notes`, { headers: { Authorization: `Bearer ${token}` } });

export const api = {
  login: async (email, password) => {
    await delay(800);
    if (email && password)
      return {
        token: "mock-jwt-token-xyz",
        user: { id: "u1", name: email.split("@")[0], email, avatar: email[0].toUpperCase() },
      };
    throw new Error("Invalid credentials");
  },

  register: async (name, email, password) => {
    await delay(900);
    return {
      token: "mock-jwt-token-xyz",
      user: { id: "u1", name, email, avatar: name[0].toUpperCase() },
    };
  },

  getNotes: async () => {
    await delay(600);
    return mockNotes;
  },

  createNote: async (note) => {
    await delay(500);
    return { ...note, id: "n" + Date.now(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  },

  updateNote: async (id, note) => {
    await delay(400);
    return { ...note, id, updatedAt: new Date().toISOString() };
  },

  deleteNote: async (id) => {
    await delay(300);
    return { success: true };
  },

  shareNote: async (id, emails) => {
    await delay(600);
    return { success: true, sharedWith: emails };
  },

  // Simulates: PUT /upload → AWS S3 presigned URL → upload file
  uploadFile: async (file, noteId) => {
    await delay(1200);
    return {
      url: `${S3_BUCKET}/notes/${noteId}/${file.name}`,
      key: `notes/${noteId}/${file.name}`,
      size: file.size,
      name: file.name,
      type: file.type,
    };
  },
};
