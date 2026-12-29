import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoonGlobeScene, pickToSelection, type MoonPick } from '../components/moon/MoonGlobeScene'
import { MoonLegend } from '../components/moon/MoonLegend'
import { DEFAULT_HAZARD_LAYERS, MoonFilters } from '../components/moon/MoonFilters'
import { MoonBottomTimeline } from '../components/moon/MoonBottomTimeline'
import { LipasLogo } from '../components/moon/LipasLogo'
import { CraftIcon, hasCraftIcon } from '../components/moon/CraftIcon'
import { LegacyDashboardFrame } from '../components/moon/LegacyDashboardFrame'
import { ALL_CRAFT, clockMinutes, kmToLatLon, type LunarMover, type SimClock } from '../data/lunarMovers'
import { loadCraftTracks, trackPosition, type CraftTrack } from '../lib/craftTrack'
import { MOON_HAZARDS, loadHazardGrid, type HazardGrid, type MoonHazardId } from '../lib/moonHazardField'
import type { Selection } from '../adapters/forecast'
import './MoonGlobe.css'

const KIND_LABEL: Record<LunarMover['kind'], string> = { orbiter: 'Orbiter', satellite: 'Satellite', rover: 'Rover', lander: 'Landing site' }

function shownHazard(layers: Record<MoonHazardId, boolean>, preferred: MoonHazardId | null): MoonHazardId | null {
  if (preferred && layers[preferred]) return preferred
  return MOON_HAZARDS.find((h) => layers[h.id])?.id ?? null
}

function moverSelection(mover: LunarMover, track: CraftTrack | undefined, whenMs: number): Selection | null {
  const xyz = mover.site ? undefined : trackPosition(track, whenMs)
  if (!mover.site && !xyz) return null
  const ll = mover.site ? { ...mover.site, altKm: 0 } : kmToLatLon(xyz!)
  return {
    id: mover.id,
    kind: 'satellite',
    name: mover.name,
    lat: ll.lat,
    lon: ll.lon,
    altKm: ll.altKm,
    xyzKm: xyz ?? undefined,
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
  const [tracks, setTracks] = useState<CraftTrack[]>([])
  const [trackNote, setTrackNote] = useState('Loading craft tracks…')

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
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [navigate])

  useEffect(() => {
    let live = true
    const pull = () => {
      loadCraftTracks().then((result) => {
        if (!live) return
        setTracks(result.tracks)
        setTrackNote(result.tracks.length ? '' : 'No craft tracks available')
      })
    }
    pull()
    const id = window.setInterval(pull, 5 * 60_000)
    return () => {
      live = false
      window.clearInterval(id)
    }
  }, [])

  useEffect(() => {
    if (pick?.kind !== 'mover' || pick.mover.site) return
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
    if (pick.kind === 'mover') return moverSelection(pick.mover, tracks.find((t) => t.id === pick.mover.id), Date.now() + clockMinutes(clock) * 60_000)
    return pickToSelection(pick)
  }, [pick, clock, followTick, tracks])
  const split = !!selection
  const layer = shownHazard(layers, hazard)

  return (
    <div className={`moon-globe ${split ? 'split' : ''}`}>
      {split && (
        <div className="moon-globe-legacy-pane">
          <button type="button" className="moon-back" onClick={() => setPick(null)}>
            <span aria-hidden="true">←</span> Back to globe
          </button>
          <LegacyDashboardFrame selection={selection} />
        </div>
      )}
      <div className="moon-globe-stage">
        <MoonGlobeScene grid={grid} hazard={layer} simMinutes={simMinutes} clock={clock} pick={pick} showGrid={showGrid} tracks={tracks} onPick={onPick} />
        <div className="moon-globe-chrome">
          <header className="moon-top glass-strong">
            {!split && <LipasLogo />}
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
              {ALL_CRAFT.filter((m) => hasCraftIcon(m.kind) && (m.site || tracks.some((t) => t.id === m.id))).map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => onPick({ kind: 'mover', mover: m })}>
                    <CraftIcon kind={m.kind} size={16} />
                    <span>{m.name}</span>
                    <span className="muted">{KIND_LABEL[m.kind]}</span>
                  </button>
                </li>
              ))}
              {trackNote && <li className="muted" style={{ padding: '6px 8px' }}>{trackNote}</li>}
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
