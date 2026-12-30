import { compareSeries, type Selection } from '../../adapters/forecast'
import { LUNAR_SITES } from '../../data/lunarSites'
import { useStore } from '../../state/store'

export function ComparePanel() {
  const { selection, compareWith, setCompareWith, satellites, setPanel } = useStore()
  if (!selection) {
    return (
      <div className="float-panel glass-strong">
        <header>
          <h2>Compare</h2>
          <button type="button" onClick={() => setPanel('none')}>
            ✕
          </button>
        </header>
        <p className="muted">Select an object in the scene first.</p>
      </div>
    )
  }

  const options: Selection[] = [
    ...LUNAR_SITES.slice(0, 6).map((s) => ({
      id: s.id,
      kind: 'lunar-site' as const,
      name: s.name,
      lat: s.lat,
      lon: s.lon,
      body: 'moon' as const,
    })),
    ...satellites.slice(0, 8).map((s) => ({
      id: s.id,
      kind: 'satellite' as const,
      name: s.name,
      norad: s.norad,
      altKm: s.alt_km,
      body: 'earth' as const,
    })),
  ]

  const right = compareWith ?? options.find((o) => o.id !== selection.id) ?? options[0]
  const cmp = compareSeries(selection, right)

  return (
    <div className="float-panel glass-strong">
      <header>
        <h2>Compare</h2>
        <button type="button" onClick={() => setPanel('none')}>
          ✕
        </button>
      </header>
      <p className="demo-tag">Demo</p>
      <label className="field">
        Peer
        <select
          value={right.id}
          onChange={(e) => {
            const next = options.find((o) => o.id === e.target.value) || null
            setCompareWith(next)
          }}
        >
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <table className="cmp-table">
        <thead>
          <tr>
            <th>Channel</th>
              <th title={selection.name}>{selection.name.length > 16 ? `${selection.name.slice(0, 14)}…` : selection.name}</th>
              <th title={right.name}>{right.name.length > 16 ? `${right.name.slice(0, 14)}…` : right.name}</th>
          </tr>
        </thead>
        <tbody>
          {cmp.rows.map((r) => (
            <tr key={r.id}>
              <td>{r.label}</td>
              <td className="mono">{r.a == null ? 'n/a' : `${r.a} ${r.unit}`}</td>
              <td className="mono">{r.b == null ? 'n/a' : `${r.b} ${r.unit}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
