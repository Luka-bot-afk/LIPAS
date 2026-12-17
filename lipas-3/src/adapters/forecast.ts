/**
 * Forecast adapter — context-aware KPIs matching the old LIPAS dashboard.
 * Series are demonstration data unless labeled otherwise.
 */

export type HazardLevel = 'quiet' | 'elevated' | 'high' | 'severe' | 'go' | 'caution' | 'nogo'

export type SelectionKind = 'earth' | 'moon' | 'satellite' | 'lunar-site' | 'comet' | 'point' | 'debris'

export type Selection = {
  id: string
  kind: SelectionKind
  name: string
  lat?: number
  lon?: number
  altKm?: number
  xyzKm?: { x: number; y: number; z: number }
  norad?: string
  body?: 'earth' | 'moon' | 'deep'
  meta?: Record<string, string | number | undefined>
}

export type SeriesPoint = { t: number; v: number }

export type Kpi = {
  key: string
  label: string
  value: string
  unit: string
  level: 'go' | 'caution' | 'nogo'
}

export type HazardChannel = {
  id: string
  label: string
  unit: string
  level: HazardLevel
  value: number
  series24h: SeriesPoint[]
  note: string
}

export type AlertItem = {
  level: 'ok' | 'caution' | 'nogo'
  title: string
  body: string
}

export type ForecastBundle = {
  source: 'demonstration'
  updatedAt: string
  selection: Selection
  intensity: number
  level: HazardLevel
  call: 'GO' | 'CAUTION' | 'NO-GO'
  kpis: Kpi[]
  channels: HazardChannel[]
  alerts: AlertItem[]
  nowcast: Record<string, number | string>
  analysis: {
    summary: string
    forecasts: string[]
    uncertainty: string
    sources: string[]
  }
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}

function wave(seed: number, n: number, base: number, amp: number, phase = 0): SeriesPoint[] {
  return Array.from({ length: n }, (_, i) => ({
    t: i,
    v: Math.round((base + amp * Math.sin(i / 3.5 + phase + seed * 6) + amp * 0.22 * Math.sin(i / 1.7 + seed)) * 100) / 100,
  }))
}

function at(series: SeriesPoint[], hour: number) {
  const i = Math.max(0, Math.min(series.length - 1, Math.round(hour)))
  return series[i]?.v ?? 0
}

function band(v: number, soft: number, hard: number): 'go' | 'caution' | 'nogo' {
  if (v >= hard) return 'nogo'
  if (v >= soft) return 'caution'
  return 'go'
}

function levelFrom(v: number, thresholds: [number, number, number]): HazardLevel {
  if (v >= thresholds[2]) return 'severe'
  if (v >= thresholds[1]) return 'high'
  if (v >= thresholds[0]) return 'elevated'
  return 'quiet'
}

const EARTH_CHANNELS = [
  { id: 'kp', label: 'Kp', unit: '', base: 2.4, amp: 1.8, thr: [4, 6, 8] as [number, number, number] },
  { id: 'dst', label: 'Dst', unit: 'nT', base: -14, amp: 18, thr: [-30, -50, -100] as [number, number, number] },
  { id: 'aurora_pct', label: 'Aurora', unit: '%', base: 16, amp: 12, thr: [30, 50, 75] as [number, number, number] },
  { id: 'hf_blackout', label: 'HF blackout', unit: 'index', base: 1.1, amp: 0.8, thr: [2, 4, 6] as [number, number, number] },
  { id: 'gnss_scintillation', label: 'GNSS scint.', unit: 'index', base: 2.0, amp: 0.9, thr: [3, 5, 7] as [number, number, number] },
  { id: 'aviation_usv_h', label: 'Aviation dose', unit: 'µSv/h', base: 4.2, amp: 1.6, thr: [6, 12, 20] as [number, number, number] },
  { id: 'solar_wind', label: 'Solar wind', unit: 'km/s', base: 420, amp: 90, thr: [500, 650, 800] as [number, number, number] },
  { id: 'particles', label: 'Particles', unit: 'index', base: 1.2, amp: 1.1, thr: [2.5, 4, 6] as [number, number, number] },
]

