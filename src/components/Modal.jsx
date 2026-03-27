import Icon from "./Icon";
import { styles } from "../styles";

export default function Modal({ onClose, title, children, wide }) {
  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ ...styles.modal, ...(wide ? styles.modalWide : {}) }} className="modal-enter">
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>{title}</h2>
          <button onClick={onClose} style={styles.closeBtn}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div style={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
}
