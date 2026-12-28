import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoonGlobeScene, pickToSelection, type MoonPick } from '../components/moon/MoonGlobeScene'
import { MoonLegend } from '../components/moon/MoonLegend'
import { MoonBottomTimeline } from '../components/moon/MoonBottomTimeline'
import { LipasLogo } from '../components/moon/LipasLogo'
import { LegacyDashboardFrame } from '../components/moon/LegacyDashboardFrame'
import { LUNAR_MOVERS, clockMinutes, formatLunar, formatSpace, kmToLatLon, moverPosition, type LunarMover, type SimClock } from '../data/lunarMovers'
import { loadHazardGrid, type HazardGrid, type MoonHazardId } from '../lib/moonHazardField'
import './MoonGlobe.css'

const KIND_LABEL: Record<LunarMover['kind'], string> = { orbiter: 'Orbiter', satellite: 'Satellite', rover: 'Rover' }

function MoverImage({ mover }: { mover: LunarMover }) {
  const [broken, setBroken] = useState(false)
  if (mover.image && !broken) {
    return <img className="mover-img" src={mover.image} alt={mover.name} onError={() => setBroken(true)} />
  }
  return (
    <div className="mover-img placeholder" role="img" aria-label={`No image for ${mover.name}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {mover.kind === 'rover' ? (
          <path d="M4 13h16v-3l-3-3H8l-4 3zM7 17a2 2 0 1 0 0-.1M17 17a2 2 0 1 0 0-.1" />
        ) : (
          <path d="M10 10h4v4h-4zM3 9h5v6H3zM16 9h5v6h-5zM12 10V6" />
        )}
      </svg>
      <span>No image</span>
    </div>
  )
}

function MoverCard({ mover, clock, onClose }: { mover: LunarMover; clock: SimClock; onClose: () => void }) {
  const [minutes, setMinutes] = useState(() => clockMinutes(clock))
  useEffect(() => {
    const tick = () => setMinutes(clockMinutes(clock))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [clock])
  const xyz = moverPosition(mover, minutes)
  const ll = kmToLatLon(xyz)
  return (
    <section className="mover-card glass-strong" aria-label="Followed craft">
      <MoverImage key={mover.id} mover={mover} />
      <div className="mover-body">
        <div className="mover-head">
          <div>
            <div className="muted">{KIND_LABEL[mover.kind]} · following</div>
            <h3>{mover.name}</h3>
          </div>
          <button type="button" className="chip" onClick={onClose} aria-label="Stop following">
            ✕
          </button>
        </div>
        <dl className="mover-stats">
          <dt>Over</dt>
          <dd>{formatLunar(ll.lat, ll.lon)}</dd>
          {mover.orbit ? (
            <>
              <dt>Altitude</dt>
              <dd>{mover.orbit.altKm.toLocaleString('en-US')} km</dd>
              <dt>Period</dt>
              <dd>{mover.orbit.periodMin} min</dd>
              <dt>Position</dt>
              <dd>{formatSpace(xyz)}</dd>
            </>
          ) : null}
        </dl>
        <p className="moon-note">Simulated position</p>
      </div>
    </section>
  )
}

export function MoonGlobe() {
  const navigate = useNavigate()
  const [clock, setClock] = useState<SimClock>(() => ({ base: 0, started: performance.now() }))
  const simMinutes = clock.base
  const setSimMinutes = useCallback((m: number) => setClock({ base: m, started: performance.now() }), [])
  const [hazard, setHazard] = useState<MoonHazardId>('radiation')
  const [grid, setGrid] = useState<HazardGrid | null>(null)
  const [failed, setFailed] = useState(false)
  const [pick, setPick] = useState<MoonPick | null>(null)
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

  const onPick = useCallback((p: MoonPick) => {
    setPick(p)
    setListOpen(false)
  }, [])

  const pointPick = pick && pick.kind !== 'mover' ? pick : null
  const selection = useMemo(() => (pointPick ? pickToSelection(pointPick) : null), [pointPick])
  const split = !!selection

  return (
    <div className={`moon-globe ${split ? 'split' : ''}`}>
      {split && (
        <div className="moon-globe-legacy-pane">
          <LegacyDashboardFrame selection={selection} />
        </div>
      )}
      <div className="moon-globe-stage">
        <MoonGlobeScene grid={grid} hazard={hazard} simMinutes={simMinutes} clock={clock} pick={pick} showGrid={showGrid} onPick={onPick} />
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
          {selection && <div className="moon-pick glass-strong">{selection.name}</div>}
          {pick?.kind === 'mover' && <MoverCard mover={pick.mover} clock={clock} onClose={() => setPick(null)} />}
          <MoonLegend grid={grid} failed={failed} hazard={hazard} onHazard={setHazard} />
          <MoonBottomTimeline simMinutes={simMinutes} onChange={setSimMinutes} />
        </div>
      </div>
    </div>
  )
}
