import { MOON_HAZARDS, hazardById, hazardGradient, hazardRange, type HazardGrid, type MoonHazardId } from '../../lib/moonHazardField'

type Props = {
  grid: HazardGrid | null
  failed: boolean
  hazard: MoonHazardId | null
  onHazard: (id: MoonHazardId) => void
}

export function MoonLegend({ grid, failed, hazard, onHazard }: Props) {
  const h = hazard ? hazardById(hazard) : null
  const range = grid && hazard ? hazardRange(grid, hazard) : null
  const ticks = range && h ? [0, 0.25, 0.5, 0.75, 1].map((t) => (range.min + (range.max - range.min) * t).toFixed(h.digits)) : []

  return (
    <aside className="moon-legend glass-strong" aria-label="Hazard legend">
      <div className="hazard-grid" role="radiogroup" aria-label="Hazard layer">
        {MOON_HAZARDS.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={x.id === hazard}
            className={`chip ${x.id === hazard ? 'on' : ''}`}
            onClick={() => onHazard(x.id)}
          >
            {x.label}
          </button>
        ))}
      </div>
      {h ? (
      <div className="moon-legend-title">
        <span>{h.label}</span>
        <span className="muted">{h.unit}</span>
      </div>
      ) : (
        <p className="moon-note">No hazard layer selected.</p>
      )}
      {h && range ? (
        <>
          <div className="moon-legend-bar" style={{ background: hazardGradient(h) }} />
          <div className="moon-legend-ticks">
            {ticks.map((t, i) => (
              <span key={i}>{t}</span>
            ))}
          </div>
          <p className="moon-note">LIPAS live model · {grid!.step_deg}° grid</p>
        </>
      ) : h ? (
        <p className="moon-note">{failed ? 'Hazard data unavailable.' : 'Loading hazard data…'}</p>
      ) : null}
    </aside>
  )
}
