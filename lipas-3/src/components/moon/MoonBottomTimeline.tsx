import { useMemo } from 'react'

const TZ = 'Atlantic/Canary'
const MAX_MINUTES = 24 * 60

function formatScrubTime(minutesFromNow: number) {
  const d = new Date(Date.now() + minutesFromNow * 60_000)
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(d)
  const day = parts.find((p) => p.type === 'day')?.value ?? ''
  const month = (parts.find((p) => p.type === 'month')?.value ?? '').toLowerCase()
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00'
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00'
  return `${day} ${month} ${hour}:${minute}`
}

type Props = {
  simMinutes: number
  onChange: (minutes: number) => void
}

export function MoonBottomTimeline({ simMinutes, onChange }: Props) {
  const label = useMemo(() => formatScrubTime(simMinutes), [simMinutes])
  const ahead =
    simMinutes <= 0 ? 'Now' : `+${Math.floor(simMinutes / 60)}h ${simMinutes % 60}m`

  return (
    <footer className="moon-bottom-timeline glass-strong" aria-label="Forecast timeline">
      <span className="moon-tl-date">{label}</span>
      <input
        className="moon-tl-range"
        type="range"
        min={0}
        max={MAX_MINUTES}
        step={1}
        value={simMinutes}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={label}
      />
      <span className="moon-tl-ahead">{ahead}</span>
    </footer>
  )
}