const SAT_CHANNELS = [
  { id: 'kp', label: 'Kp', unit: '', base: 2.6, amp: 1.9, thr: [4, 6, 8] as [number, number, number] },
  { id: 'sep', label: 'SEP', unit: 'index', base: 1.1, amp: 1.4, thr: [2, 4, 6] as [number, number, number] },
  { id: 'saa', label: 'SAA', unit: 'index', base: 2.2, amp: 1.5, thr: [3, 5, 7] as [number, number, number] },
  { id: 'drag', label: 'Drag', unit: 'index', base: 1.4, amp: 1.0, thr: [2.5, 4, 6] as [number, number, number] },
  { id: 'charging', label: 'Charging', unit: 'index', base: 1.3, amp: 1.1, thr: [2.5, 4, 6] as [number, number, number] },
  { id: 'belt_dose', label: 'Belt dose', unit: 'index', base: 2.0, amp: 1.3, thr: [3, 5, 7] as [number, number, number] },
  { id: 'leo_dose_usv_h', label: 'Orbit dose', unit: 'µSv/h', base: 5.5, amp: 2.4, thr: [8, 15, 28] as [number, number, number] },
  { id: 'eclipse', label: 'Eclipse', unit: 'frac', base: 0.35, amp: 0.25, thr: [0.5, 0.7, 0.9] as [number, number, number] },
]

const LUNAR_CHANNELS = [
  { id: 'radiation', label: 'Radiation', unit: 'mGy/d', base: 0.28, amp: 0.12, thr: [0.35, 0.55, 0.9] as [number, number, number] },
  { id: 'solar_storms', label: 'Solar storm', unit: 'index', base: 1.4, amp: 1.2, thr: [2.5, 4, 6] as [number, number, number] },
  { id: 'dust', label: 'Dust', unit: 'level', base: 1.3, amp: 0.7, thr: [1.8, 2.8, 4] as [number, number, number] },
  { id: 'temperature', label: 'Temperature', unit: 'K', base: 220, amp: 90, thr: [280, 340, 380] as [number, number, number] },
  { id: 'micrometeorites', label: 'Micrometeorites', unit: '/d', base: 1.6, amp: 0.5, thr: [2, 3, 4.5] as [number, number, number] },
  { id: 'moonquakes', label: 'Moonquakes', unit: 'index', base: 1.0, amp: 0.6, thr: [1.6, 2.5, 3.5] as [number, number, number] },
]

function pickDefs(selection: Selection) {
  if (selection.body === 'moon' || selection.kind === 'lunar-site' || selection.kind === 'moon') return LUNAR_CHANNELS
  if (selection.kind === 'satellite' || selection.kind === 'debris') return SAT_CHANNELS
  return EARTH_CHANNELS
}

