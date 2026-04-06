import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { watchesApi } from "../api/client.js";

// ── Mock data (replace with real API once backend ready) ──────────────────────
const MOCK_WATCHES = [
  // LF Forms
  { id: 1,  name: "LF Forms – Circuit Civil",        dept: "Circuit Court", type: "lf-forms", path: "\\\\lf1p\\d$\\Forms\\CircuitCivil",    count: 0 },
  { id: 2,  name: "LF Forms – Circuit Criminal",     dept: "Circuit Court", type: "lf-forms", path: "\\\\lf1p\\d$\\Forms\\CircuitCriminal", count: 0 },
  { id: 3,  name: "LF Forms – Probate",              dept: "Probate",       type: "lf-forms", path: "\\\\lf1p\\d$\\Forms\\Probate",         count: 2 },
  { id: 4,  name: "LF Forms – FOC",                  dept: "FOC",           type: "lf-forms", path: "\\\\lf1p\\d$\\Forms\\FOC",             count: 0 },
  { id: 5,  name: "LF Forms – Juvenile",             dept: "Juvenile",      type: "lf-forms", path: "\\\\lf1p\\d$\\Forms\\Juvenile",        count: 0 },
  { id: 6,  name: "LF Forms – Clerks",               dept: "Clerks",        type: "lf-forms", path: "\\\\lf1p\\d$\\Forms\\Clerks",          count: 1 },
  // Workflows
  { id: 7,  name: "WF – Circuit Import",             dept: "Circuit Court", type: "workflow",  path: "Workflow\\CircuitImport",               count: 0 },
  { id: 8,  name: "WF – Probate Archive",            dept: "Probate",       type: "workflow",  path: "Workflow\\ProbateArchive",              count: 5 },
  { id: 9,  name: "WF – FOC AutoForms",              dept: "FOC",           type: "workflow",  path: "Workflow\\FOCAutoForms",                count: 0 },
  { id: 10, name: "WF – HR Onboarding",              dept: "HR",            type: "workflow",  path: "Workflow\\HROnboarding",                count: 0 },
  { id: 11, name: "WF – Juvenile Processing",        dept: "Juvenile",      type: "workflow",  path: "Workflow\\JuvenileProcessing",          count: 3 },
  { id: 12, name: "WF – Treasurer Receipts",         dept: "Treasurer",     type: "workflow",  path: "Workflow\\TreasurerReceipts",           count: 0 },
  // Kofax
  { id: 13, name: "Kofax – Circuit PreProcess",      dept: "Circuit Court", type: "kofax",     path: "\\\\crt1p\\d$\\Oakdocs\\Processing\\Circuit",              count: 0 },
  { id: 14, name: "Kofax – Probate MiFile",          dept: "Probate",       type: "kofax",     path: "\\\\crt1p\\d$\\ProbateCT\\MiFile",                         count: 0 },
  { id: 15, name: "Kofax – FOC Laserfiche",          dept: "FOC",           type: "kofax",     path: "\\\\crt1p\\d$\\Oakdocs\\Processing\\Laserfiche\\FOC",      count: 7 },
  { id: 16, name: "Kofax – HR Processing",           dept: "HR",            type: "kofax",     path: "\\\\crt1p\\d$\\Oakdocs\\Processing\\Laserfiche\\HR",       count: 0 },
  { id: 17, name: "Kofax – PreProcess Exceptions",   dept: "Circuit Court", type: "kofax",     path: "\\\\crt1p\\d$\\Oakdocs\\PreProcessing Exceptions",         count: 2 },
  { id: 18, name: "Kofax – Vitals Laserfiche",       dept: "Clerks",        type: "kofax",     path: "\\\\crt1p\\d$\\Oakdocs\\Processing\\Laserfiche\\Vitals",   count: 0 },
];

const DEPARTMENTS = ["All", "Circuit Court", "Probate", "FOC", "HR", "Juvenile", "Treasurer", "Clerks"];

