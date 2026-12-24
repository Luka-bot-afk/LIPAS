function legacyDashboardUrl() {
  const override = import.meta.env.VITE_LIPAS_LEGACY_DASHBOARD?.trim()
  if (override) return override
  if (import.meta.env.DEV || window.location.port === '4173') {
    return 'http://127.0.0.1:8080/doctype.html'
  }
  return `${window.location.origin}/doctype.html`
}

export function LegacyDashboardFrame() {
  const LEGACY_DASH = legacyDashboardUrl()
  return (
    <div className="legacy-dashboard-wrap glass-strong">
      <div className="legacy-dashboard-head">
        <span className="kicker">LIPAS dashboard</span>
        <strong>Previous surface console</strong>
      </div>
      <iframe
        title="LIPAS lunar dashboard"
        src={LEGACY_DASH}
        className="legacy-dashboard-frame"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    </div>
  )
}