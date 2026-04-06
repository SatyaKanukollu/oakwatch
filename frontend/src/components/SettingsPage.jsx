// ── Settings Page ─────────────────────────────────────────────────────────────
// TODO: Build out settings UI — polling interval, notification preferences, etc.

export default function SettingsPage() {
  return (
    <div style={{ padding: "20px 0", color: "var(--muted)", fontFamily: "'DM Sans', sans-serif" }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", marginBottom: 8 }}>Settings</h2>
      <p style={{ fontSize: 14 }}>
        Application settings coming soon — polling interval, notification thresholds,
        Active Directory integration, SQL connection config.
      </p>
    </div>
  );
}
