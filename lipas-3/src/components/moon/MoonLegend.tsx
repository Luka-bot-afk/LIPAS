import { useStore } from '../../state/store'

const ITEMS = [
  { color: '#ff3b2a', label: 'Radiation' },
  { color: '#ff6a10', label: 'Solar storms' },
  { color: '#ffc020', label: 'Micrometeorites' },
  { color: '#c49a55', label: 'Dust' },
  { color: '#4ab0ff', label: 'Temperature' },
  { color: '#b070ff', label: 'Moonquakes' },
]

export function MoonLegend() {
  const { legendOpen, setLegendOpen } = useStore()
  if (!legendOpen) {
    return (
      <button type="button" className="moon-corner-btn top glass-strong" onClick={() => setLegendOpen(true)}>
        Open legend
      </button>
    )
  }

  return (
    <aside className="moon-legend glass-strong">
      <div className="moon-panel-head">
        <h3>Lunar hazards</h3>
        <button type="button" className="icon-btn" onClick={() => setLegendOpen(false)} aria-label="Close legend">
          ✕
        </button>
      </div>
      <p className="demo-tag">Contour labels use channel units (e.g. mSv/h)</p>
      <ul className="moon-legend-list">
        {ITEMS.map((item) => (
          <li key={item.label}>
            <span className="swatch" style={{ background: item.color }} />
            {item.label}
          </li>
        ))}
      </ul>
    </aside>
  )
}