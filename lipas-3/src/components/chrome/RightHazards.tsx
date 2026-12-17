import { useState } from 'react'
import { useStore, type HazardLayerId } from '../../state/store'

const EARTH_LAYERS: { id: HazardLayerId; label: string }[] = [
  { id: 'solar_wind', label: 'Solar wind' },
  { id: 'geomagnetic', label: 'Geomagnetic' },
  { id: 'particles', label: 'Particles' },
  { id: 'radiation', label: 'Radiation' },
]

const LUNAR_LAYERS: { id: HazardLayerId; label: string }[] = [
  { id: 'radiation', label: 'Radiation' },
  { id: 'solar_storms', label: 'Solar storms' },
  { id: 'micrometeorites', label: 'Micrometeorites' },
  { id: 'temperature', label: 'Temperature' },
  { id: 'dust', label: 'Dust' },
  { id: 'moonquakes', label: 'Moonquakes' },
]

export function RightHazards() {
  const { layers, toggleLayer, focus } = useStore()
  const [open, setOpen] = useState(true)
  const lunar = focus === 'moon'

  return (
    <aside className={`right-hazards glass-strong ${open ? 'open' : 'collapsed'}`}>
      <button type="button" className="haz-toggle" onClick={() => setOpen((v) => !v)}>
        {open ? '▾ Hazards' : '▴ Layers'}
      </button>
      {open && (
        <div className="haz-body">
          <h3>{lunar ? 'Lunar layers' : 'Near-Earth layers'}</h3>
          <p className="demo-tag">Visual volumes · demo intensity</p>
          {(lunar ? LUNAR_LAYERS : EARTH_LAYERS).map((l) => (
            <label key={l.id} className="layer-row">
              <input type="checkbox" checked={!!layers[l.id]} onChange={() => toggleLayer(l.id)} />
              <span>{l.label}</span>
            </label>
          ))}
        </div>
      )}
    </aside>
  )
}