// ── Styles ────────────────────────────────────────────────────────────────────
const css = `
/* Stat cards */
.stat-row { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:24px; }
.stat-card {
  background:var(--surface); border:1px solid var(--border); border-radius:12px;
  padding:18px 20px; position:relative; overflow:hidden;
}
.stat-card::before {
  content:''; position:absolute; top:0; left:0; right:0;
  height:3px; border-radius:12px 12px 0 0;
}
.stat-card.c-green::before  { background:var(--green); }
.stat-card.c-red::before    { background:var(--red); }
.stat-card.c-orange::before { background:var(--orange); }
.stat-card.c-blue::before   { background:var(--blue); }
.sc-label { font-size:11px; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:.06em; margin-bottom:8px; }
.sc-val   { font-size:30px; font-weight:700; font-family:'JetBrains Mono',monospace; line-height:1; }
.sc-val.c-green  { color:var(--green); }
.sc-val.c-red    { color:var(--red); }
.sc-val.c-orange { color:var(--orange); }
.sc-val.c-blue   { color:var(--blue); }
.sc-sub { font-size:11px; color:var(--muted); margin-top:5px; }

/* Filter chips */
.filter-bar { display:flex; align-items:center; gap:8px; margin-bottom:22px; flex-wrap:wrap; }
.filter-lbl  { font-size:11px; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:.07em; }
.chip {
  padding:5px 13px; border-radius:20px; font-size:12px; font-weight:500;
  cursor:pointer; border:1px solid var(--border);
  background:var(--surface2); color:var(--muted); transition:all .15s;
}
.chip:hover { color:var(--text); }
.chip.active { background:rgba(0,107,60,0.15); border-color:var(--oak-green-mid); color:var(--oak-green-mid); }

/* Alert banner */
.alert-banner {
  display:flex; align-items:center; gap:10px;
  background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.25);
  border-radius:10px; padding:11px 16px; margin-bottom:18px;
  font-size:13px; font-weight:500; color:#fca5a5;
}

/* Section */
.section { margin-bottom:26px; }
.sec-header { display:flex; align-items:center; gap:10px; margin-bottom:13px; }
.sec-icon {
  width:28px; height:28px; border-radius:7px;
  display:flex; align-items:center; justify-content:center;
}
.sec-icon.lf { background:rgba(59,130,246,0.12); color:var(--blue); }
.sec-icon.wf { background:rgba(0,107,60,0.15);   color:var(--oak-green-mid); }
.sec-icon.kf { background:rgba(239,68,68,0.12);  color:var(--red); }
.sec-title { font-size:14px; font-weight:700; }
.sec-meta  { font-size:11px; color:var(--muted); font-family:'JetBrains Mono',monospace; }

/* Tile grid */
.tile-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:11px; }

/* Tile */
.tile {
  background:var(--surface); border:1px solid var(--border);
  border-radius:11px; padding:16px; cursor:pointer;
  transition:transform .2s, box-shadow .2s; position:relative; overflow:hidden;
}
.tile:hover { transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,0.2); }
.tile-bar { position:absolute; top:0; left:0; right:0; height:3px; border-radius:11px 11px 0 0; }
.tile.ok   .tile-bar { background:var(--green); }
.tile.warn .tile-bar { background:var(--red); animation:flash 1.4s ease-in-out infinite; }
.tile-dept { display:inline-block; font-size:9px; font-weight:600; padding:2px 7px; border-radius:20px; background:var(--surface2); color:var(--muted); margin-bottom:7px; }
.tile-name { font-size:12px; font-weight:600; margin-bottom:10px; line-height:1.3; }
.tile-count { font-size:32px; font-weight:700; font-family:'JetBrains Mono',monospace; line-height:1; margin-bottom:6px; }
.tile.ok   .tile-count { color:var(--green); }
.tile.warn .tile-count { color:var(--red); }
.tile-path { font-family:'JetBrains Mono',monospace; font-size:9px; color:var(--muted); word-break:break-all; }

/* Modals */
.modal-overlay {
  position:fixed; inset:0; background:rgba(0,0,0,0.55);
  display:flex; align-items:center; justify-content:center; z-index:200;
  backdrop-filter:blur(4px);
}
.modal {
  background:var(--surface); border:1px solid var(--border); border-radius:14px;
  padding:30px 28px; width:460px;
  box-shadow:0 24px 60px rgba(0,0,0,0.4); animation:fadeIn .22s ease-out;
}
.modal-title { font-size:17px; font-weight:700; margin-bottom:4px; }
.modal-sub   { font-size:13px; color:var(--muted); margin-bottom:22px; }
.modal-footer { display:flex; gap:10px; justify-content:flex-end; margin-top:22px; }
.modal-list   { display:flex; flex-direction:column; gap:8px; max-height:300px; overflow-y:auto; }
.modal-row    { display:flex; align-items:center; gap:10px; padding:11px 13px; background:var(--surface2); border-radius:8px; border:1px solid var(--border); }
.modal-dot    { width:9px; height:9px; border-radius:50%; flex-shrink:0; }
.modal-dot.ok   { background:var(--green); }
.modal-dot.warn { background:var(--red); }
.modal-rname  { font-size:12px; font-weight:600; flex:1; }
.modal-rmeta  { font-size:10px; color:var(--muted); }
.modal-rcount { font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:700; }
.modal-rcount.ok   { color:var(--green); }
.modal-rcount.warn { color:var(--red); }
.modal-del { color:var(--muted); cursor:pointer; transition:color .15s; padding:2px; }
.modal-del:hover { color:var(--red); }

.form-group  { margin-bottom:16px; }
.form-label  { display:block; font-size:11px; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:.07em; margin-bottom:6px; }
.form-input  { width:100%; padding:10px 13px; background:var(--surface2); border:1px solid var(--border); border-radius:8px; color:var(--text); font-size:13px; outline:none; transition:border-color .2s; }
.form-input:focus { border-color:var(--oak-green-mid); }
.form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }

.mb-btn { display:flex; align-items:center; gap:5px; padding:9px 14px; border-radius:8px; font-size:12px; font-weight:600; cursor:pointer; border:1px solid var(--border); background:var(--surface2); color:var(--text); transition:all .15s; }
.mb-btn:hover { border-color:var(--oak-green-mid); }
.mb-btn.primary { background:var(--oak-green); color:white; border-color:var(--oak-green); }
.mb-btn.primary:hover { background:var(--oak-green-mid); border-color:var(--oak-green-mid); }

.empty-msg { font-size:13px; color:var(--muted); padding:16px 0; font-style:italic; }
`;

