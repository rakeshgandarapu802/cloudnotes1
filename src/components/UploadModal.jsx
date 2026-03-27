import { useState, useRef } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import { styles } from "../styles";

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

export default function UploadModal({ note, onClose, onUpload }) {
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
    setTimeout(() => {
      setUploaded((p) => [...p, result]);
      setUploading(false);
      setProgress(0);
    }, 400);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  return (
    <Modal onClose={onClose} title="Upload to S3">
      <div style={styles.s3Info}>
        <Icon name="cloud" size={16} />
        <span>Files are securely stored in <strong>AWS S3</strong> with server-side encryption (SSE-S3)</span>
      </div>

      <div
        style={{
          ...styles.dropZone,
          ...(dragging ? styles.dropZoneActive : {}),
          ...(uploading ? styles.dropZoneUploading : {}),
        }}
        onDragEnter={() => setDragging(true)}
        onDragLeave={() => setDragging(false)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => !uploading && fileRef.current?.click()}
      >
        <input ref={fileRef} type="file" style={{ display: "none" }} onChange={onFileChange} />
        {uploading ? (
          <div style={styles.uploadingState}>
            <div style={styles.uploadProgress}>
              <div style={{ ...styles.uploadProgressFill, width: `${progress}%` }} />
            </div>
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
        <button onClick={onClose} style={styles.primaryBtn}>
          <Icon name="check" size={16} />Done
        </button>
      </div>
    </Modal>
  );
}
