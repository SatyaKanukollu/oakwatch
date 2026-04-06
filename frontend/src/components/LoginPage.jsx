import { useState } from "react";
import { authApi } from "../api/client.js";

// ── Styles ────────────────────────────────────────────────────────────────────
const css = `
.login-root {
  min-height: 100vh;
  display: flex;
  background: var(--bg);
  background-image:
    radial-gradient(ellipse 70% 50% at 30% 0%, rgba(0,107,60,0.18), transparent),
    radial-gradient(ellipse 50% 40% at 90% 100%, rgba(0,107,60,0.12), transparent);
}

/* Left branding panel */
.login-panel {
  width: 420px;
  flex-shrink: 0;
  background: var(--oak-green-dark);
  background-image: linear-gradient(160deg, var(--oak-green-dark) 0%, var(--oak-green-deep) 100%);
  display: flex;
  flex-direction: column;
  padding: 48px 44px;
  position: relative;
  overflow: hidden;
}
.login-panel::after {
  content: '';
  position: absolute;
  right: -80px; top: -80px;
  width: 300px; height: 300px;
  border-radius: 50%;
  background: rgba(0,107,60,0.3);
  pointer-events: none;
}
.lp-logo { margin-bottom: 48px; }
.lp-logo svg { width: 200px; }
.lp-tagline {
  font-size: 28px; font-weight: 700; color: white; line-height: 1.3;
  margin-bottom: 16px; position: relative; z-index: 1;
}
.lp-desc { font-size: 14px; color: rgba(255,255,255,0.6); line-height: 1.7; }
.lp-features { margin-top: auto; display: flex; flex-direction: column; gap: 16px; }
.lp-feat {
  display: flex; align-items: center; gap: 12px;
  font-size: 13px; color: rgba(255,255,255,0.75);
}
.lp-feat-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--oak-green-mid); flex-shrink: 0;
}

/* Right form panel */
.login-form-wrap {
  flex: 1; display: flex; align-items: center; justify-content: center; padding: 40px;
}
.login-card {
  width: 100%; max-width: 400px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px; padding: 40px 36px;
  box-shadow: 0 24px 60px rgba(0,0,0,0.3);
  animation: fadeIn 0.3s ease-out;
}
.lc-header { margin-bottom: 32px; }
.lc-title { font-size: 22px; font-weight: 700; margin-bottom: 4px; }
.lc-sub { font-size: 13px; color: var(--muted); }

.form-group { margin-bottom: 18px; }
.form-label {
  display: block; font-size: 11px; font-weight: 600;
  color: var(--muted); text-transform: uppercase;
  letter-spacing: 0.07em; margin-bottom: 7px;
}
.form-input {
  width: 100%; padding: 11px 14px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 8px; color: var(--text);
  font-size: 14px; transition: border-color 0.2s; outline: none;
}
.form-input:focus { border-color: var(--oak-green-mid); }
.form-error { font-size: 12px; color: var(--red); margin-top: 5px; }

.btn-login {
  width: 100%; padding: 13px;
  background: var(--oak-green);
  border: none; border-radius: 8px;
  color: white; font-weight: 700; font-size: 15px;
  transition: background 0.2s; margin-top: 4px;
}
.btn-login:hover:not(:disabled) { background: var(--oak-green-mid); }
.btn-login:disabled { opacity: 0.65; cursor: not-allowed; }

.login-links {
  display: flex; justify-content: space-between;
  margin-top: 20px; font-size: 12px; color: var(--muted);
}
.login-link { color: var(--oak-green-mid); cursor: pointer; }
.login-link:hover { text-decoration: underline; }

.login-footer-note {
  text-align: center; font-size: 11px;
  color: var(--muted); margin-top: 28px;
  padding-top: 20px; border-top: 1px solid var(--border);
}

@media (max-width: 768px) {
  .login-panel { display: none; }
}
`;

// ── Oakland County Logo (inline) ──────────────────────────────────────────────
function OakLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" fill="none">
      <g transform="translate(0,5)">
        <rect x="13" y="23" width="4" height="8" rx="1" fill="white"/>
        <ellipse cx="15" cy="19" rx="11" ry="7" fill="white"/>
        <ellipse cx="15" cy="13" rx="8"  ry="6" fill="white"/>
        <ellipse cx="15" cy="7"  rx="5"  ry="5" fill="white"/>
      </g>
      <text x="36" y="28" fontFamily="'DM Sans',Georgia,serif" fontSize="17" fontWeight="700" fill="white" letterSpacing="1.5">OAKLAND</text>
      <text x="36" y="42" fontFamily="'DM Sans',Georgia,serif" fontSize="8"  fontWeight="400" fill="rgba(255,255,255,0.7)" letterSpacing="2.5">COUNTY MICHIGAN</text>
      <text x="36" y="57" fontFamily="Georgia,'Times New Roman',serif" fontSize="9" fontStyle="italic" fill="rgba(255,255,255,0.85)">All ways, MOVING FORWARD</text>
    </svg>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!username.trim() || !password) { setError("Please enter your credentials."); return; }
    setLoading(true); setError("");
    try {
      // Real call: const { user, token } = await authApi.login(username, password);
      // ── MOCK (remove once backend is connected) ──
      await new Promise((r) => setTimeout(r, 900));
      const user  = { name: "Ram Prasad", email: username, dept: "FOC", role: "admin" };
      const token = "mock-jwt-token-replace-me";
      // ────────────────────────────────────────────
      onLogin(user, token);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="login-root">
        {/* Left branding */}
        <div className="login-panel">
          <div className="lp-logo"><OakLogo /></div>
          <div className="lp-tagline">Enterprise<br/>Monitoring Dashboard</div>
          <p className="lp-desc">
            Real-time visibility into Laserfiche Forms, Workflows,
            and Kofax directories across all Oakland County court departments.
          </p>
          <div className="lp-features">
            {[
              "Live folder & workflow counts",
              "Department-level filtering",
              "Instant alert notifications",
              "Audit-ready activity log",
            ].map((f) => (
              <div className="lp-feat" key={f}>
                <div className="lp-feat-dot" />
                {f}
              </div>
            ))}
          </div>
        </div>

        {/* Right form */}
        <div className="login-form-wrap">
          <div className="login-card">
            <div className="lc-header">
              <div className="lc-title">Sign in to OakWatch</div>
              <div className="lc-sub">Use your Oakland County service account</div>
            </div>

            {error && <div className="form-error" style={{ marginBottom: 16 }}>⚠ {error}</div>}

            <div className="form-group">
              <label className="form-label">Username / Email</label>
              <input className="form-input" placeholder="svc_account@oakgov.com"
                value={username} onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()} />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()} />
            </div>

            <button className="btn-login" onClick={handleSubmit} disabled={loading}>
              {loading ? "Authenticating..." : "Sign In"}
            </button>

            <div className="login-links">
              <span className="login-link">Forgot password?</span>
              <span className="login-link">Request Access</span>
            </div>

            <div className="login-footer-note">
              Oakland County IT — For support call (248) 858-0000
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
