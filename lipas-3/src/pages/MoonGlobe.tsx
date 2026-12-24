import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MoonFilters } from '../components/moon/MoonFilters'
import { MoonGlobeScene } from '../components/moon/MoonGlobeScene'
import { MoonLegend } from '../components/moon/MoonLegend'
import { MoonRightTimeline } from '../components/moon/MoonRightTimeline'
import { LegacyDashboardFrame } from '../components/moon/LegacyDashboardFrame'
import { useStore } from '../state/store'
import './Command.css'
import './MoonGlobe.css'

export function MoonGlobe() {
  const { detailSplit, selection, setSelection, setFocus } = useStore()
  const [simMinutes, setSimMinutes] = useState(0)

  useEffect(() => {
    setFocus('moon')
  }, [setFocus])

  return (
    <div className={`moon-globe ${detailSplit ? 'split' : ''}`}>
      {detailSplit && (
        <div className="moon-globe-legacy-pane">
          <LegacyDashboardFrame />
          {selection && (
            <button type="button" className="moon-clear-selection" onClick={() => setSelection(null)}>
              Close selection · full globe
            </button>
          )}
        </div>
      )}
      <div className="moon-globe-stage">
        <MoonGlobeScene simMinutes={simMinutes} />
        <MotionChrome detailSplit={detailSplit} simMinutes={simMinutes} onSimMinutes={setSimMinutes} />
      </div>
    </div>
  )
}

function MotionChrome({
  detailSplit,
  simMinutes,
  onSimMinutes,
}: {
  detailSplit: boolean
  simMinutes: number
  onSimMinutes: (m: number) => void
}) {
  return (
    <div className={`moon-globe-chrome ${detailSplit ? 'split' : ''}`}>
      <header className="moon-top glass-strong">
        <Link to="/" className="moon-brand">
          <b>LIPAS</b>
        </Link>
      </header>
      <MoonLegend />
      <MoonFilters />
      <MoonRightTimeline simMinutes={simMinutes} onChange={onSimMinutes} />
    </div>
  )
}