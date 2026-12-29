import { MOON_HAZARDS, type MoonHazardId } from '../../lib/moonHazardField'

/** Previous Moon globe defaults: radiation, solar, micrometeorites, and dust on. */
export const DEFAULT_HAZARD_LAYERS: Record<MoonHazardId, boolean> = {
  radiation: true,
  solar: true,
  micrometeorites: true,
  temperature: false,
  dust: true,
  moonquakes: false,
}

type Props = {
  open: boolean
  onOpen: (open: boolean) => void
  layers: Record<MoonHazardId, boolean>
  onToggle: (id: MoonHazardId) => void
}

export function MoonFilters({ open, onOpen, layers, onToggle }: Props) {
  return (
    <>
      <button
        type="button"
        className={`chip moon-filter-btn ${open ? 'on' : ''}`}
        aria-expanded={open}
        onClick={() => onOpen(!open)}
      >
        Filter
      </button>
      {open && (
        <aside className="moon-filters glass-strong" aria-label="Hazard filters">
          <div className="moon-filter-head">
            <span>Hazard filters</span>
            <button type="button" className="chip" onClick={() => onOpen(false)} aria-label="Close filters">
              ✕
            </button>
          </div>
          {MOON_HAZARDS.map((h) => (
            <label key={h.id} className="layer-row">
              <input type="checkbox" checked={!!layers[h.id]} onChange={() => onToggle(h.id)} />
              <span>{h.label}</span>
            </label>
          ))}
        </aside>
      )}
    </>
  )
}
