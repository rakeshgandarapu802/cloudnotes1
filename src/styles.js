export const C = {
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

export const globalStyles = `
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
  @keyframes slideUp { from { transform: translateY(20px) translateX(-50%); opacity: 0; } to { transform: translateY(0) translateX(-50%); opacity: 1; } }
  @keyframes scaleIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

export const styles = {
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
  searchBox: { flex: 1, maxWidth: 480, display: "flex", alignItems: "center", gap: 10, background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10, padding: "0 14px", height: 40 },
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
  statChipAccent: { color: "#10b981" },
  statValue: { fontWeight: 700, color: C.textDim, fontVariantNumeric: "tabular-nums" },
  statLabel: { fontSize: 11 },

  // LOADING / EMPTY
  loadingState: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 60, color: C.textMuted },
  spinner: { width: 36, height: 36, border: `3px solid ${C.border}`, borderTopColor: C.accent, borderRadius: "50%", animation: "spin 0.8s linear infinite" },
  spinnerSm: { width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" },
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
  dangerBtn: { display: "flex", alignItems: "center", gap: 8, background: "#ef444420", color: "#ef4444", border: "1px solid #ef444430", borderRadius: 8, padding: "10px 16px", cursor: "pointer", fontSize: 14, fontWeight: 500 },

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
  sharedInfo: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textMuted, background: "#6366f110", border: "1px solid #6366f120", borderRadius: 8, padding: "8px 12px" },
  noteTimestamps: { display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: C.textMuted },
  encryptedBadge: { display: "flex", alignItems: "center", gap: 4, color: "#10b981", fontWeight: 600 },

  // SHARE
  shareSection: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14 },
  shareNote: { display: "flex", alignItems: "center", gap: 10 },
  shareDot: { width: 10, height: 10, borderRadius: "50%", flexShrink: 0 },
  shareNoteName: { fontSize: 14, fontWeight: 600, color: C.text, flex: 1 },
  alreadyShared: { display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#10b981", fontWeight: 600 },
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
  s3Info: { display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: C.textDim, background: "#f59e0b10", border: "1px solid #f59e0b20", borderRadius: 8, padding: "10px 14px" },
  dropZone: { border: `2px dashed ${C.border}`, borderRadius: 14, padding: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, cursor: "pointer", transition: "all 0.2s", textAlign: "center" },
  dropZoneActive: { borderColor: C.accent, background: C.accentGlow },
  dropZoneUploading: { cursor: "default", borderColor: "#10b981", background: "#10b98110" },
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
  toast: { position: "fixed", bottom: 64, left: "50%", transform: "translateX(-50%)", background: "#10b981", color: "#fff", borderRadius: 10, padding: "12px 20px", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 8, boxShadow: "0 8px 24px rgba(0,0,0,0.3)", zIndex: 2000, whiteSpace: "nowrap" },
  toastError: { background: "#ef4444" },
};
