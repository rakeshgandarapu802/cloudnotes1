import { useState, useEffect, useRef, useCallback } from "react";

// ─── MOCK API & AWS S3 LAYER ─────────────────────────────────────────────────
const API_BASE = "https://api.cloudnotes.app/v1";
const S3_BUCKET = "https://cloudnotes-bucket.s3.amazonaws.com";

const mockApi = {
  login: async (email, password) => {
    await delay(800);
    if (email && password) return { token: "mock-jwt-token-xyz", user: { id: "u1", name: email.split("@")[0], email, avatar: email[0].toUpperCase() } };
    throw new Error("Invalid credentials");
  },
  register: async (name, email, password) => {
    await delay(900);
    return { token: "mock-jwt-token-xyz", user: { id: "u1", name, email, avatar: name[0].toUpperCase() } };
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
  uploadFile: async (file, noteId) => {
    await delay(1200);
    return { url: `${S3_BUCKET}/notes/${noteId}/${file.name}`, key: `notes/${noteId}/${file.name}`, size: file.size, name: file.name, type: file.type };
  },
};

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const mockNotes = [
  { id: "n1", title: "AWS Architecture Overview", content: "# AWS Architecture\n\nOur cloud infrastructure uses a multi-tier architecture:\n\n- **EC2** for compute\n- **S3** for object storage\n- **RDS** for relational data\n- **CloudFront** as CDN\n\nAll services communicate via VPC with strict security groups.", tags: ["cloud", "aws", "architecture"], color: "#6366f1", pinned: true, shared: true, sharedWith: ["alice@corp.com", "bob@corp.com"], attachments: [{ name: "arch-diagram.pdf", url: "#", size: 204800, type: "application/pdf" }], createdAt: "2024-01-15T10:00:00Z", updatedAt: "2024-01-20T14:30:00Z", category: "Work" },
  { id: "n2", title: "Q1 Product Roadmap", content: "# Q1 Goals\n\n1. Launch v2.0 of the API\n2. Implement real-time collaboration\n3. Mobile app beta release\n4. Security audit completion\n\n## Key Metrics\n- 10k new users\n- 99.9% uptime SLA\n- < 200ms p95 latency", tags: ["product", "roadmap", "planning"], color: "#ec4899", pinned: true, shared: false, sharedWith: [], attachments: [], createdAt: "2024-01-10T09:00:00Z", updatedAt: "2024-01-22T11:00:00Z", category: "Work" },
  { id: "n3", title: "React Performance Tips", content: "## Optimization Techniques\n\n- Use `React.memo` for pure components\n- `useMemo` for expensive computations\n- `useCallback` for stable function refs\n- Virtualize long lists with `react-window`\n- Code-split with `React.lazy`\n\n```js\nconst MemoComp = React.memo(({ data }) => <div>{data}</div>);\n```", tags: ["react", "performance", "frontend"], color: "#10b981", pinned: false, shared: true, sharedWith: ["dev-team@corp.com"], attachments: [{ name: "perf-audit.xlsx", url: "#", size: 51200, type: "application/xlsx" }], createdAt: "2024-01-08T15:00:00Z", updatedAt: "2024-01-18T16:00:00Z", category: "Tech" },
  { id: "n4", title: "Meeting Notes — Jan 25", content: "## Attendees\n- Sarah (PM)\n- Mike (Eng Lead)\n- Priya (Design)\n\n## Action Items\n- [ ] Update API docs by Friday\n- [ ] Review PR #447\n- [ ] Schedule design review\n\n## Decisions\nWe agreed to move the deadline to Feb 5th.", tags: ["meetings", "team"], color: "#f59e0b", pinned: false, shared: false, sharedWith: [], attachments: [], createdAt: "2024-01-25T13:00:00Z", updatedAt: "2024-01-25T14:00:00Z", category: "Meetings" },
  { id: "n5", title: "Book Notes — Atomic Habits", content: "# Atomic Habits — Key Takeaways\n\n> *You do not rise to the level of your goals, you fall to the level of your systems.*\n\n## The 4 Laws\n1. Make it obvious\n2. Make it attractive\n3. Make it easy\n4. Make it satisfying\n\n**Identity-based habits** are more powerful than outcome-based habits.", tags: ["books", "self-improvement", "habits"], color: "#8b5cf6", pinned: false, shared: false, sharedWith: [], attachments: [], createdAt: "2024-01-05T20:00:00Z", updatedAt: "2024-01-05T21:30:00Z", category: "Personal" },
  { id: "n6", title: "Database Schema Design", content: "## Tables\n\n```sql\nCREATE TABLE notes (\n  id UUID PRIMARY KEY,\n  user_id UUID REFERENCES users(id),\n  title VARCHAR(255),\n  content TEXT,\n  encrypted BOOLEAN DEFAULT true,\n  created_at TIMESTAMPTZ DEFAULT now()\n);\n```\n\nAll content is AES-256 encrypted at rest.", tags: ["database", "sql", "backend"], color: "#06b6d4", pinned: false, shared: true, sharedWith: ["backend@corp.com"], attachments: [], createdAt: "2024-01-12T11:00:00Z", updatedAt: "2024-01-19T10:00:00Z", category: "Tech" },
];

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 18, className = "" }) => {
  const icons = {
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    share: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
    pin: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
    upload: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    close: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    note: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    cloud: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
    lock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
    users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    tag: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
    attach: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    grid: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    list: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
    folder: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    eye: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    save: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
    copy: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
  };
  return <span className={className} style={{ display: "inline-flex", alignItems: "center" }}>{icons[name] || null}</span>;
};

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [auth, setAuth] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState("grid");
  const [activeNote, setActiveNote] = useState(null);
  const [modal, setModal] = useState(null); // "create" | "edit" | "share" | "upload" | "view"
  const [search, setSearch] = useState("");
  const [filterTag, setFilterTag] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (auth) {
      setLoading(true);
      mockApi.getNotes().then((data) => { setNotes(data); setLoading(false); });
    }
  }, [auth]);

  const handleLogin = async (email, password) => {
    try {
      const res = await mockApi.login(email, password);
      setAuth(res);
      showToast(`Welcome back, ${res.user.name}!`);
    } catch (e) { showToast(e.message, "error"); }
  };

  const handleRegister = async (name, email, password) => {
    try {
      const res = await mockApi.register(name, email, password);
      setAuth(res);
      showToast(`Account created! Welcome, ${res.user.name}!`);
    } catch (e) { showToast(e.message, "error"); }
  };

  const handleCreateNote = async (data) => {
    const note = await mockApi.createNote({ ...data, userId: auth.user.id });
    setNotes((p) => [note, ...p]);
    setModal(null);
    showToast("Note created & synced to cloud ☁️");
  };

  const handleUpdateNote = async (id, data) => {
    const note = await mockApi.updateNote(id, data);
    setNotes((p) => p.map((n) => (n.id === id ? { ...n, ...note } : n)));
    setModal(null);
    setActiveNote(null);
    showToast("Note saved ✓");
  };

  const handleDeleteNote = async (id) => {
    await mockApi.deleteNote(id);
    setNotes((p) => p.filter((n) => n.id !== id));
    if (activeNote?.id === id) setActiveNote(null);
    setModal(null);
    showToast("Note deleted");
  };

  const handleShare = async (id, emails) => {
    await mockApi.shareNote(id, emails);
    setNotes((p) => p.map((n) => n.id === id ? { ...n, shared: true, sharedWith: [...(n.sharedWith || []), ...emails] } : n));
    setModal(null);
    showToast(`Shared with ${emails.length} collaborator(s) 🔗`);
  };

  const handleFileUpload = async (file, noteId) => {
    const result = await mockApi.uploadFile(file, noteId);
    setNotes((p) => p.map((n) => n.id === noteId ? { ...n, attachments: [...(n.attachments || []), result] } : n));
    showToast(`${file.name} uploaded to S3 ☁️`);
    return result;
  };

  const handlePin = (id) => {
    setNotes((p) => p.map((n) => n.id === id ? { ...n, pinned: !n.pinned } : n));
    showToast("Pin updated");
  };

  const allTags = [...new Set(notes.flatMap((n) => n.tags || []))];
  const categories = ["All", ...new Set(notes.map((n) => n.category).filter(Boolean))];

  const filteredNotes = notes
    .filter((n) => {
      const q = search.toLowerCase();
      const matchSearch = !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || (n.tags || []).some((t) => t.includes(q));
      const matchTag = !filterTag || (n.tags || []).includes(filterTag);
      const matchCat = filterCategory === "All" || n.category === filterCategory;
      return matchSearch && matchTag && matchCat;
    })
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  if (!auth) return <AuthScreen onLogin={handleLogin} onRegister={handleRegister} />;

  return (
    <div style={styles.app}>
      <style>{globalStyles}</style>

      {/* SIDEBAR */}
      <aside style={{ ...styles.sidebar, transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)" }}>
        <div style={styles.sidebarLogo}>
          <div style={styles.logoIcon}><Icon name="cloud" size={22} /></div>
          <span style={styles.logoText}>CloudNotes</span>
        </div>

        <nav style={styles.sidebarNav}>
          {categories.map((cat) => (
            <button key={cat} onClick={() => setFilterCategory(cat)} style={{ ...styles.navItem, ...(filterCategory === cat ? styles.navItemActive : {}) }}>
              <Icon name={cat === "All" ? "note" : cat === "Work" ? "folder" : cat === "Tech" ? "shield" : cat === "Meetings" ? "users" : "star"} size={16} />
              <span>{cat}</span>
              <span style={styles.navBadge}>{cat === "All" ? notes.length : notes.filter((n) => n.category === cat).length}</span>
            </button>
          ))}
        </nav>

        <div style={styles.sidebarSection}>
          <div style={styles.sidebarLabel}>Tags</div>
          <div style={styles.tagCloud}>
            {allTags.map((tag) => (
              <button key={tag} onClick={() => setFilterTag(filterTag === tag ? "" : tag)} style={{ ...styles.sidebarTag, ...(filterTag === tag ? styles.sidebarTagActive : {}) }}>
                #{tag}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.sidebarSection}>
          <div style={styles.storageBox}>
            <div style={styles.storageHeader}>
              <Icon name="cloud" size={14} /><span>Cloud Storage</span>
            </div>
            <div style={styles.storageBar}><div style={styles.storageFill} /></div>
            <div style={styles.storageText}>2.4 GB of 15 GB used</div>
          </div>
        </div>

        <div style={styles.sidebarUser}>
          <div style={styles.userAvatar}>{auth.user.avatar}</div>
          <div style={styles.userInfo}>
            <div style={styles.userName}>{auth.user.name}</div>
            <div style={styles.userEmail}>{auth.user.email}</div>
          </div>
          <button onClick={() => setAuth(null)} style={styles.logoutBtn} title="Logout"><Icon name="logout" size={16} /></button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={styles.main}>
        {/* TOPBAR */}
        <header style={styles.topbar}>
          <div style={styles.topbarLeft}>
            <button onClick={() => setSidebarOpen((p) => !p)} style={styles.menuBtn}>
              <div style={styles.menuLine} /><div style={styles.menuLine} /><div style={styles.menuLine} />
            </button>
            <div style={styles.searchBox}>
              <Icon name="search" size={16} className="search-icon" />
              <input style={styles.searchInput} placeholder="Search notes, tags, content…" value={search} onChange={(e) => setSearch(e.target.value)} />
              {search && <button onClick={() => setSearch("")} style={styles.clearSearch}><Icon name="close" size={14} /></button>}
            </div>
          </div>
          <div style={styles.topbarRight}>
            <div style={styles.viewToggle}>
              <button onClick={() => setView("grid")} style={{ ...styles.viewBtn, ...(view === "grid" ? styles.viewBtnActive : {}) }}><Icon name="grid" size={16} /></button>
              <button onClick={() => setView("list")} style={{ ...styles.viewBtn, ...(view === "list" ? styles.viewBtnActive : {}) }}><Icon name="list" size={16} /></button>
            </div>
            <button onClick={() => setModal("create")} style={styles.newNoteBtn}>
              <Icon name="plus" size={18} /><span>New Note</span>
            </button>
          </div>
        </header>

        {/* CONTENT */}
        <div style={styles.content}>
          <div style={styles.contentHeader}>
            <h1 style={styles.pageTitle}>{filterCategory === "All" ? "All Notes" : filterCategory}</h1>
            <span style={styles.noteCount}>{filteredNotes.length} notes</span>
          </div>

          {loading ? (
            <div style={styles.loadingState}>
              <div style={styles.spinner} />
              <span>Syncing from cloud…</span>
            </div>
          ) : filteredNotes.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}><Icon name="note" size={48} /></div>
              <h3 style={styles.emptyTitle}>No notes found</h3>
              <p style={styles.emptySubtitle}>{search ? "Try a different search term" : "Create your first note to get started"}</p>
              <button onClick={() => setModal("create")} style={styles.newNoteBtn}><Icon name="plus" size={18} /><span>Create Note</span></button>
            </div>
          ) : (
            <div style={view === "grid" ? styles.notesGrid : styles.notesList}>
              {filteredNotes.map((note) => (
                <NoteCard key={note.id} note={note} viewMode={view}
                  onView={() => { setActiveNote(note); setModal("view"); }}
                  onEdit={() => { setActiveNote(note); setModal("edit"); }}
                  onDelete={() => handleDeleteNote(note.id)}
                  onShare={() => { setActiveNote(note); setModal("share"); }}
                  onPin={() => handlePin(note.id)}
                  onUpload={() => { setActiveNote(note); setModal("upload"); }}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* STATS BAR */}
      <div style={styles.statsBar}>
        <StatChip icon="note" label="Total Notes" value={notes.length} />
        <StatChip icon="share" label="Shared" value={notes.filter((n) => n.shared).length} />
        <StatChip icon="pin" label="Pinned" value={notes.filter((n) => n.pinned).length} />
        <StatChip icon="attach" label="Attachments" value={notes.reduce((a, n) => a + (n.attachments?.length || 0), 0)} />
        <StatChip icon="shield" label="Encrypted" value="100%" accent />
      </div>

      {/* MODALS */}
      {modal === "create" && <NoteModal onClose={() => setModal(null)} onSave={handleCreateNote} />}
      {modal === "edit" && activeNote && <NoteModal note={activeNote} onClose={() => { setModal(null); setActiveNote(null); }} onSave={(d) => handleUpdateNote(activeNote.id, d)} onDelete={() => handleDeleteNote(activeNote.id)} />}
      {modal === "view" && activeNote && <NoteViewModal note={activeNote} onClose={() => { setModal(null); setActiveNote(null); }} onEdit={() => setModal("edit")} onShare={() => setModal("share")} onUpload={() => setModal("upload")} />}
      {modal === "share" && activeNote && <ShareModal note={activeNote} onClose={() => { setModal(null); setActiveNote(null); }} onShare={(emails) => handleShare(activeNote.id, emails)} />}
      {modal === "upload" && activeNote && <UploadModal note={activeNote} onClose={() => { setModal(null); setActiveNote(null); }} onUpload={(file) => handleFileUpload(file, activeNote.id)} />}

      {/* TOAST */}
      {toast && (
        <div style={{ ...styles.toast, ...(toast.type === "error" ? styles.toastError : {}) }} className="toast-enter">
          <Icon name={toast.type === "error" ? "close" : "check"} size={16} />
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// ─── NOTE CARD ────────────────────────────────────────────────────────────────
function NoteCard({ note, viewMode, onView, onEdit, onDelete, onShare, onPin, onUpload }) {
  const [hovered, setHovered] = useState(false);
  const preview = note.content.replace(/[#*`\[\]]/g, "").slice(0, viewMode === "list" ? 120 : 160);
  const timeAgo = getTimeAgo(note.updatedAt);

  return (
    <div
      style={{ ...styles.card, ...(viewMode === "list" ? styles.cardList : {}), borderTop: `3px solid ${note.color || "#6366f1"}`, boxShadow: hovered ? `0 8px 32px ${note.color}22, 0 2px 8px rgba(0,0,0,0.12)` : styles.card.boxShadow }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onView}
      className="card-hover"
    >
      <div style={viewMode === "list" ? styles.cardListBody : {}}>
        <div style={styles.cardHeader}>
          <div style={styles.cardTitleRow}>
            {note.pinned && <span style={{ ...styles.pinDot, background: note.color }}><Icon name="pin" size={10} /></span>}
            <h3 style={styles.cardTitle}>{note.title}</h3>
          </div>
          <div style={styles.cardMeta}>
            {note.shared && <span style={styles.sharedBadge}><Icon name="users" size={11} />shared</span>}
            {note.attachments?.length > 0 && <span style={styles.attachBadge}><Icon name="attach" size={11} />{note.attachments.length}</span>}
          </div>
        </div>
        <p style={styles.cardPreview}>{preview}…</p>
        <div style={styles.cardTags}>
          {(note.tags || []).slice(0, 3).map((t) => <span key={t} style={{ ...styles.tag, borderColor: note.color + "44", color: note.color }}>#{t}</span>)}
        </div>
      </div>
      <div style={styles.cardFooter}>
        <span style={styles.cardTime}>{timeAgo}</span>
        <div style={styles.cardActions} onClick={(e) => e.stopPropagation()}>
          <ActionBtn icon="pin" title={note.pinned ? "Unpin" : "Pin"} onClick={onPin} active={note.pinned} color={note.color} />
          <ActionBtn icon="share" title="Share" onClick={onShare} color={note.color} />
          <ActionBtn icon="upload" title="Attach file" onClick={onUpload} color={note.color} />
          <ActionBtn icon="edit" title="Edit" onClick={onEdit} color={note.color} />
          <ActionBtn icon="trash" title="Delete" onClick={onDelete} danger />
        </div>
      </div>
    </div>
  );
}

function ActionBtn({ icon, title, onClick, active, danger, color }) {
  return (
    <button title={title} onClick={onClick} style={{ ...styles.actionBtn, ...(active ? { color: color || "#6366f1", background: (color || "#6366f1") + "22" } : {}), ...(danger ? styles.actionBtnDanger : {}) }}>
      <Icon name={icon} size={14} />
    </button>
  );
}

function StatChip({ icon, label, value, accent }) {
  return (
    <div style={{ ...styles.statChip, ...(accent ? styles.statChipAccent : {}) }}>
      <Icon name={icon} size={14} />
      <span style={styles.statValue}>{value}</span>
      <span style={styles.statLabel}>{label}</span>
    </div>
  );
}

// ─── NOTE MODAL ───────────────────────────────────────────────────────────────
function NoteModal({ note, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [tags, setTags] = useState((note?.tags || []).join(", "));
  const [color, setColor] = useState(note?.color || "#6366f1");
  const [category, setCategory] = useState(note?.category || "Work");
  const [saving, setSaving] = useState(false);
  const colors = ["#6366f1", "#ec4899", "#10b981", "#f59e0b", "#8b5cf6", "#06b6d4", "#ef4444", "#84cc16"];

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    await onSave({ title, content, tags: tags.split(",").map((t) => t.trim()).filter(Boolean), color, category, pinned: note?.pinned || false, shared: note?.shared || false, sharedWith: note?.sharedWith || [], attachments: note?.attachments || [] });
    setSaving(false);
  };

  return (
    <Modal onClose={onClose} title={note ? "Edit Note" : "New Note"} wide>
      <div style={styles.formRow}>
        <input style={styles.input} placeholder="Note title…" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </div>
      <div style={styles.formRow2}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Category</label>
          <select style={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
            {["Work", "Personal", "Tech", "Meetings", "Other"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Color</label>
          <div style={styles.colorPicker}>
            {colors.map((c) => (
              <button key={c} onClick={() => setColor(c)} style={{ ...styles.colorDot, background: c, transform: color === c ? "scale(1.3)" : "scale(1)", outline: color === c ? `2px solid ${c}` : "none", outlineOffset: "2px" }} />
            ))}
          </div>
        </div>
      </div>
      <div style={styles.formRow}>
        <textarea style={styles.textarea} placeholder="Write your note… (Markdown supported)" value={content} onChange={(e) => setContent(e.target.value)} rows={12} />
      </div>
      <div style={styles.formRow}>
        <div style={styles.inputWithIcon}>
          <Icon name="tag" size={16} />
          <input style={styles.inputInner} placeholder="Tags: cloud, work, react (comma separated)" value={tags} onChange={(e) => setTags(e.target.value)} />
        </div>
      </div>
      <div style={styles.modalFooter}>
        {note && onDelete && <button onClick={onDelete} style={styles.dangerBtn}><Icon name="trash" size={16} />Delete</button>}
        <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
          <button onClick={onClose} style={styles.cancelBtn}>Cancel</button>
          <button onClick={handleSave} disabled={saving || !title.trim()} style={{ ...styles.primaryBtn, opacity: saving || !title.trim() ? 0.6 : 1 }}>
            {saving ? <><div style={styles.spinnerSm} />Saving…</> : <><Icon name="save" size={16} />Save Note</>}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─── NOTE VIEW MODAL ──────────────────────────────────────────────────────────
function NoteViewModal({ note, onClose, onEdit, onShare, onUpload }) {
  const renderContent = (text) => {
    return text
      .replace(/^# (.+)/gm, '<h1 style="font-size:1.5em;font-weight:700;margin:16px 0 8px;color:#e2e8f0">$1</h1>')
      .replace(/^## (.+)/gm, '<h2 style="font-size:1.25em;font-weight:600;margin:14px 0 6px;color:#cbd5e1">$1</h2>')
      .replace(/^### (.+)/gm, '<h3 style="font-size:1.1em;font-weight:600;margin:12px 0 4px;color:#94a3b8">$1</h3>')
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#e2e8f0;font-weight:700">$1</strong>')
      .replace(/`(.+?)`/g, '<code style="background:#1e293b;color:#818cf8;padding:2px 6px;border-radius:4px;font-size:0.875em">$1</code>')
      .replace(/^> (.+)/gm, '<blockquote style="border-left:3px solid #6366f1;padding:8px 16px;margin:8px 0;background:#1e293b40;border-radius:4px;color:#94a3b8;font-style:italic">$1</blockquote>')
      .replace(/^- (.+)/gm, '<li style="margin:4px 0;color:#94a3b8;list-style:disc;margin-left:20px">$1</li>')
      .replace(/^(\d+)\. (.+)/gm, '<li style="margin:4px 0;color:#94a3b8;list-style:decimal;margin-left:20px">$2</li>')
      .replace(/```[\w]*\n([\s\S]+?)```/g, '<pre style="background:#0f172a;color:#a5f3fc;padding:16px;border-radius:8px;overflow-x:auto;font-size:0.85em;margin:12px 0;border:1px solid #1e293b">$1</pre>')
      .replace(/\n/g, "<br>");
  };

  return (
    <Modal onClose={onClose} title={note.title} wide>
      <div style={styles.viewHeader}>
        <div style={styles.viewMeta}>
          <span style={{ ...styles.categoryBadge, background: note.color + "22", color: note.color, borderColor: note.color + "44" }}>{note.category}</span>
          {note.tags?.map((t) => <span key={t} style={{ ...styles.tag, borderColor: note.color + "44", color: note.color }}>#{t}</span>)}
        </div>
        <div style={styles.viewActions}>
          <button onClick={onEdit} style={styles.viewActionBtn}><Icon name="edit" size={15} />Edit</button>
          <button onClick={onShare} style={styles.viewActionBtn}><Icon name="share" size={15} />Share</button>
          <button onClick={onUpload} style={styles.viewActionBtn}><Icon name="upload" size={15} />Attach</button>
        </div>
      </div>
      <div style={styles.noteContent} dangerouslySetInnerHTML={{ __html: renderContent(note.content) }} />
      {note.attachments?.length > 0 && (
        <div style={styles.attachmentsList}>
          <div style={styles.attachmentsTitle}><Icon name="attach" size={15} />Attachments ({note.attachments.length})</div>
          {note.attachments.map((a, i) => (
            <div key={i} style={styles.attachmentItem}>
              <Icon name="attach" size={14} />
              <span style={styles.attachName}>{a.name}</span>
              <span style={styles.attachSize}>{formatBytes(a.size)}</span>
              <span style={styles.s3Badge}>S3</span>
              <a href={a.url} style={styles.downloadLink} onClick={(e) => e.preventDefault()}>Download</a>
            </div>
          ))}
        </div>
      )}
      {note.shared && note.sharedWith?.length > 0 && (
        <div style={styles.sharedInfo}>
          <Icon name="users" size={14} />
          <span>Shared with: {note.sharedWith.join(", ")}</span>
        </div>
      )}
      <div style={styles.noteTimestamps}>
        <span>Created {new Date(note.createdAt).toLocaleDateString()}</span>
        <span>·</span>
        <span>Updated {getTimeAgo(note.updatedAt)}</span>
        <span>·</span>
        <span style={styles.encryptedBadge}><Icon name="lock" size={12} />AES-256 Encrypted</span>
      </div>
    </Modal>
  );
}

// ─── SHARE MODAL ──────────────────────────────────────────────────────────────
function ShareModal({ note, onClose, onShare }) {
  const [emails, setEmails] = useState("");
  const [permission, setPermission] = useState("view");
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareLink = `https://cloudnotes.app/shared/${note.id}`;

  const handleShare = async () => {
    const list = emails.split(/[,\n]/).map((e) => e.trim()).filter((e) => e.includes("@"));
    if (!list.length) return;
    setSharing(true);
    await onShare(list);
    setSharing(false);
  };

  const copyLink = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <Modal onClose={onClose} title="Share Note">
      <div style={styles.shareSection}>
        <div style={styles.shareNote}>
          <div style={{ ...styles.shareDot, background: note.color }} />
          <span style={styles.shareNoteName}>{note.title}</span>
          {note.shared && <span style={styles.alreadyShared}><Icon name="check" size={12} />Already shared</span>}
        </div>
      </div>

      {note.sharedWith?.length > 0 && (
        <div style={styles.currentCollabs}>
          <div style={styles.sidebarLabel}>Current Collaborators</div>
          {note.sharedWith.map((email, i) => (
            <div key={i} style={styles.collabItem}>
              <div style={styles.collabAvatar}>{email[0].toUpperCase()}</div>
              <span style={styles.collabEmail}>{email}</span>
              <span style={styles.permBadge}>Viewer</span>
            </div>
          ))}
        </div>
      )}

      <div style={styles.formRow}>
        <label style={styles.label}>Invite by email</label>
        <textarea style={{ ...styles.textarea, minHeight: 80 }} placeholder="alice@company.com&#10;bob@company.com" value={emails} onChange={(e) => setEmails(e.target.value)} rows={3} />
      </div>

      <div style={styles.formRow}>
        <label style={styles.label}>Permission</label>
        <div style={styles.permToggle}>
          {["view", "edit", "admin"].map((p) => (
            <button key={p} onClick={() => setPermission(p)} style={{ ...styles.permBtn, ...(permission === p ? styles.permBtnActive : {}) }}>
              <Icon name={p === "view" ? "eye" : p === "edit" ? "edit" : "shield"} size={14} />{p}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.shareLinkBox}>
        <div style={styles.sidebarLabel}>Share Link</div>
        <div style={styles.linkRow}>
          <input style={{ ...styles.input, flex: 1, fontSize: 13, color: "#64748b" }} value={shareLink} readOnly />
          <button onClick={copyLink} style={styles.copyBtn}>{copied ? <><Icon name="check" size={14} />Copied!</> : <><Icon name="copy" size={14} />Copy</>}</button>
        </div>
      </div>

      <div style={styles.modalFooter}>
        <button onClick={onClose} style={styles.cancelBtn}>Cancel</button>
        <button onClick={handleShare} disabled={sharing || !emails.trim()} style={{ ...styles.primaryBtn, opacity: sharing || !emails.trim() ? 0.6 : 1 }}>
          {sharing ? <><div style={styles.spinnerSm} />Sharing…</> : <><Icon name="share" size={16} />Share Note</>}
        </button>
      </div>
    </Modal>
  );
}

// ─── UPLOAD MODAL ─────────────────────────────────────────────────────────────
function UploadModal({ note, onClose, onUpload }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploaded, setUploaded] = useState([]);
  const fileRef = useRef();

  const handleFile = async (file) => {
    setUploading(true);
    setProgress(0);
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 150);
    const result = await onUpload(file);
    clearInterval(interval);
    setProgress(100);
    setTimeout(() => { setUploaded((p) => [...p, result]); setUploading(false); setProgress(0); }, 400);
  };

  const onDrop = (e) => { e.preventDefault(); setDragging(false); const file = e.dataTransfer.files[0]; if (file) handleFile(file); };
  const onFileChange = (e) => { const file = e.target.files[0]; if (file) handleFile(file); };

  return (
    <Modal onClose={onClose} title="Upload to S3">
      <div style={styles.s3Info}>
        <Icon name="cloud" size={16} />
        <span>Files are securely stored in <strong>AWS S3</strong> with server-side encryption (SSE-S3)</span>
      </div>

      <div
        style={{ ...styles.dropZone, ...(dragging ? styles.dropZoneActive : {}), ...(uploading ? styles.dropZoneUploading : {}) }}
        onDragEnter={() => setDragging(true)}
        onDragLeave={() => setDragging(false)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => !uploading && fileRef.current?.click()}
      >
        <input ref={fileRef} type="file" style={{ display: "none" }} onChange={onFileChange} />
        {uploading ? (
          <div style={styles.uploadingState}>
            <div style={styles.uploadProgress}><div style={{ ...styles.uploadProgressFill, width: `${progress}%` }} /></div>
            <span style={styles.uploadText}>Uploading to S3… {progress}%</span>
          </div>
        ) : (
          <>
            <div style={styles.dropIcon}><Icon name="upload" size={32} /></div>
            <div style={styles.dropText}>Drop files here or click to browse</div>
            <div style={styles.dropSubtext}>PDF, DOCX, XLSX, PNG, JPG, ZIP — max 100MB</div>
          </>
        )}
      </div>

      {note.attachments?.length > 0 && (
        <div style={styles.existingFiles}>
          <div style={styles.sidebarLabel}>Existing Attachments</div>
          {note.attachments.map((a, i) => (
            <div key={i} style={styles.attachmentItem}>
              <Icon name="attach" size={14} />
              <span style={styles.attachName}>{a.name}</span>
              <span style={styles.attachSize}>{formatBytes(a.size)}</span>
              <span style={styles.s3Badge}>S3 ✓</span>
            </div>
          ))}
        </div>
      )}

      {uploaded.length > 0 && (
        <div style={styles.uploadedFiles}>
          <div style={styles.sidebarLabel}>Just Uploaded</div>
          {uploaded.map((f, i) => (
            <div key={i} style={{ ...styles.attachmentItem, background: "#10b98120", borderColor: "#10b98140" }}>
              <Icon name="check" size={14} />
              <span style={styles.attachName}>{f.name}</span>
              <span style={styles.attachSize}>{formatBytes(f.size)}</span>
              <span style={{ ...styles.s3Badge, background: "#10b98140", color: "#10b981" }}>Uploaded ✓</span>
            </div>
          ))}
        </div>
      )}

      <div style={styles.modalFooter}>
        <button onClick={onClose} style={styles.primaryBtn}><Icon name="check" size={16} />Done</button>
      </div>
    </Modal>
  );
}

// ─── AUTH SCREEN ──────────────────────────────────────────────────────────────
function AuthScreen({ onLogin, onRegister }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setLoading(true);
    try {
      if (mode === "login") await onLogin(email, password);
      else await onRegister(name, email, password);
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.authScreen}>
      <style>{globalStyles}</style>
      <div style={styles.authBg} />
      <div style={styles.authCard}>
        <div style={styles.authLogo}>
          <div style={styles.logoIcon}><Icon name="cloud" size={28} /></div>
          <span style={styles.authLogoText}>CloudNotes</span>
        </div>
        <p style={styles.authTagline}>Secure • Encrypted • Collaborative</p>
        <div style={styles.authTabs}>
          <button onClick={() => setMode("login")} style={{ ...styles.authTab, ...(mode === "login" ? styles.authTabActive : {}) }}>Sign In</button>
          <button onClick={() => setMode("register")} style={{ ...styles.authTab, ...(mode === "register" ? styles.authTabActive : {}) }}>Register</button>
        </div>
        <div style={styles.authForm}>
          {mode === "register" && <input style={styles.authInput} placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />}
          <input style={styles.authInput} placeholder="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input style={styles.authInput} placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handle()} />
          <button onClick={handle} disabled={loading || !email || !password} style={{ ...styles.authBtn, opacity: loading || !email || !password ? 0.7 : 1 }}>
            {loading ? <><div style={styles.spinnerSm} />{mode === "login" ? "Signing in…" : "Creating account…"}</> : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </div>
        <div style={styles.authFeatures}>
          {[["lock", "End-to-end encryption"], ["cloud", "AWS S3 storage"], ["shield", "SOC2 compliant"], ["users", "Team sharing"]].map(([icon, label]) => (
            <div key={label} style={styles.authFeature}><Icon name={icon} size={14} /><span>{label}</span></div>
          ))}
        </div>
        <p style={styles.authDemo}>Demo: use any email & password</p>
      </div>
    </div>
  );
}

// ─── MODAL WRAPPER ────────────────────────────────────────────────────────────
function Modal({ onClose, title, children, wide }) {
  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ ...styles.modal, ...(wide ? styles.modalWide : {}) }} className="modal-enter">
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>{title}</h2>
          <button onClick={onClose} style={styles.closeBtn}><Icon name="close" size={18} /></button>
        </div>
        <div style={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function getTimeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#080d1a",
  surface: "#0f1629",
  surface2: "#131d35",
  border: "#1e2d4a",
  text: "#e2e8f0",
  textMuted: "#64748b",
  textDim: "#94a3b8",
  accent: "#6366f1",
  accentGlow: "#6366f122",
  success: "#10b981",
  danger: "#ef4444",
};

const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${C.bg}; color: ${C.text}; font-family: 'DM Sans', sans-serif; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: ${C.bg}; }
  ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
  textarea, input, select { font-family: 'DM Sans', sans-serif; }
  code, pre { font-family: 'JetBrains Mono', monospace; }
  .card-hover { transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer; }
  .card-hover:hover { transform: translateY(-2px); }
  .toast-enter { animation: slideUp 0.3s ease; }
  .modal-enter { animation: scaleIn 0.2s ease; }
  @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  @keyframes scaleIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
`;

const styles = {
  app: { display: "flex", height: "100vh", background: C.bg, overflow: "hidden", position: "relative" },
  
  // SIDEBAR
  sidebar: { width: 240, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", transition: "transform 0.3s ease", position: "relative", zIndex: 10, flexShrink: 0 },
  sidebarLogo: { display: "flex", alignItems: "center", gap: 10, padding: "20px 16px", borderBottom: `1px solid ${C.border}` },
  logoIcon: { width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flexShrink: 0 },
  logoText: { fontSize: 17, fontWeight: 700, color: C.text, letterSpacing: "-0.02em" },
  sidebarNav: { padding: "12px 8px", display: "flex", flexDirection: "column", gap: 2 },
  navItem: { display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, background: "none", border: "none", color: C.textMuted, cursor: "pointer", fontSize: 14, fontWeight: 500, width: "100%", transition: "all 0.15s" },
  navItemActive: { background: C.accentGlow, color: C.accent },
  navBadge: { marginLeft: "auto", fontSize: 11, background: C.border, color: C.textMuted, borderRadius: 20, padding: "2px 7px", fontWeight: 600 },
  sidebarSection: { padding: "12px 16px", borderTop: `1px solid ${C.border}`, marginTop: "auto" },
  sidebarLabel: { fontSize: 10, fontWeight: 700, color: C.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 },
  tagCloud: { display: "flex", flexWrap: "wrap", gap: 4 },
  sidebarTag: { fontSize: 11, padding: "3px 8px", borderRadius: 20, border: `1px solid ${C.border}`, background: "none", color: C.textMuted, cursor: "pointer", transition: "all 0.15s", fontWeight: 500 },
  sidebarTagActive: { background: C.accentGlow, borderColor: C.accent, color: C.accent },
  storageBox: { padding: "12px", background: C.bg, borderRadius: 10, border: `1px solid ${C.border}` },
  storageHeader: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textDim, marginBottom: 8, fontWeight: 500 },
  storageBar: { height: 4, background: C.border, borderRadius: 2, overflow: "hidden", marginBottom: 6 },
  storageFill: { width: "16%", height: "100%", background: "linear-gradient(90deg, #6366f1, #8b5cf6)", borderRadius: 2 },
  storageText: { fontSize: 11, color: C.textMuted },
  sidebarUser: { display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderTop: `1px solid ${C.border}` },
  userAvatar: { width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #ec4899)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 14, fontWeight: 700, flexShrink: 0 },
  userInfo: { flex: 1, minWidth: 0 },
  userName: { fontSize: 13, fontWeight: 600, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  userEmail: { fontSize: 11, color: C.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  logoutBtn: { background: "none", border: "none", color: C.textMuted, cursor: "pointer", padding: 6, borderRadius: 6, transition: "all 0.15s", display: "flex", alignItems: "center" },

  // MAIN
  main: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
  topbar: { height: 64, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", background: C.surface, flexShrink: 0 },
  topbarLeft: { display: "flex", alignItems: "center", gap: 12, flex: 1 },
  topbarRight: { display: "flex", alignItems: "center", gap: 10 },
  menuBtn: { background: "none", border: "none", cursor: "pointer", padding: "6px 4px", display: "flex", flexDirection: "column", gap: 4 },
  menuLine: { width: 20, height: 2, background: C.textDim, borderRadius: 2 },
  searchBox: { flex: 1, maxWidth: 480, display: "flex", alignItems: "center", gap: 10, background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10, padding: "0 14px", height: 40, position: "relative" },
  searchInput: { flex: 1, background: "none", border: "none", outline: "none", color: C.text, fontSize: 14 },
  clearSearch: { background: "none", border: "none", color: C.textMuted, cursor: "pointer", display: "flex", alignItems: "center", padding: 2 },
  viewToggle: { display: "flex", background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" },
  viewBtn: { background: "none", border: "none", color: C.textMuted, padding: "7px 10px", cursor: "pointer", transition: "all 0.15s", display: "flex", alignItems: "center" },
  viewBtnActive: { background: C.accentGlow, color: C.accent },
  newNoteBtn: { display: "flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", border: "none", borderRadius: 10, padding: "8px 18px", cursor: "pointer", fontSize: 14, fontWeight: 600, transition: "all 0.15s", boxShadow: "0 4px 12px #6366f140" },

  content: { flex: 1, overflow: "auto", padding: "24px" },
  contentHeader: { display: "flex", alignItems: "baseline", gap: 12, marginBottom: 20 },
  pageTitle: { fontSize: 22, fontWeight: 700, color: C.text, letterSpacing: "-0.02em" },
  noteCount: { fontSize: 13, color: C.textMuted, fontWeight: 500 },

  notesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 },
  notesList: { display: "flex", flexDirection: "column", gap: 10 },

  // CARD
  card: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 18, display: "flex", flexDirection: "column", gap: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.15)", position: "relative" },
  cardList: { flexDirection: "row", gap: 0 },
  cardListBody: { flex: 1 },
  cardHeader: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
  cardTitleRow: { display: "flex", alignItems: "center", gap: 6, flex: 1 },
  pinDot: { width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flexShrink: 0 },
  cardTitle: { fontSize: 15, fontWeight: 600, color: C.text, lineHeight: 1.3, letterSpacing: "-0.01em" },
  cardMeta: { display: "flex", gap: 4, flexShrink: 0 },
  sharedBadge: { display: "flex", alignItems: "center", gap: 3, fontSize: 10, background: "#6366f122", color: "#818cf8", borderRadius: 20, padding: "2px 7px", fontWeight: 600 },
  attachBadge: { display: "flex", alignItems: "center", gap: 3, fontSize: 10, background: "#f59e0b22", color: "#f59e0b", borderRadius: 20, padding: "2px 7px", fontWeight: 600 },
  cardPreview: { fontSize: 13, color: C.textMuted, lineHeight: 1.6, flex: 1 },
  cardTags: { display: "flex", flexWrap: "wrap", gap: 4 },
  tag: { fontSize: 11, padding: "2px 8px", borderRadius: 20, border: "1px solid", fontWeight: 500 },
  cardFooter: { display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 10, borderTop: `1px solid ${C.border}` },
  cardTime: { fontSize: 11, color: C.textMuted },
  cardActions: { display: "flex", gap: 2 },
  actionBtn: { background: "none", border: "none", color: C.textMuted, padding: "5px 6px", borderRadius: 6, cursor: "pointer", transition: "all 0.15s", display: "flex", alignItems: "center" },
  actionBtnDanger: { color: "#ef4444" },

  // STATS BAR
  statsBar: { height: 48, background: C.surface, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, padding: "0 24px", flexShrink: 0 },
  statChip: { display: "flex", alignItems: "center", gap: 6, color: C.textMuted, fontSize: 12 },
  statChipAccent: { color: C.success },
  statValue: { fontWeight: 700, color: C.textDim, fontVariantNumeric: "tabular-nums" },
  statLabel: { fontSize: 11 },

  // LOADING / EMPTY
  loadingState: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 60, color: C.textMuted },
  spinner: { width: 36, height: 36, border: `3px solid ${C.border}`, borderTopColor: C.accent, borderRadius: "50%", animation: "spin 0.8s linear infinite" },
  spinnerSm: { width: 14, height: 14, border: `2px solid rgba(255,255,255,0.3)`, borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" },
  emptyState: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 80, color: C.textMuted },
  emptyIcon: { color: C.border, marginBottom: 8 },
  emptyTitle: { fontSize: 18, fontWeight: 600, color: C.textDim },
  emptySubtitle: { fontSize: 14, color: C.textMuted },

  // MODAL
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16, backdropFilter: "blur(4px)" },
  modal: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, width: "100%", maxWidth: 480, maxHeight: "90vh", overflow: "auto", boxShadow: "0 24px 64px rgba(0,0,0,0.5)" },
  modalWide: { maxWidth: 680 },
  modalHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px 0" },
  modalTitle: { fontSize: 18, fontWeight: 700, color: C.text, letterSpacing: "-0.02em" },
  closeBtn: { background: "none", border: "none", color: C.textMuted, cursor: "pointer", padding: 6, borderRadius: 8, display: "flex", alignItems: "center", transition: "all 0.15s" },
  modalBody: { padding: "16px 24px 24px", display: "flex", flexDirection: "column", gap: 14 },
  modalFooter: { display: "flex", alignItems: "center", paddingTop: 8, borderTop: `1px solid ${C.border}`, marginTop: 4 },

  // FORM
  formRow: { display: "flex", flexDirection: "column", gap: 6 },
  formRow2: { display: "flex", gap: 12 },
  formGroup: { flex: 1, display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 12, fontWeight: 600, color: C.textMuted, letterSpacing: "0.04em", textTransform: "uppercase" },
  input: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 14, outline: "none", width: "100%", transition: "border-color 0.15s" },
  inputWithIcon: { display: "flex", alignItems: "center", gap: 10, background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", color: C.textMuted },
  inputInner: { flex: 1, background: "none", border: "none", outline: "none", color: C.text, fontSize: 14 },
  textarea: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 14px", color: C.text, fontSize: 14, outline: "none", resize: "vertical", width: "100%", lineHeight: 1.6, transition: "border-color 0.15s" },
  select: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 14, outline: "none", width: "100%", cursor: "pointer" },
  colorPicker: { display: "flex", gap: 6, alignItems: "center" },
  colorDot: { width: 22, height: 22, borderRadius: "50%", border: "none", cursor: "pointer", transition: "transform 0.15s" },

  primaryBtn: { display: "flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontSize: 14, fontWeight: 600, transition: "all 0.15s", boxShadow: "0 4px 12px #6366f130" },
  cancelBtn: { display: "flex", alignItems: "center", gap: 8, background: "none", color: C.textMuted, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontSize: 14, fontWeight: 500, marginRight: 8 },
  dangerBtn: { display: "flex", alignItems: "center", gap: 8, background: "#ef444420", color: "#ef4444", border: `1px solid #ef444430`, borderRadius: 8, padding: "10px 16px", cursor: "pointer", fontSize: 14, fontWeight: 500 },

  // NOTE VIEW
  viewHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  viewMeta: { display: "flex", flexWrap: "wrap", gap: 6 },
  categoryBadge: { fontSize: 11, padding: "3px 10px", borderRadius: 20, border: "1px solid", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" },
  viewActions: { display: "flex", gap: 8 },
  viewActionBtn: { display: "flex", alignItems: "center", gap: 6, background: C.surface2, border: `1px solid ${C.border}`, color: C.textDim, borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 500, transition: "all 0.15s" },
  noteContent: { fontSize: 14, lineHeight: 1.8, color: C.textDim, background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18, minHeight: 200 },
  attachmentsList: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14 },
  attachmentsTitle: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 },
  attachmentItem: { display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 4, color: C.textMuted, fontSize: 13 },
  attachName: { flex: 1, color: C.textDim, fontWeight: 500 },
  attachSize: { fontSize: 11, color: C.textMuted },
  s3Badge: { fontSize: 10, padding: "2px 7px", background: "#f59e0b22", color: "#f59e0b", borderRadius: 20, fontWeight: 700 },
  downloadLink: { fontSize: 12, color: C.accent, textDecoration: "none", fontWeight: 600 },
  sharedInfo: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textMuted, background: "#6366f110", border: `1px solid #6366f120`, borderRadius: 8, padding: "8px 12px" },
  noteTimestamps: { display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: C.textMuted },
  encryptedBadge: { display: "flex", alignItems: "center", gap: 4, color: C.success, fontWeight: 600 },

  // SHARE
  shareSection: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14 },
  shareNote: { display: "flex", alignItems: "center", gap: 10 },
  shareDot: { width: 10, height: 10, borderRadius: "50%", flexShrink: 0 },
  shareNoteName: { fontSize: 14, fontWeight: 600, color: C.text, flex: 1 },
  alreadyShared: { display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: C.success, fontWeight: 600 },
  currentCollabs: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 6 },
  collabItem: { display: "flex", alignItems: "center", gap: 8 },
  collabAvatar: { width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: 700 },
  collabEmail: { flex: 1, fontSize: 13, color: C.textDim },
  permBadge: { fontSize: 10, padding: "2px 8px", background: "#6366f122", color: "#818cf8", borderRadius: 20, fontWeight: 600 },
  permToggle: { display: "flex", gap: 6 },
  permBtn: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: C.surface2, border: `1px solid ${C.border}`, color: C.textMuted, borderRadius: 8, padding: "8px 12px", cursor: "pointer", fontSize: 13, fontWeight: 500, transition: "all 0.15s", textTransform: "capitalize" },
  permBtnActive: { background: C.accentGlow, borderColor: C.accent, color: C.accent },
  shareLinkBox: { display: "flex", flexDirection: "column", gap: 8 },
  linkRow: { display: "flex", gap: 8 },
  copyBtn: { display: "flex", alignItems: "center", gap: 6, background: C.accentGlow, border: `1px solid ${C.accent}44`, color: C.accent, borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", transition: "all 0.15s" },

  // UPLOAD
  s3Info: { display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: C.textDim, background: "#f59e0b10", border: `1px solid #f59e0b20`, borderRadius: 8, padding: "10px 14px" },
  dropZone: { border: `2px dashed ${C.border}`, borderRadius: 14, padding: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, cursor: "pointer", transition: "all 0.2s", textAlign: "center" },
  dropZoneActive: { borderColor: C.accent, background: C.accentGlow },
  dropZoneUploading: { cursor: "default", borderColor: C.success, background: "#10b98110" },
  dropIcon: { color: C.textMuted, marginBottom: 4 },
  dropText: { fontSize: 15, fontWeight: 600, color: C.textDim },
  dropSubtext: { fontSize: 12, color: C.textMuted },
  uploadingState: { width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 },
  uploadProgress: { width: "100%", height: 6, background: C.border, borderRadius: 3, overflow: "hidden" },
  uploadProgressFill: { height: "100%", background: "linear-gradient(90deg, #10b981, #06b6d4)", borderRadius: 3, transition: "width 0.3s ease" },
  uploadText: { fontSize: 13, color: C.textDim, fontWeight: 500 },
  existingFiles: { display: "flex", flexDirection: "column", gap: 6 },
  uploadedFiles: { display: "flex", flexDirection: "column", gap: 6 },

  // AUTH
  authScreen: { display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: C.bg, padding: 20, position: "relative", overflow: "hidden" },
  authBg: { position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 50% at 50% 0%, #6366f115 0%, transparent 70%), radial-gradient(ellipse 40% 40% at 80% 80%, #8b5cf610 0%, transparent 60%)", pointerEvents: "none" },
  authCard: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, padding: 36, width: "100%", maxWidth: 400, boxShadow: "0 32px 80px rgba(0,0,0,0.5)", position: "relative", zIndex: 1 },
  authLogo: { display: "flex", alignItems: "center", gap: 12, marginBottom: 6 },
  authLogoText: { fontSize: 26, fontWeight: 800, color: C.text, letterSpacing: "-0.04em" },
  authTagline: { fontSize: 13, color: C.textMuted, marginBottom: 24, letterSpacing: "0.05em" },
  authTabs: { display: "flex", background: C.surface2, borderRadius: 10, padding: 4, marginBottom: 20 },
  authTab: { flex: 1, background: "none", border: "none", color: C.textMuted, borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14, fontWeight: 600, transition: "all 0.15s" },
  authTabActive: { background: C.accentGlow, color: C.accent },
  authForm: { display: "flex", flexDirection: "column", gap: 12 },
  authInput: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10, padding: "12px 16px", color: C.text, fontSize: 14, outline: "none", width: "100%", transition: "border-color 0.15s" },
  authBtn: { background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", border: "none", borderRadius: 10, padding: "13px 20px", cursor: "pointer", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4, boxShadow: "0 4px 16px #6366f140", letterSpacing: "-0.01em" },
  authFeatures: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 20 },
  authFeature: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textMuted },
  authDemo: { textAlign: "center", fontSize: 11, color: C.textMuted, marginTop: 12, opacity: 0.7 },

  // TOAST
  toast: { position: "fixed", bottom: 64, left: "50%", transform: "translateX(-50%)", background: C.success, color: "#fff", borderRadius: 10, padding: "12px 20px", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 8, boxShadow: "0 8px 24px rgba(0,0,0,0.3)", zIndex: 2000, whiteSpace: "nowrap" },
  toastError: { background: C.danger },
};
