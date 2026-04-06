import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// ── Icons ────────────────────────────────────────────────────────────────────
const Ic = ({ d, size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const paths = {
  dash:     "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  folder:   "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z",
  wf:       "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
  user:     "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  logout:   "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9",
  bell:     "M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0",
  moon:     "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
  sun:      "M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 5a7 7 0 1 0 0 14A7 7 0 0 0 12 5z",
  refresh:  "M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0 1 14.85-3.36L23 10 M20.49 15a9 9 0 0 1-14.85 3.36L1 14",
  plus:     "M12 5v14 M5 12h14",
  manage:   "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
};

const css = `
.shell { display:flex; min-height:100vh; }

/* ── Sidebar ── */
.sidebar {
  width: var(--sidebar-w); background: var(--surface);
  border-right: 1px solid var(--border);
  display:flex; flex-direction:column;
  position:fixed; top:0; left:0; bottom:0; z-index:100;
}
.sb-header {
  padding: 20px 18px;
  border-bottom: 1px solid var(--border);
  background: var(--oak-green-dark);
}
.sb-logo svg { width: 170px; }

.sb-nav { flex:1; padding: 14px 10px; overflow-y:auto; }
.sb-section-label {
  font-size: 10px; font-weight:600; color: var(--muted);
  text-transform:uppercase; letter-spacing:.08em;
  padding: 0 8px; margin: 14px 0 5px;
}
.sb-item {
  display:flex; align-items:center; gap:9px;
  padding: 9px 10px; border-radius:8px;
  font-size:13px; font-weight:500; color:var(--muted);
  cursor:pointer; transition: all .15s; margin-bottom:2px;
}
.sb-item:hover { background:var(--surface2); color:var(--text); }
.sb-item.active { background:rgba(0,107,60,0.15); color:var(--oak-green-mid); }
.sb-badge {
  margin-left:auto; background:var(--red);
  color:white; font-size:10px; font-weight:700;
  padding: 1px 6px; border-radius:20px;
  font-family:'JetBrains Mono',monospace;
}

.sb-footer {
  padding:14px 10px; border-top:1px solid var(--border);
}
.sb-user {
  display:flex; align-items:center; gap:10px;
  padding:8px 10px; border-radius:8px; cursor:pointer;
  transition:background .15s;
}
.sb-user:hover { background:var(--surface2); }
.sb-avatar {
  width:34px; height:34px; border-radius:8px;
  background: linear-gradient(135deg, var(--oak-green), var(--oak-green-mid));
  display:flex; align-items:center; justify-content:center;
  font-size:14px; font-weight:700; color:white; flex-shrink:0;
}
.sb-uname { font-size:13px; font-weight:600; }
.sb-udept { font-size:11px; color:var(--muted); }

/* ── Main area ── */
.main-area { margin-left:var(--sidebar-w); flex:1; display:flex; flex-direction:column; }

/* ── Topbar ── */
.topbar {
  height: var(--topbar-h);
  background:var(--surface); border-bottom:1px solid var(--border);
  padding: 0 24px;
  display:flex; align-items:center; gap:10px;
  position:sticky; top:0; z-index:50;
}
.tb-title { font-size:17px; font-weight:700; flex:1; }
.tb-alert-badge {
  font-size:11px; background:var(--red); color:white;
  padding:2px 8px; border-radius:20px;
  font-family:'JetBrains Mono',monospace; font-weight:600;
}
.tb-live { display:flex; align-items:center; gap:6px; font-size:11px; color:var(--muted); font-family:'JetBrains Mono',monospace; }
.live-dot { width:7px; height:7px; border-radius:50%; background:var(--green); animation:pulse 2s infinite; }

.icon-btn {
  width:36px; height:36px; border-radius:8px;
  display:flex; align-items:center; justify-content:center;
  cursor:pointer; background:var(--surface2);
  border:1px solid var(--border); color:var(--muted);
  transition:all .15s; position:relative;
}
.icon-btn:hover { color:var(--text); border-color:var(--oak-green-mid); }
.icon-btn .notif-dot {
  position:absolute; top:6px; right:6px;
  width:6px; height:6px; border-radius:50%; background:var(--red);
}

.tb-btn {
  display:flex; align-items:center; gap:6px;
  padding:8px 13px; border-radius:8px;
  font-size:12px; font-weight:600; cursor:pointer;
  border:1px solid var(--border);
  background:var(--surface2); color:var(--text);
  transition:all .15s; white-space:nowrap;
}
.tb-btn:hover { border-color:var(--oak-green-mid); color:var(--oak-green-mid); }
.tb-btn.primary {
  background:var(--oak-green); color:white; border-color:var(--oak-green);
}
.tb-btn.primary:hover { background:var(--oak-green-mid); border-color:var(--oak-green-mid); color:white; }

/* ── Page content ── */
.page-content { padding:26px; flex:1; }
`;

// ── Logo ─────────────────────────────────────────────────────────────────────
function SidebarLogo() {
  return (
    <div className="sb-logo">
      {/* TODO: Replace with <img src="/assets/logo.png"> once official asset is placed in public/ */}
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 68" fill="none">
        <g transform="translate(0,4)">
          <rect x="13" y="22" width="4" height="8" rx="1" fill="white"/>
          <ellipse cx="15" cy="18" rx="11" ry="7" fill="white"/>
          <ellipse cx="15" cy="12" rx="8"  ry="6" fill="white"/>
          <ellipse cx="15" cy="7"  rx="5"  ry="5" fill="white"/>
        </g>
        <text x="35" y="26" fontFamily="'DM Sans',Georgia,serif" fontSize="16" fontWeight="700" fill="white" letterSpacing="1.5">OAKLAND</text>
        <text x="35" y="40" fontFamily="'DM Sans',Georgia,serif" fontSize="8"  fontWeight="400" fill="rgba(255,255,255,0.7)" letterSpacing="2.5">COUNTY MICHIGAN</text>
        <text x="35" y="55" fontFamily="Georgia,'Times New Roman',serif" fontSize="9" fontStyle="italic" fill="rgba(255,255,255,0.85)">All ways, MOVING FORWARD</text>
      </svg>
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function DashboardLayout({ user, dark, setDark, onLogout, children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [alertCount] = useState(3); // TODO: wire to real watch data

  const navItems = [
    { label: "Monitor", items: [
      { id: "/dashboard", label: "Dashboard", icon: paths.dash, badge: alertCount },
      { id: "/folders",   label: "Kofax Folders", icon: paths.folder },
      { id: "/workflows", label: "LF Workflows",  icon: paths.wf },
    ]},
    { label: "Admin", items: [
      { id: "/settings", label: "Settings", icon: paths.settings },
      { id: "/users",    label: "Users",    icon: paths.user },
    ]},
  ];

  const pageTitle = {
    "/dashboard": "Dashboard",
    "/folders":   "Kofax Folders",
    "/workflows": "LF Workflows",
    "/settings":  "Settings",
    "/users":     "Users",
  }[pathname] ?? "OakWatch";

  return (
    <>
      <style>{css}</style>
      <div className="shell">
        {/* ── Sidebar ── */}
        <aside className="sidebar">
          <div className="sb-header"><SidebarLogo /></div>

          <nav className="sb-nav">
            {navItems.map((section) => (
              <div key={section.label}>
                <div className="sb-section-label">{section.label}</div>
                {section.items.map((item) => (
                  <div key={item.id}
                    className={`sb-item ${pathname === item.id ? "active" : ""}`}
                    onClick={() => navigate(item.id)}>
                    <Ic d={item.icon} />
                    {item.label}
                    {item.badge > 0 && <span className="sb-badge">{item.badge}</span>}
                  </div>
                ))}
              </div>
            ))}
          </nav>

          <div className="sb-footer">
            <div className="sb-user" onClick={onLogout} title="Click to sign out">
              <div className="sb-avatar">{user.name?.[0] ?? "U"}</div>
              <div>
                <div className="sb-uname">{user.name}</div>
                <div className="sb-udept">{user.dept}</div>
              </div>
              <Ic d={paths.logout} size={13} />
            </div>
          </div>
        </aside>

        {/* ── Main area ── */}
        <div className="main-area">
          {/* Topbar */}
          <div className="topbar">
            <div className="tb-title">
              {pageTitle}
              {alertCount > 0 && pathname === "/dashboard" && (
                <span className="tb-alert-badge" style={{ marginLeft: 10 }}>
                  {alertCount} ALERT{alertCount > 1 ? "S" : ""}
                </span>
              )}
            </div>

            <div className="tb-live">
              <div className="live-dot" /> LIVE
            </div>

            {/* These buttons are passed down via context in a real app */}
            <button className="tb-btn primary" id="btn-add-watch">
              <Ic d={paths.plus} size={12} /> Add Watch
            </button>
            <button className="tb-btn" id="btn-manage-watch">
              <Ic d={paths.manage} size={12} /> Manage
            </button>
            <div className="icon-btn" id="btn-refresh" title="Refresh now">
              <Ic d={paths.refresh} size={14} />
            </div>
            <div className="icon-btn" onClick={() => setDark((d) => !d)} title="Toggle theme">
              <Ic d={dark ? paths.sun : paths.moon} size={14} />
            </div>
            <div className="icon-btn" title="Notifications">
              <Ic d={paths.bell} size={14} />
              {alertCount > 0 && <div className="notif-dot" />}
            </div>
          </div>

          {/* Page content */}
          <main className="page-content fade-in">{children}</main>
        </div>
      </div>
    </>
  );
}
