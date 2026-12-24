function legacyDashboardUrl() {
  const override = import.meta.env.VITE_LIPAS_LEGACY_DASHBOARD?.trim()
  if (override) return override
  // Same origin: Vite dev/preview proxies /doctype.html to the static LIPAS tree.
  return `${window.location.origin}/doctype.html?split=1`
}

export function LegacyDashboardFrame() {
  const LEGACY_DASH = legacyDashboardUrl()
  return (
    <div className="legacy-dashboard-wrap glass-strong">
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