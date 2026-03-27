import Modal from "./Modal";
import Icon from "./Icon";
import { styles } from "../styles";
import { getTimeAgo } from "./NoteCard";

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

function renderMarkdown(text) {
  return text
    .replace(/^# (.+)/gm, '<h1 style="font-size:1.5em;font-weight:700;margin:16px 0 8px;color:#e2e8f0">$1</h1>')
    .replace(/^## (.+)/gm, '<h2 style="font-size:1.25em;font-weight:600;margin:14px 0 6px;color:#cbd5e1">$1</h2>')
    .replace(/^### (.+)/gm, '<h3 style="font-size:1.1em;font-weight:600;margin:12px 0 4px;color:#94a3b8">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#e2e8f0;font-weight:700">$1</strong>')
    .replace(/`(.+?)`/g, '<code style="background:#1e293b;color:#818cf8;padding:2px 6px;border-radius:4px;font-size:0.875em">$1</code>')
    .replace(/^> (.+)/gm, '<blockquote style="border-left:3px solid #6366f1;padding:8px 16px;margin:8px 0;background:#1e293b40;border-radius:4px;color:#94a3b8;font-style:italic">$1</blockquote>')
    .replace(/^- (.+)/gm, '<li style="margin:4px 0;color:#94a3b8;list-style:disc;margin-left:20px">$1</li>')
    .replace(/^(\d+)\. (.+)/gm, '<li style="margin:4px 0;color:#94a3b8;list-style:decimal;margin-left:20px">$2</li>')
    .replace(/```[\w]*\n([\s\S]+?)```/g, '<pre style="background:#0f172a;color:#a5f3fc;padding:16px;border-radius:8px;overflow-x:auto;font-size:0.85em;margin:12px 0;border:1px solid #1e293b;font-family:JetBrains Mono,monospace">$1</pre>')
    .replace(/\n/g, "<br>");
}

export default function NoteViewModal({ note, onClose, onEdit, onShare, onUpload }) {
  return (
    <Modal onClose={onClose} title={note.title} wide>
      <div style={styles.viewHeader}>
        <div style={styles.viewMeta}>
          <span style={{ ...styles.categoryBadge, background: note.color + "22", color: note.color, borderColor: note.color + "44" }}>
            {note.category}
          </span>
          {note.tags?.map((t) => (
            <span key={t} style={{ ...styles.tag, borderColor: note.color + "44", color: note.color }}>#{t}</span>
          ))}
        </div>
        <div style={styles.viewActions}>
          <button onClick={onEdit} style={styles.viewActionBtn}><Icon name="edit" size={15} />Edit</button>
          <button onClick={onShare} style={styles.viewActionBtn}><Icon name="share" size={15} />Share</button>
          <button onClick={onUpload} style={styles.viewActionBtn}><Icon name="upload" size={15} />Attach</button>
        </div>
      </div>

      <div style={styles.noteContent} dangerouslySetInnerHTML={{ __html: renderMarkdown(note.content) }} />

      {note.attachments?.length > 0 && (
        <div style={styles.attachmentsList}>
          <div style={styles.attachmentsTitle}>
            <Icon name="attach" size={15} />Attachments ({note.attachments.length})
          </div>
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
