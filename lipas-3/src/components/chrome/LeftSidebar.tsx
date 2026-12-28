import { useMemo, useState } from 'react'
import { formatLatLon, formatXyz, latLonAltToEcef } from '../../adapters/coords'
import { useStore } from '../../state/store'

function Chart({
  series,
  hour,
  color = 'rgba(232, 238, 248, 0.85)',
}: {
  series: { t: number; v: number }[]
  hour: number
  color?: string
}) {
  if (series.length < 2) return null
  const w = 280
  const h = 110
  const pad = { l: 8, r: 8, t: 10, b: 10 }
  const min = Math.min(...series.map((p) => p.v))
  const max = Math.max(...series.map((p) => p.v))
  const span = max - min || 1
  const innerW = w - pad.l - pad.r
  const innerH = h - pad.t - pad.b
  const pts = series.map((p, i) => {
    const x = pad.l + (i / (series.length - 1)) * innerW
    const y = pad.t + (1 - (p.v - min) / span) * innerH
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  const line = `M${pts.join(' L')}`
  const area = `${line} L${pad.l + innerW},${pad.t + innerH} L${pad.l},${pad.t + innerH} Z`
  const hi = Math.max(0, Math.min(series.length - 1, Math.round(hour)))
  const hx = pad.l + (hi / (series.length - 1)) * innerW

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} className="dash-chart" preserveAspectRatio="none">
      <path d={area} fill={color} opacity="0.14" />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <line x1={hx} y1={pad.t} x2={hx} y2={pad.t + innerH} stroke="rgba(232,238,248,0.35)" strokeDasharray="3 4" />
      <text x={pad.l} y={14} fill="rgba(169,183,199,0.9)" fontSize="10">
        {max.toFixed(1)}
      </text>
      <text x={pad.l} y={h - 2} fill="rgba(169,183,199,0.9)" fontSize="10">
        {min.toFixed(1)}
      </text>
    </svg>
  )
}

export function LeftSidebar() {
  const { selection, forecast, followSatellite, setFollowSatellite, setSelection, simTime } = useStore()
  const [chartId, setChartId] = useState<string | null>(null)

  const activeChart = useMemo(() => {
    if (!forecast) return null
    const id = chartId && forecast.channels.some((c) => c.id === chartId) ? chartId : forecast.channels[0]?.id
    return forecast.channels.find((c) => c.id === id) || forecast.channels[0]
  }, [chartId, forecast])

  if (!selection || !forecast) return null

  const lunar = selection.body === 'moon' || selection.kind === 'lunar-site' || selection.kind === 'moon'
  const deep = selection.body === 'deep' || selection.kind === 'comet' || (selection.kind === 'point' && !!selection.xyzKm)
  const ecef =
    selection.lat != null && selection.lon != null
      ? latLonAltToEcef(selection.lat, selection.lon, selection.altKm ?? 0, lunar ? 1737.4 : 6371)
      : selection.xyzKm

  return (
    <aside className="left-sidebar glass-strong">
      <div className="sidebar-head">
        <div>
          <div className="kicker">Dashboard</div>
          <h2>{selection.name}</h2>
          <div className={`call-pill call-${forecast.call.toLowerCase().replace('-', '')}`}>{forecast.call}</div>
        </div>
        <button type="button" className="icon-btn" onClick={() => setSelection(null)} aria-label="Close">
          ✕
        </button>
      </div>

      <section>
        <h3>Location</h3>
        <dl className="kv">
          <div>
            <dt>Type</dt>
            <dd>{selection.kind.replace('-', ' ')}</dd>
          </div>
          {selection.norad && (
            <div>
              <dt>NORAD</dt>
              <dd className="mono">{selection.norad}</dd>
            </div>
          )}
          {selection.lat != null && selection.lon != null && (
            <div>
              <dt>{lunar ? 'Lat lon' : 'Lat lon'}</dt>
              <dd className="mono">{formatLatLon(selection.lat, selection.lon)}</dd>
            </div>
          )}
          {selection.altKm != null && !deep && (
            <div>
              <dt>Altitude</dt>
              <dd className="mono">{selection.altKm.toFixed(1)} km</dd>
            </div>
          )}
          {ecef && (
            <div>
              <dt>{lunar ? 'XYZ' : deep ? 'XYZ' : 'ECEF'}</dt>
              <dd className="mono">{formatXyz(ecef.x, ecef.y, ecef.z)}</dd>
            </div>
          )}
          {selection.meta?.inclination != null && (
            <div>
              <dt>Inclination</dt>
              <dd className="mono">{Number(selection.meta.inclination).toFixed(2)}°</dd>
            </div>
          )}
          {selection.meta?.period_min != null && (
            <div>
              <dt>Period</dt>
              <dd className="mono">{Number(selection.meta.period_min).toFixed(1)} min</dd>
            </div>
          )}
          {selection.meta?.terrain != null && (
            <div>
              <dt>Terrain</dt>
              <dd>{String(selection.meta.terrain)}</dd>
            </div>
          )}
          {selection.meta?.note != null && (
            <div>
              <dt>Note</dt>
              <dd>{String(selection.meta.note)}</dd>
            </div>
          )}
        </dl>
        {selection.kind === 'satellite' && (
          <div className="sat-placeholder" role="img" aria-label={`No image for ${selection.name}`}>No image</div>
        )}
        {selection.kind === 'satellite' && (
          <label className="follow-row">
            <input type="checkbox" checked={followSatellite} onChange={(e) => setFollowSatellite(e.target.checked)} />
            Follow satellite
          </label>
        )}
      </section>

      <section>
        <h3>Nowcast</h3>
        <p className="demo-tag">Demo</p>
        <div className="kpi-grid">
          {forecast.kpis.map((k) => (
            <div key={k.key} className={`kpi level-${k.level}`}>
              <div className="k">{k.label}</div>
              <div className="v">{k.value}</div>
              <div className="u">{k.unit}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3>Alerts</h3>
        <div className="alert-stack">
          {forecast.alerts.map((a) => (
            <div key={a.title} className={`alert ${a.level}`}>
              <strong>{a.title}</strong>
              <span>{a.body}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3>24h chart</h3>
        <div className="metric-pills">
          {forecast.channels.map((c) => (
            <button
              key={c.id}
              type="button"
              className={activeChart?.id === c.id ? 'active' : ''}
              onClick={() => setChartId(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
        {activeChart && (
          <>
            <div className="chart-meta">
              {activeChart.label}
              {activeChart.unit ? ` ${activeChart.unit}` : ''} · {activeChart.value.toFixed(2)}
            </div>
            <Chart series={activeChart.series24h} hour={simTime} />
          </>
        )}
      </section>

      <section>
        <h3>Brief</h3>
        <p className="analysis">{forecast.analysis.summary}</p>
        <ul className="bullets">
          {forecast.analysis.forecasts.map((f) => (
            <li key={f}>
              <span className="mode-forecast">Forecast</span> {f}
            </li>
          ))}
        </ul>
        <p className="muted">{forecast.analysis.uncertainty}</p>
        <p className="muted">{forecast.analysis.sources.join(' · ')}</p>
      </section>
    </aside>
  )
}
