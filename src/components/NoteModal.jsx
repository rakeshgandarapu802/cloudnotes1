import { useState } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import { styles } from "../styles";

const COLORS = ["#6366f1", "#ec4899", "#10b981", "#f59e0b", "#8b5cf6", "#06b6d4", "#ef4444", "#84cc16"];
const CATEGORIES = ["Work", "Personal", "Tech", "Meetings", "Other"];

export default function NoteModal({ note, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [tags, setTags] = useState((note?.tags || []).join(", "));
  const [color, setColor] = useState(note?.color || "#6366f1");
  const [category, setCategory] = useState(note?.category || "Work");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    await onSave({
      title,
      content,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      color,
      category,
      pinned: note?.pinned || false,
      shared: note?.shared || false,
      sharedWith: note?.sharedWith || [],
      attachments: note?.attachments || [],
    });
    setSaving(false);
  };

  return (
    <Modal onClose={onClose} title={note ? "Edit Note" : "New Note"} wide>
      <div style={styles.formRow}>
        <input
          style={styles.input}
          placeholder="Note title…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
      </div>

      <div style={styles.formRow2}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Category</label>
          <select style={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Color</label>
          <div style={styles.colorPicker}>
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                style={{
                  ...styles.colorDot,
                  background: c,
                  transform: color === c ? "scale(1.3)" : "scale(1)",
                  outline: color === c ? `2px solid ${c}` : "none",
                  outlineOffset: "2px",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div style={styles.formRow}>
        <textarea
          style={styles.textarea}
          placeholder="Write your note… (Markdown supported)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={12}
        />
      </div>

      <div style={styles.formRow}>
        <div style={styles.inputWithIcon}>
          <Icon name="tag" size={16} />
          <input
            style={styles.inputInner}
            placeholder="Tags: cloud, work, react (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>
      </div>

      <div style={styles.modalFooter}>
        {note && onDelete && (
          <button onClick={onDelete} style={styles.dangerBtn}>
            <Icon name="trash" size={16} />Delete
          </button>
        )}
        <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
          <button onClick={onClose} style={styles.cancelBtn}>Cancel</button>
          <button
            onClick={handleSave}
            disabled={saving || !title.trim()}
            style={{ ...styles.primaryBtn, opacity: saving || !title.trim() ? 0.6 : 1 }}
          >
            {saving
              ? <><div style={styles.spinnerSm} />Saving…</>
              : <><Icon name="save" size={16} />Save Note</>}
          </button>
        </div>
      </div>
    </Modal>
  );
}
