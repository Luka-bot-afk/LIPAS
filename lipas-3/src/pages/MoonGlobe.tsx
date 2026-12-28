import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoonGlobeScene, pickToSelection, type MoonPick } from '../components/moon/MoonGlobeScene'
import { MoonLegend } from '../components/moon/MoonLegend'
import { DEFAULT_HAZARD_LAYERS, MoonFilters } from '../components/moon/MoonFilters'
import { MoonBottomTimeline } from '../components/moon/MoonBottomTimeline'
import { LipasLogo } from '../components/moon/LipasLogo'
import { LegacyDashboardFrame } from '../components/moon/LegacyDashboardFrame'
import { LUNAR_MOVERS, clockMinutes, kmToLatLon, moverPosition, type LunarMover, type SimClock } from '../data/lunarMovers'
import { MOON_HAZARDS, loadHazardGrid, type HazardGrid, type MoonHazardId } from '../lib/moonHazardField'
import type { Selection } from '../adapters/forecast'
import './MoonGlobe.css'

const KIND_LABEL: Record<LunarMover['kind'], string> = { orbiter: 'Orbiter', satellite: 'Satellite', rover: 'Rover' }

function shownHazard(layers: Record<MoonHazardId, boolean>, preferred: MoonHazardId | null): MoonHazardId | null {
  if (preferred && layers[preferred]) return preferred
  return MOON_HAZARDS.find((h) => layers[h.id])?.id ?? null
}

function moverSelection(mover: LunarMover, minutes: number): Selection {
  const xyz = moverPosition(mover, minutes)
  const ll = kmToLatLon(xyz)
  return {
    id: mover.id,
    kind: 'satellite',
    name: mover.name,
    lat: ll.lat,
    lon: ll.lon,
    altKm: ll.altKm,
    xyzKm: xyz,
    body: 'moon',
    meta: { image: mover.image ? `${import.meta.env.BASE_URL}${mover.image}` : undefined, craft: 1 },
  }
}

export function MoonGlobe() {
  const navigate = useNavigate()
  const [clock, setClock] = useState<SimClock>(() => ({ base: 0, started: performance.now() }))
  const simMinutes = clock.base
  const setSimMinutes = useCallback((m: number) => setClock({ base: m, started: performance.now() }), [])
  const [layers, setLayers] = useState(DEFAULT_HAZARD_LAYERS)
  const [hazard, setHazard] = useState<MoonHazardId | null>('radiation')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [grid, setGrid] = useState<HazardGrid | null>(null)
  const [failed, setFailed] = useState(false)
  const [pick, setPick] = useState<MoonPick | null>(null)
  const [followTick, setFollowTick] = useState(0)
  const [showGrid, setShowGrid] = useState(true)
  const [listOpen, setListOpen] = useState(false)
  const [theme, setTheme] = useState(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))
  const applyTheme = useCallback((next: string) => {
    const t = next === 'light' ? 'light' : 'dark'
    document.documentElement.dataset.theme = t
    try {
      localStorage.setItem('lipas-theme', t)
    } catch {
      /* storage unavailable */
    }
    setTheme(t)
  }, [])

  useEffect(() => {
    let live = true
    loadHazardGrid()
      .then((g) => live && setGrid(g))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !e.data) return
      if (e.data.type === 'lipas-home') navigate('/')
      if (e.data.type === 'lipas-theme') applyTheme(e.data.theme)
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [navigate, applyTheme])

  useEffect(() => {
    if (pick?.kind !== 'mover') return
    const id = window.setInterval(() => setFollowTick((n) => n + 1), 1000)
    return () => window.clearInterval(id)
  }, [pick])

  const onPick = useCallback((p: MoonPick) => {
    setPick(p)
    setListOpen(false)
  }, [])

  const toggleLayer = useCallback((id: MoonHazardId) => {
    setLayers((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      setHazard((cur) => shownHazard(next, next[id] ? id : cur))
      return next
    })
  }, [])

  const onHazard = useCallback((id: MoonHazardId) => {
    setLayers((prev) => (prev[id] ? prev : { ...prev, [id]: true }))
    setHazard(id)
  }, [])

  const selection = useMemo(() => {
    if (!pick) return null
    if (pick.kind === 'mover') return moverSelection(pick.mover, clockMinutes(clock))
    return pickToSelection(pick)
  }, [pick, clock, followTick])
  const split = !!selection
  const layer = shownHazard(layers, hazard)

  return (
    <div className={`moon-globe ${split ? 'split' : ''}`}>
      {split && (
        <div className="moon-globe-legacy-pane">
          <LegacyDashboardFrame selection={selection} />
        </div>
      )}
      <div className="moon-globe-stage">
        <MoonGlobeScene grid={grid} hazard={layer} simMinutes={simMinutes} clock={clock} pick={pick} showGrid={showGrid} onPick={onPick} />
        <div className="moon-globe-chrome">
          <header className="moon-top glass-strong">
            {!split && (
              <>
                <LipasLogo />
                <button
                  type="button"
                  className="chip theme-btn"
                  aria-pressed={theme === 'light'}
                  aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                  onClick={() => applyTheme(theme === 'light' ? 'dark' : 'light')}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    {theme === 'light' ? (
                      <>
                        <circle cx="8" cy="8" r="2.3" />
                        <path d="M8 1.5v1.7M8 12.8v1.7M1.5 8h1.7M12.8 8h1.7M3.3 3.3l1.2 1.2M11.5 11.5l1.2 1.2M12.7 3.3l-1.2 1.2M4.5 11.5l-1.2 1.2" />
                      </>
                    ) : (
                      <path d="M10.2 2.2A5.6 5.6 0 1 0 13.8 9 4.4 4.4 0 0 1 10.2 2.2Z" />
                    )}
                  </svg>
                </button>
              </>
            )}
            <button type="button" className={`chip ${showGrid ? 'on' : ''}`} aria-pressed={showGrid} onClick={() => setShowGrid((v) => !v)}>
              Grid
            </button>
            <button type="button" className={`chip ${listOpen ? 'on' : ''}`} aria-expanded={listOpen} onClick={() => setListOpen((v) => !v)}>
              Craft
            </button>
            <MoonFilters open={filtersOpen} onOpen={setFiltersOpen} layers={layers} onToggle={toggleLayer} />
            {split && (
              <button type="button" className="chip" onClick={() => setPick(null)}>
                Close selection
              </button>
            )}
          </header>
          {listOpen && (
            <ul className="mover-list glass-strong">
              {LUNAR_MOVERS.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => onPick({ kind: 'mover', mover: m })}>
                    <span>{m.name}</span>
                    <span className="muted">{KIND_LABEL[m.kind]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {selection && pick?.kind !== 'mover' && <div className="moon-pick glass-strong">{selection.name}</div>}
          <MoonLegend grid={grid} failed={failed} hazard={layer} onHazard={onHazard} />
          <MoonBottomTimeline simMinutes={simMinutes} onChange={setSimMinutes} />
        </div>
      </div>
    </div>
  )
}
