import { useState } from "react";
import Icon from "./Icon";
import { styles } from "../styles";

function ActionBtn({ icon, title, onClick, active, danger, color }) {
  return (
    <button
      title={title}
      onClick={onClick}
      style={{
        ...styles.actionBtn,
        ...(active ? { color: color || "#6366f1", background: (color || "#6366f1") + "22" } : {}),
        ...(danger ? styles.actionBtnDanger : {}),
      }}
    >
      <Icon name={icon} size={14} />
    </button>
  );
}

export function getTimeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NoteCard({ note, viewMode, onView, onEdit, onDelete, onShare, onPin, onUpload }) {
  const [hovered, setHovered] = useState(false);
  const preview = note.content.replace(/[#*`[\]]/g, "").slice(0, viewMode === "list" ? 120 : 160);

  return (
    <div
      style={{
        ...styles.card,
        ...(viewMode === "list" ? styles.cardList : {}),
        borderTop: `3px solid ${note.color || "#6366f1"}`,
        boxShadow: hovered
          ? `0 8px 32px ${note.color}22, 0 2px 8px rgba(0,0,0,0.12)`
          : styles.card.boxShadow,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onView}
      className="card-hover"
    >
      <div style={viewMode === "list" ? styles.cardListBody : {}}>
        <div style={styles.cardHeader}>
          <div style={styles.cardTitleRow}>
            {note.pinned && (
              <span style={{ ...styles.pinDot, background: note.color }}>
                <Icon name="pin" size={10} />
              </span>
            )}
            <h3 style={styles.cardTitle}>{note.title}</h3>
          </div>
          <div style={styles.cardMeta}>
            {note.shared && (
              <span style={styles.sharedBadge}>
                <Icon name="users" size={11} />shared
              </span>
            )}
            {note.attachments?.length > 0 && (
              <span style={styles.attachBadge}>
                <Icon name="attach" size={11} />{note.attachments.length}
              </span>
            )}
          </div>
        </div>
        <p style={styles.cardPreview}>{preview}…</p>
        <div style={styles.cardTags}>
          {(note.tags || []).slice(0, 3).map((t) => (
            <span key={t} style={{ ...styles.tag, borderColor: note.color + "44", color: note.color }}>
              #{t}
            </span>
          ))}
        </div>
      </div>
      <div style={styles.cardFooter}>
        <span style={styles.cardTime}>{getTimeAgo(note.updatedAt)}</span>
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