function buildKpis(selection: Selection, now: Record<string, number | string>): Kpi[] {
  const n = now as Record<string, number>
  const fmt = (v: number, d: number) => (Number.isFinite(v) ? v.toFixed(d) : '—')

  if (selection.kind === 'satellite' || selection.kind === 'debris') {
    return [
      { key: 'kp', label: 'Kp / G-scale', value: `${fmt(n.kp, 1)} ${n.g_scale || ''}`.trim(), unit: 'geomagnetic', level: band(n.kp, 4, 6) },
      { key: 'sep', label: 'SEP', value: fmt(n.sep, 1), unit: 'index', level: band(n.sep, 2, 4) },
      { key: 'saa', label: 'SAA', value: fmt(n.saa, 1), unit: 'index', level: band(n.saa, 3, 5) },
      { key: 'drag', label: 'Drag', value: fmt(n.drag, 1), unit: 'index', level: band(n.drag, 2.5, 4) },
      { key: 'charging', label: 'Charging', value: fmt(n.charging, 1), unit: 'index', level: band(n.charging, 2.5, 4) },
      { key: 'belt', label: 'Belt dose', value: fmt(n.belt_dose, 1), unit: 'index', level: band(n.belt_dose, 3, 5) },
      { key: 'orbit', label: 'Orbit dose', value: fmt(n.leo_dose_usv_h, 1), unit: 'µSv/h', level: band(n.leo_dose_usv_h, 8, 15) },
      { key: 'eclipse', label: 'Eclipse', value: fmt(n.eclipse, 2), unit: 'frac', level: 'go' },
    ]
  }

  if (selection.body === 'moon' || selection.kind === 'lunar-site' || selection.kind === 'moon') {
    return [
      { key: 'rad', label: 'Radiation', value: fmt(n.radiation, 2), unit: 'mGy/d', level: band(n.radiation, 0.35, 0.55) },
      { key: 'storm', label: 'Solar storm', value: fmt(n.solar_storms, 1), unit: 'index', level: band(n.solar_storms, 2.5, 4) },
      { key: 'dust', label: 'Dust', value: fmt(n.dust, 1), unit: 'level', level: band(n.dust, 1.8, 2.8) },
      { key: 'temp', label: 'Temperature', value: fmt(n.temperature, 0), unit: 'K', level: band(n.temperature, 280, 340) },
      { key: 'meteor', label: 'Micrometeorites', value: fmt(n.micrometeorites, 1), unit: '/d', level: band(n.micrometeorites, 2, 3) },
      { key: 'quake', label: 'Moonquakes', value: fmt(n.moonquakes, 1), unit: 'index', level: band(n.moonquakes, 1.6, 2.5) },
    ]
  }

  return [
    { key: 'kp', label: 'Kp / G-scale', value: `${fmt(n.kp, 1)} ${n.g_scale || ''}`.trim(), unit: 'geomagnetic', level: band(n.kp, 4, 6) },
    { key: 'aurora', label: 'Aurora', value: fmt(n.aurora_pct, 0), unit: '%', level: band(n.aurora_pct, 30, 50) },
    { key: 'dose', label: 'Aviation dose', value: fmt(n.aviation_usv_h, 1), unit: 'µSv/h', level: band(n.aviation_usv_h, 6, 12) },
    { key: 'dst', label: 'Dst', value: fmt(n.dst, 0), unit: 'nT', level: band(Math.abs(n.dst), 30, 50) },
    { key: 'flare', label: 'Flare', value: String(n.flare_class || 'B2'), unit: 'GOES', level: 'go' },
    { key: 'hf', label: 'HF blackout', value: fmt(n.hf_blackout, 1), unit: 'index', level: band(n.hf_blackout, 2, 4) },
    { key: 'gnss', label: 'GNSS scint.', value: fmt(n.gnss_scintillation, 1), unit: 'index', level: band(n.gnss_scintillation, 3, 5) },
    { key: 'sw', label: 'Solar wind', value: fmt(n.solar_wind, 0), unit: 'km/s', level: band(n.solar_wind, 500, 650) },
  ]
}