// ── SVG Icon helper ───────────────────────────────────────────────────────────
const Ic = ({ d, s = 14 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const P = {
  eye:    "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  wf:     "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  folder: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z",
  alert:  "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z M12 9v4 M12 17h.01",
  x:      "M18 6L6 18M6 6l12 12",
};

// ── Tile ──────────────────────────────────────────────────────────────────────
function WatchTile({ w }) {
  const status = w.count > 0 ? "warn" : "ok";
  return (
    <div className={`tile ${status}`}>
      <div className="tile-bar" />
      <div className="tile-dept">{w.dept}</div>
      <div className="tile-name">{w.name}</div>
      <div className="tile-count">{w.count}</div>
      <div className="tile-path">{w.path}</div>
    </div>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
function WatchSection({ title, iconClass, iconPath, items }) {
  const alerts = items.filter(w => w.count > 0).length;
  return (
    <div className="section">
      <div className="sec-header">
        <div className={`sec-icon ${iconClass}`}><Ic d={iconPath} /></div>
        <div className="sec-title">{title}</div>
        <div className="sec-meta">{items.length} watches · {alerts} alert{alerts !== 1 ? "s" : ""}</div>
      </div>
      <div className="tile-grid">
        {items.length
          ? items.map(w => <WatchTile key={w.id} w={w} />)
          : <div className="empty-msg">No watches for selected department.</div>}
      </div>
    </div>
  );
}

// ── Add Watch Modal ───────────────────────────────────────────────────────────
function AddModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: "", path: "", dept: "Circuit Court", type: "kofax" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Add Watch</div>
        <div className="modal-sub">Monitor a new Laserfiche, Workflow, or Kofax path.</div>
        <div className="form-group">
          <label className="form-label">Display Name</label>
          <input className="form-input" placeholder="e.g. Kofax – Treasurer PreProcess" value={form.name} onChange={e => set("name", e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Path / Identifier</label>
          <input className="form-input mono" placeholder="\\\\server\\share\\folder  or  Workflow\\Name" value={form.path} onChange={e => set("path", e.target.value)} />
        </div>
        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Department</label>
            <select className="form-input" value={form.dept} onChange={e => set("dept", e.target.value)}>
              {DEPARTMENTS.filter(d => d !== "All").map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-input" value={form.type} onChange={e => set("type", e.target.value)}>
              <option value="lf-forms">LF Forms</option>
              <option value="workflow">Workflow</option>
              <option value="kofax">Kofax</option>
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button className="mb-btn" onClick={onClose}>Cancel</button>
          <button className="mb-btn primary" onClick={() => { onAdd({ ...form, count: 0 }); onClose(); }}>Add Watch</button>
        </div>
      </div>
    </div>
  );
}

// ── Manage Modal ──────────────────────────────────────────────────────────────
function ManageModal({ watches, onClose, onRemove }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Manage Watches</div>
        <div className="modal-sub">{watches.length} watches configured.</div>
        <div className="modal-list">
          {watches.map(w => (
            <div className="modal-row" key={w.id}>
              <div className={`modal-dot ${w.count > 0 ? "warn" : "ok"}`} />
              <div style={{ flex: 1 }}>
                <div className="modal-rname">{w.name}</div>
                <div className="modal-rmeta">{w.dept} · {w.type}</div>
              </div>
              <div className={`modal-rcount ${w.count > 0 ? "warn" : "ok"}`}>{w.count}</div>
              <div className="modal-del" onClick={() => onRemove(w.id)}>
                <Ic d={P.x} s={13} />
              </div>
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button className="mb-btn primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard Page ───────────────────────────────────────────────────────
export default function DashboardPage() {
  const [dept, setDept] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [showManage, setShowManage] = useState(false);

  // ── Data: swap comment below when backend is ready ────────────────────────
  // const { data: watches = [], refetch } = useQuery({ queryKey: ["watches"], queryFn: watchesApi.getAll });
  const [watches, setWatches] = useState(MOCK_WATCHES);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // Simulate live polling
  useEffect(() => {
    const id = setInterval(() => {
      setWatches(prev => prev.map(w => ({
        ...w,
        count: Math.random() < 0.12 ? Math.floor(Math.random() * 9) : w.count > 0 && Math.random() < 0.35 ? 0 : w.count,
      })));
      setLastRefresh(new Date());
    }, 10_000);
    return () => clearInterval(id);
  }, []);

  // Wire topbar buttons via DOM events (workaround for layout component isolation)
  useEffect(() => {
    const addBtn     = document.getElementById("btn-add-watch");
    const manageBtn  = document.getElementById("btn-manage-watch");
    const refreshBtn = document.getElementById("btn-refresh");
    const onAdd     = () => setShowAdd(true);
    const onManage  = () => setShowManage(true);
    const onRefresh = () => {
      setWatches(prev => prev.map(w => ({
        ...w,
        count: Math.random() < 0.18 ? Math.floor(Math.random() * 8) : w.count > 0 && Math.random() < 0.45 ? 0 : w.count,
      })));
      setLastRefresh(new Date());
    };
    addBtn?.addEventListener("click", onAdd);
    manageBtn?.addEventListener("click", onManage);
    refreshBtn?.addEventListener("click", onRefresh);
    return () => {
      addBtn?.removeEventListener("click", onAdd);
      manageBtn?.removeEventListener("click", onManage);
      refreshBtn?.removeEventListener("click", onRefresh);
    };
  }, []);

  const filtered = watches.filter(w => dept === "All" || w.dept === dept);
  const lfForms  = filtered.filter(w => w.type === "lf-forms");
  const wfs      = filtered.filter(w => w.type === "workflow");
  const kofax    = filtered.filter(w => w.type === "kofax");

  const alerts   = watches.filter(w => w.count > 0).length;
  const healthy  = watches.filter(w => w.count === 0).length;
  const pending  = watches.reduce((s, w) => s + w.count, 0);

  const addWatch    = (w) => setWatches(prev => [...prev, { ...w, id: Date.now() }]);
  const removeWatch = (id) => setWatches(prev => prev.filter(w => w.id !== id));

  const fmt = (d) => d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <>
      <style>{css}</style>

      {/* Stat row */}
      <div className="stat-row">
        {[
          { label: "Healthy",       val: healthy, sub: "Count = 0",   color: "green"  },
          { label: "Alerts",        val: alerts,  sub: "Count > 0",   color: "red"    },
          { label: "Total Pending", val: pending, sub: "Items queued",color: "orange" },
          { label: "Total Watches", val: watches.length, sub: `Last: ${fmt(lastRefresh)}`, color: "blue" },
        ].map(({ label, val, sub, color }) => (
          <div key={label} className={`stat-card c-${color}`}>
            <div className="sc-label">{label}</div>
            <div className={`sc-val c-${color}`}>{val}</div>
            <div className="sc-sub">{sub}</div>
          </div>
        ))}
      </div>

      {/* Alert banner */}
      {alerts > 0 && (
        <div className="alert-banner">
          <Ic d={P.alert} />
          <strong>{alerts} watch{alerts > 1 ? "es" : ""} require attention</strong>
          &nbsp;— {pending} total item{pending > 1 ? "s" : ""} pending.
        </div>
      )}

      {/* Filter */}
      <div className="filter-bar">
        <span className="filter-lbl">Department</span>
        {DEPARTMENTS.map(d => (
          <div key={d} className={`chip ${dept === d ? "active" : ""}`} onClick={() => setDept(d)}>{d}</div>
        ))}
      </div>

      {/* Sections */}
      <WatchSection title="Laserfiche Forms"     iconClass="lf" iconPath={P.eye}    items={lfForms} />
      <WatchSection title="Laserfiche Workflows" iconClass="wf" iconPath={P.wf}     items={wfs} />
      <WatchSection title="Kofax Directories"    iconClass="kf" iconPath={P.folder} items={kofax} />

      {/* Modals */}
      {showAdd    && <AddModal    onClose={() => setShowAdd(false)}    onAdd={addWatch} />}
      {showManage && <ManageModal onClose={() => setShowManage(false)} watches={watches} onRemove={removeWatch} />}
    </>
  );
}
