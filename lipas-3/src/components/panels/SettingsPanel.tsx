import { useStore } from '../../state/store'

export function SettingsPanel() {
  const { dataStatus, followSatellite, setFollowSatellite, setPanel, setFocus } = useStore()
  return (
    <div className="float-panel glass-strong">
      <header>
        <h2>Settings</h2>
        <button type="button" onClick={() => setPanel('none')}>
          ✕
        </button>
      </header>
      <dl className="kv">
        <div>
          <dt>Catalog</dt>
          <dd>{dataStatus.label}</dd>
        </div>
        <div>
          <dt>Textures</dt>
          <dd>Public globe mosaics via CDN</dd>
        </div>
        <div>
          <dt>Forecasts</dt>
          <dd>Demo adapter, labeled in the UI</dd>
        </div>
      </dl>
      <label className="follow-row">
        <input type="checkbox" checked={followSatellite} onChange={(e) => setFollowSatellite(e.target.checked)} />
        Camera follow when a satellite is selected
      </label>
      <div className="settings-actions">
        <button type="button" onClick={() => setFocus('system')}>
          Reset camera
        </button>
      </div>
    </div>
  )
}
