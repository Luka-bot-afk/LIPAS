import { useStore } from '../../state/store'

export function BottomTimeline() {
  const { simTime, setSimTime, setTimeMode } = useStore()
  const hour = Math.round(simTime)
  const label = hour <= 0 ? 'Now' : `+${hour} h`

  return (
    <footer className="bottom-timeline glass-strong">
      <div className="tl-simple">
        <span className="tl-hour">{label}</span>
        <input
          type="range"
          min={0}
          max={48}
          step={1}
          value={Math.min(48, Math.round(simTime))}
          onChange={(e) => {
            const v = Number(e.target.value)
            setSimTime(v)
            setTimeMode(v <= 0 ? 'now' : v <= 24 ? 'now' : 'forecast')
          }}
          aria-label="Forecast hour"
        />
      </div>
    </footer>
  )
}
