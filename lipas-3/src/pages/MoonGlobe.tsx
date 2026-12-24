import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BottomTimeline } from '../components/chrome/BottomTimeline'
import { MoonFilters } from '../components/moon/MoonFilters'
import { MoonGlobeScene } from '../components/moon/MoonGlobeScene'
import { MoonLegend } from '../components/moon/MoonLegend'
import { LegacyDashboardFrame } from '../components/moon/LegacyDashboardFrame'
import { useStore } from '../state/store'
import './Command.css'
import './MoonGlobe.css'

export function MoonGlobe() {
  const { detailSplit, selection, setSelection, setFocus } = useStore()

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
        <MoonGlobeScene />
        <MotionChrome detailSplit={detailSplit} />
      </div>
    </div>
  )
}

function MotionChrome({ detailSplit }: { detailSplit: boolean }) {
  return (
    <div className={`moon-globe-chrome ${detailSplit ? 'split' : ''}`}>
      <header className="moon-top glass-strong">
        <Link to="/" className="moon-brand">
          <b>LIPAS</b> Moon globe
        </Link>
        <span className="moon-top-meta">Liquid glass · lunar hazards</span>
      </header>
      <MoonLegend />
      <MoonFilters />
      <BottomTimeline />
    </div>
  )
}