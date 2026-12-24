import { useStore, type HazardLayerId } from '../../state/store'

const LUNAR_LAYERS: { id: HazardLayerId; label: string }[] = [
  { id: 'radiation', label: 'Radiation' },
  { id: 'solar_storms', label: 'Solar storms' },
  { id: 'micrometeorites', label: 'Micrometeorites' },
  { id: 'temperature', label: 'Temperature' },
  { id: 'dust', label: 'Dust' },
  { id: 'moonquakes', label: 'Moonquakes' },
]

export function MoonFilters() {
  const { filtersOpen, setFiltersOpen, layers, toggleLayer } = useStore()

  if (!filtersOpen) {
    return (
      <button type="button" className="moon-corner-btn filters glass-strong" onClick={() => setFiltersOpen(true)}>
        Open filters
      </button>
    )
  }

  return (
    <aside className="moon-filters glass-strong">
      <div className="moon-panel-head">
        <h3>Hazard filters</h3>
        <button type="button" className="icon-btn" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
          ✕
        </button>
      </div>
      <p className="demo-tag">Separate blobs · narrow passages allowed</p>
      {LUNAR_LAYERS.map((l) => (
        <label key={l.id} className="layer-row">
          <input type="checkbox" checked={!!layers[l.id]} onChange={() => toggleLayer(l.id)} />
          <span>{l.label}</span>
        </label>
      ))}
    </aside>
  )
}