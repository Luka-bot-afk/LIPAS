import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { parseSearchQuery, formatLatLon } from '../../adapters/coords'
import { useStore } from '../../state/store'
import { LUNAR_SITES, COMETS } from '../../data/lunarSites'
import type { Selection } from '../../adapters/forecast'

export function TopBar() {
  const { searchIndex, satellites, requestTeleport, setPanel, panel } = useStore()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)

  const results = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (query.length < 2) return []
    const parsed = parseSearchQuery(q)
    if (parsed.kind !== 'text') return []
    const hits: { label: string; sel: Selection; focus?: 'earth' | 'moon' }[] = []
    for (const s of LUNAR_SITES) {
      if (s.name.toLowerCase().includes(query) || s.id.includes(query)) {
        hits.push({
          label: `Moon · ${s.name}`,
          focus: 'moon',
          sel: {
            id: s.id,
            kind: 'lunar-site',
            name: s.name,
            lat: s.lat,
            lon: s.lon,
            altKm: 0,
            body: 'moon',
            meta: { terrain: s.terrain, note: s.note },
          },
        })
      }
    }
    for (const c of COMETS) {
      if (c.name.toLowerCase().includes(query) || c.id.includes(query)) {
        hits.push({
          label: `Comet · ${c.name}`,
          sel: { id: c.id, kind: 'comet', name: c.name, body: 'deep' },
        })
      }
    }
    const sceneIds = new Set(satellites.map((s) => s.id))
    for (const s of searchIndex) {
      if (hits.length > 12) break
      if (s.name.toLowerCase().includes(query) || s.norad.includes(query)) {
        const inScene = sceneIds.has(s.id)
        const full = satellites.find((x) => x.id === s.id)
        hits.push({
          label: `${s.name} (${s.norad})${inScene ? '' : ' · index'}`,
          focus: 'earth',
          sel: {
            id: s.id,
            kind: 'satellite',
            name: s.name,
            norad: s.norad,
            altKm: full?.alt_km ?? 500,
            body: 'earth',
            meta: {
              inclination: full?.inclination,
              period_min: full?.period_min,
              note: inScene ? 'In demo scene' : 'Search index only',
            },
          },
        })
      }
    }
    return hits.slice(0, 12)
  }, [q, searchIndex, satellites])

  function submit() {
    const parsed = parseSearchQuery(q)
    if (parsed.kind === 'latlon' && parsed.lat != null && parsed.lon != null) {
      const lunar = q.toLowerCase().includes('moon') || q.toLowerCase().includes('lunar')
      requestTeleport(
        {
          id: `pt-${parsed.lat}-${parsed.lon}`,
          kind: 'point',
          name: lunar ? `Lunar ${formatLatLon(parsed.lat, parsed.lon)}` : `Earth ${formatLatLon(parsed.lat, parsed.lon)}`,
          lat: parsed.lat,
          lon: parsed.lon,
          altKm: parsed.alt ?? (lunar ? 0 : 400),
          body: lunar ? 'moon' : 'earth',
        },
        lunar ? 'moon' : 'earth',
      )
      setOpen(false)
      return
    }
    if (parsed.kind === 'xyz' && parsed.x != null) {
      requestTeleport({
        id: `xyz-${parsed.x}-${parsed.y}-${parsed.z}`,
        kind: 'point',
        name: `XYZ ${parsed.x}, ${parsed.y}, ${parsed.z} km`,
        xyzKm: { x: parsed.x, y: parsed.y!, z: parsed.z! },
        body: 'deep',
      })
      setOpen(false)
      return
    }
    if (results[0]) {
      requestTeleport(results[0].sel, results[0].focus)
      setOpen(false)
    }
  }

  return (
    <header className="topbar glass-strong">
      <div className="topbar-left">
        <Link to="/" className="top-brand">
          <b>LIPAS</b>
        </Link>
        <span className="top-heritage">3</span>
      </div>
      <div className="topbar-search">
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit()
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          placeholder="Search satellite, site, lat lon, or XYZ"
          aria-label="Search and teleport"
        />
        {open && (results.length > 0 || q.length >= 2) && (
          <ul className="search-drop glass">
            {results.map((r) => (
              <li key={r.sel.id + r.label}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    requestTeleport(r.sel, r.focus)
                    setOpen(false)
                    setQ(r.sel.name)
                  }}
                >
                  {r.label}
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="muted">No named hits. Try lat, lon or XYZ.</li>}
          </ul>
        )}
      </div>
      <div className="topbar-right">
        <div className="action-cluster">
          <button type="button" className={panel === 'compare' ? 'active' : ''} onClick={() => setPanel(panel === 'compare' ? 'none' : 'compare')}>
            Compare
          </button>
          <button type="button" className={panel === 'settings' ? 'active' : ''} onClick={() => setPanel(panel === 'settings' ? 'none' : 'settings')}>
            Settings
          </button>
        </div>
      </div>
    </header>
  )
}
