import { useCallback, useEffect, useRef } from 'react'
import type { Selection } from '../../adapters/forecast'

const SRC = `${import.meta.env.BASE_URL}dashboard/doctype.html?split=1`

export function LegacyDashboardFrame({ selection }: { selection: Selection | null }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const loaded = useRef(false)
  const latest = useRef(selection)

  const send = useCallback(() => {
    const s = latest.current
    const win = frame.current?.contentWindow
    if (!loaded.current || !win || !s || s.lat == null || s.lon == null) return
    const image = typeof s.meta?.image === 'string' ? s.meta.image : ''
    win.postMessage(
      {
        type: 'lipas-select',
        name: s.name,
        lat: s.lat,
        lon: s.lon,
        craft: s.meta?.craft === 1,
        space: s.meta?.space === 1,
        altKm: s.altKm ?? 0,
        image,
      },
      window.location.origin,
    )
  }, [])

  useEffect(() => {
    latest.current = selection
    send()
  }, [selection, send])

  return (
    <div className="legacy-dashboard-wrap glass-strong">
      <iframe
        ref={frame}
        title="LIPAS lunar dashboard"
        src={SRC}
        className="legacy-dashboard-frame"
        onLoad={() => {
          loaded.current = true
          send()
        }}
      />
    </div>
  )
}
