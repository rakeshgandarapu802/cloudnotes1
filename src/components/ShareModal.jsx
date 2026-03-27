import { useState } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import { styles } from "../styles";

export default function ShareModal({ note, onClose, onShare }) {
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

  const copyLink = () => {
    navigator.clipboard?.writeText(shareLink).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal onClose={onClose} title="Share Note">
      <div style={styles.shareSection}>
        <div style={styles.shareNote}>
          <div style={{ ...styles.shareDot, background: note.color }} />
          <span style={styles.shareNoteName}>{note.title}</span>
          {note.shared && (
            <span style={styles.alreadyShared}>
              <Icon name="check" size={12} />Already shared
            </span>
          )}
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
        <textarea
          style={{ ...styles.textarea, minHeight: 80 }}
          placeholder={"alice@company.com\nbob@company.com"}
          value={emails}
          onChange={(e) => setEmails(e.target.value)}
          rows={3}
        />
      </div>

      <div style={styles.formRow}>
        <label style={styles.label}>Permission</label>
        <div style={styles.permToggle}>
          {["view", "edit", "admin"].map((p) => (
            <button
              key={p}
              onClick={() => setPermission(p)}
              style={{ ...styles.permBtn, ...(permission === p ? styles.permBtnActive : {}) }}
            >
              <Icon name={p === "view" ? "eye" : p === "edit" ? "edit" : "shield"} size={14} />{p}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.shareLinkBox}>
        <div style={styles.sidebarLabel}>Share Link</div>
        <div style={styles.linkRow}>
          <input style={{ ...styles.input, flex: 1, fontSize: 13, color: "#64748b" }} value={shareLink} readOnly />
          <button onClick={copyLink} style={styles.copyBtn}>
            {copied ? <><Icon name="check" size={14} />Copied!</> : <><Icon name="copy" size={14} />Copy</>}
          </button>
        </div>
      </div>

      <div style={styles.modalFooter}>
        <button onClick={onClose} style={styles.cancelBtn}>Cancel</button>
        <button
          onClick={handleShare}
          disabled={sharing || !emails.trim()}
          style={{ ...styles.primaryBtn, opacity: sharing || !emails.trim() ? 0.6 : 1 }}
        >
          {sharing
            ? <><div style={styles.spinnerSm} />Sharing…</>
            : <><Icon name="share" size={16} />Share Note</>}
        </button>
      </div>
    </Modal>
  );
}