export function buildForecast(selection: Selection, simHour = 0): ForecastBundle {
  const seed = hash(selection.id + selection.kind)
  const defs = pickDefs(selection)

  const channels: HazardChannel[] = defs.map((d, i) => {
    const series = wave(seed + i * 0.07, 25, d.base, d.amp, i)
    // Dst thresholds are negative; invert level check for that channel
    const value = at(series, simHour)
    const level =
      d.id === 'dst'
        ? levelFrom(Math.abs(value), [30, 50, 100])
        : levelFrom(value, d.thr)
    return {
      id: d.id,
      label: d.label,
      unit: d.unit,
      level,
      value,
      series24h: series,
      note: 'Demo series',
    }
  })

  const nowcast: Record<string, number | string> = {}
  channels.forEach((c) => {
    nowcast[c.id] = c.value
  })
  const kp = Number(nowcast.kp || 2.1)
  nowcast.g_scale = kp >= 7 ? 'G4' : kp >= 5 ? 'G2' : kp >= 4 ? 'G1' : 'G0'
  nowcast.flare_class = kp >= 5 ? 'C3' : 'B2'
  if (selection.lat != null) nowcast.mag_lat = selection.lat
  nowcast.lst_h = (12 + simHour) % 24

  const kpis = buildKpis(selection, nowcast)
  const worst = kpis.reduce((a, k) => (k.level === 'nogo' ? 2 : k.level === 'caution' ? Math.max(a, 1) : a), 0)
  const call = worst === 2 ? 'NO-GO' : worst === 1 ? 'CAUTION' : 'GO'
  const level: HazardLevel = worst === 2 ? 'severe' : worst === 1 ? 'elevated' : 'quiet'
  const intensity = worst === 2 ? 0.82 : worst === 1 ? 0.48 : 0.18

  const alerts: AlertItem[] =
    call === 'GO'
      ? [
          {
            level: 'ok',
            title: 'Quiet day sketch',
            body: 'Demo calm-day estimate so the board, map, and chart still work. Not a live SWPC feed.',
          },
        ]
      : call === 'CAUTION'
        ? [
            {
              level: 'caution',
              title: 'Watch channels elevated',
              body: 'One or more hazard channels are above quiet thresholds in this demo series. Keep EVA or ops short.',
            },
          ]
        : [
            {
              level: 'nogo',
              title: 'Hold recommended',
              body: 'Demo series shows high hazard intensity. Treat as a forecast sketch, not an observation.',
            },
          ]

  const lunarish = selection.body === 'moon' || selection.kind === 'lunar-site' || selection.kind === 'moon'
  const analysis = lunarish
    ? {
        summary: `${selection.name}: lunar posture is ${call}. Channels cover radiation, solar storms, dust, thermal swing, micrometeorites, and moonquakes.`,
        forecasts: [
          'Next 6h: thermal swing continues. Prefer lower dust intervals for EVA.',
          'Next 24h: solar storm index may rise if particle channels elevate.',
        ],
        uncertainty: 'Wide uncertainty. No live lunar sensor feed on this host.',
        sources: ['Demo model', 'LIPAS channel taxonomy', 'Public mission site coordinates'],
      }
    : selection.kind === 'satellite' || selection.kind === 'debris'
      ? {
          summary: `${selection.name}: orbital assessment is ${call}. KPIs follow the Earth satellite board (Kp, SEP, SAA, drag, charging, belt and orbit dose).`,
          forecasts: [
            'Next 6h: watch SAA passes if LEO.',
            'Next 24h: particle channel may elevate after a modeled CME arrival.',
          ],
          uncertainty: 'Orbit elements from CelesTrak subset where available. Hazard values are demo.',
          sources: ['CelesTrak GP subset', 'Demo space weather adapter'],
        }
      : {
          summary: `${selection.name}: near Earth assessment is ${call}.`,
          forecasts: [
            'Next 6h: quiet to elevated geomagnetic sketch.',
            'Next 24h: solar wind speed may rise.',
          ],
          uncertainty: 'Demo only. Connect a live SWPC feed for ops use.',
          sources: ['Demo model', 'LIPAS Earth dashboard channels'],
        }

  return {
    source: 'demonstration',
    updatedAt: new Date().toISOString(),
    selection,
    intensity,
    level,
    call,
    kpis,
    channels,
    alerts,
    nowcast,
    analysis,
  }
}

export function compareSeries(a: Selection, b: Selection) {
  const fa = buildForecast(a)
  const fb = buildForecast(b)
  const keys = new Set([...fa.kpis.map((k) => k.key), ...fb.kpis.map((k) => k.key)])
  return {
    source: 'demonstration' as const,
    left: fa,
    right: fb,
    rows: [...keys].map((id) => {
      const ca = fa.kpis.find((c) => c.key === id)
      const cb = fb.kpis.find((c) => c.key === id)
      return {
        id,
        label: ca?.label || cb?.label || id,
        a: ca?.value ?? null,
        b: cb?.value ?? null,
        unit: ca?.unit || cb?.unit || '',
      }
    }),
  }
}
