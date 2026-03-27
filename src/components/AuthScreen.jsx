import { useState } from "react";
import Icon from "./Icon";
import { styles, globalStyles } from "../styles";

export default function AuthScreen({ onLogin, onRegister }) {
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
    } finally {
      setLoading(false);
    }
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
          <button onClick={() => setMode("login")} style={{ ...styles.authTab, ...(mode === "login" ? styles.authTabActive : {}) }}>
            Sign In
          </button>
          <button onClick={() => setMode("register")} style={{ ...styles.authTab, ...(mode === "register" ? styles.authTabActive : {}) }}>
            Register
          </button>
        </div>

        <div style={styles.authForm}>
          {mode === "register" && (
            <input style={styles.authInput} placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
          )}
          <input style={styles.authInput} placeholder="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input
            style={styles.authInput}
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handle()}
          />
          <button
            onClick={handle}
            disabled={loading || !email || !password}
            style={{ ...styles.authBtn, opacity: loading || !email || !password ? 0.7 : 1 }}
          >
            {loading
              ? <><div style={styles.spinnerSm} />{mode === "login" ? "Signing in…" : "Creating account…"}</>
              : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </div>

        <div style={styles.authFeatures}>
          {[
            ["lock", "End-to-end encryption"],
            ["cloud", "AWS S3 storage"],
            ["shield", "SOC2 compliant"],
            ["users", "Team sharing"],
          ].map(([icon, label]) => (
            <div key={label} style={styles.authFeature}>
              <Icon name={icon} size={14} /><span>{label}</span>
            </div>
          ))}
        </div>
        <p style={styles.authDemo}>Demo: use any email & password</p>
      </div>
    </div>
  );
}
