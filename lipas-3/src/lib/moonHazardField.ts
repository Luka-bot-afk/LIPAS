import type { HazardLayerId } from '../state/store'

const LAYER_UNITS: Partial<Record<HazardLayerId, string>> = {
  radiation: 'mSv/h',
  solar_storms: 'mSv/h',
  micrometeorites: 'hits/m²/d',
  dust: 'index',
  temperature: 'K swing',
  moonquakes: 'index',
}

export const CONTOUR_LEVELS: Record<string, number[]> = {
  radiation: [0.05, 0.08],
  solar_storms: [0.05, 0.08],
  micrometeorites: [1.6, 2.2],
  dust: [1.1, 1.5],
  temperature: [220],
  moonquakes: [1.1],
}

const LAYER_COLORS: Record<string, [number, number, number]> = {
  radiation: [255, 58, 42],
  solar_storms: [255, 118, 28],
  micrometeorites: [255, 196, 40],
  dust: [198, 158, 88],
  temperature: [72, 175, 255],
  moonquakes: [168, 98, 255],
}

type BlobDef = {
  layer: HazardLayerId
  level: number
  lat: number
  lon: number
  drift: number
  spread: number
  amp: number
  floor: number
  label?: boolean
}

/** Each entry is one enclosed hazard blob (contour level + peak). */
const HAZARD_BLOBS: BlobDef[] = [
  { layer: 'radiation', level: 0.05, lat: 12, lon: -10, drift: 9, spread: 480, amp: 0.095, floor: 0.028, label: true },
  { layer: 'radiation', level: 0.08, lat: 12, lon: -10, drift: 9, spread: 480, amp: 0.095, floor: 0.028 },
  { layer: 'radiation', level: 0.05, lat: -4, lon: 32, drift: 7.5, spread: 420, amp: 0.082, floor: 0.028, label: true },
  { layer: 'solar_storms', level: 0.05, lat: 8, lon: 48, drift: 10, spread: 460, amp: 0.1, floor: 0.025, label: true },
  { layer: 'solar_storms', level: 0.08, lat: 8, lon: 48, drift: 10, spread: 460, amp: 0.1, floor: 0.025 },
  { layer: 'solar_storms', level: 0.05, lat: -16, lon: -82, drift: 9, spread: 500, amp: 0.088, floor: 0.025 },
  { layer: 'micrometeorites', level: 1.6, lat: 5, lon: 16, drift: 8, spread: 400, amp: 1.32, floor: 1.05, label: true },
  { layer: 'micrometeorites', level: 2.2, lat: 5, lon: 16, drift: 8, spread: 400, amp: 1.32, floor: 1.05 },
  { layer: 'micrometeorites', level: 1.6, lat: -22, lon: -44, drift: 8.5, spread: 460, amp: 1.15, floor: 1.05, label: true },
  { layer: 'dust', level: 1.1, lat: 36, lon: -22, drift: 7, spread: 540, amp: 0.58, floor: 0.72, label: true },
  { layer: 'dust', level: 1.5, lat: 36, lon: -22, drift: 7, spread: 540, amp: 0.58, floor: 0.72 },
  { layer: 'dust', level: 1.1, lat: -38, lon: 58, drift: 7.2, spread: 580, amp: 0.52, floor: 0.72 },
]

const DRAW_ORDER: HazardLayerId[] = ['dust', 'micrometeorites', 'solar_storms', 'radiation']

function wrapLon(lon: number) {
  let x = lon
  while (x > 180) x -= 360
  while (x < -180) x += 360
  return x
}

function dist2(lat: number, lon: number, cLat: number, cLon: number) {
  const dLon = wrapLon(lon - cLon)
  const dLat = lat - cLat
  return dLat * dLat + dLon * dLon
}

function blobField(lat: number, lon: number, cLat: number, cLon: number, spread: number) {
  return Math.exp(-dist2(lat, lon, cLat, cLon) / spread)
}

function localScalar(def: BlobDef, lat: number, lon: number, cLat: number, cLon: number, simHour: number) {
  const pulse = 0.84 + 0.16 * Math.sin(simHour * 1.18 + def.lon * 0.02)
  const wobble = Math.sin(simHour * 2.1 + def.lat) * 0.006
  return def.floor + pulse * def.amp * blobField(lat, lon, cLat, cLon, def.spread) + wobble
}

/** Global scalar (export for tooling). */
export function hazardScalar(layer: HazardLayerId, lat: number, lon: number, simHour: number): number {
  const drift = simHour * 9
  let max = 0
  for (const def of HAZARD_BLOBS) {
    if (def.layer !== layer) continue
    const cLon = wrapLon(def.lon + drift * (def.drift / 9))
    const v = localScalar(def, lat, lon, def.lat, cLon, simHour)
    if (v > max) max = v
  }
  return max
}

export function layerUnit(layer: HazardLayerId) {
  return LAYER_UNITS[layer] ?? ''
}

export function contourLevels(layer: HazardLayerId) {
  return CONTOUR_LEVELS[layer] ?? []
}

export function formatWeatherLabel(layer: HazardLayerId, level: number) {
  if (layerUnit(layer).includes('mSv')) return `${level.toFixed(2)} mSv`
  const unit = layerUnit(layer)
  if (unit === 'index' || unit === 'hits/m²/d') return `${level.toFixed(1)}`
  return unit ? `${level} ${unit}` : String(level)
}

function lonToPx(lon: number, width: number) {
  return ((wrapLon(lon) + 180) / 360) * width
}

function latToPy(lat: number, height: number) {
  return ((90 - lat) / 180) * height
}

function radialContourPolygon(
  def: BlobDef,
  cLat: number,
  cLon: number,
  simHour: number,
  width: number,
  height: number,
) {
  const centerV = localScalar(def, cLat, cLon, cLat, cLon, simHour)
  if (centerV < def.level) return null

  const pts: { x: number; y: number; lat: number; lon: number }[] = []
  const steps = 56
  const cosLat = Math.cos((cLat * Math.PI) / 180)

  for (let i = 0; i < steps; i++) {
    const ang = (i / steps) * Math.PI * 2
    let lo = 0.4
    let hi = 26
    for (let k = 0; k < 16; k++) {
      const r = (lo + hi) / 2
      const dLat = r * Math.cos(ang) * 0.95
      const dLon = (r * Math.sin(ang)) / Math.max(0.4, cosLat)
      const lat = Math.max(-82, Math.min(82, cLat + dLat))
      const lon = wrapLon(cLon + dLon)
      const v = localScalar(def, lat, lon, cLat, cLon, simHour)
      if (v >= def.level) lo = r
      else hi = r
    }
    const r = lo
    const dLat = r * Math.cos(ang) * 0.95
    const dLon = (r * Math.sin(ang)) / Math.max(0.4, cosLat)
    const lat = Math.max(-82, Math.min(82, cLat + dLat))
    const lon = wrapLon(cLon + dLon)
    pts.push({ lat, lon, x: lonToPx(lon, width), y: latToPy(lat, height) })
  }
  return pts
}

function timeTint(simHour: number, rgb: [number, number, number]) {
  const t = 0.5 + 0.5 * Math.sin(simHour * 1.2 + 0.3)
  return [
    Math.round(rgb[0] * (0.9 + t * 0.1)),
    Math.round(rgb[1] * (0.88 + t * 0.12)),
    Math.round(rgb[2] * (0.86 + t * 0.14)),
  ] as [number, number, number]
}

function paintClosedBlob(
  ctx: CanvasRenderingContext2D,
  def: BlobDef,
  pts: { x: number; y: number }[],
  simHour: number,
  width: number,
) {
  const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[def.layer] ?? [255, 80, 60])
  const pulse = 0.78 + 0.22 * Math.sin(simHour * 1.25 + def.lat * 0.05)
  const fillA = (0.32 + (def.level > 1 ? 0.08 : 0.12)) * pulse

  const draw = (ox: number) => {
    ctx.beginPath()
    ctx.moveTo(pts[0].x + ox, pts[0].y)
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x + ox, pts[i].y)
    ctx.closePath()
    ctx.fillStyle = `rgba(${cr},${cg},${cb},${fillA})`
    ctx.fill()
    ctx.strokeStyle = `rgba(${cr},${cg},${cb},0.97)`
    ctx.lineWidth = 1.05
    ctx.stroke()
  }
  draw(0)
  draw(-width)
  draw(width)
}

function paintBlobLabel(
  ctx: CanvasRenderingContext2D,
  def: BlobDef,
  pts: { x: number; y: number }[],
  simHour: number,
) {
  if (!def.label) return
  const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[def.layer] ?? [255, 255, 255])
  let sx = 0
  let sy = 0
  for (const p of pts) {
    sx += p.x
    sy += p.y
  }
  const cx = sx / pts.length
  const cy = sy / pts.length - 6
  const text = formatWeatherLabel(def.layer, def.level)
  ctx.font = '700 21px IBM Plex Mono, ui-monospace, monospace'
  const w = ctx.measureText(text).width
  ctx.fillStyle = 'rgba(4, 6, 10, 0.86)'
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(cx - w / 2 - 6, cy - 22, w + 12, 26, 6)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = `rgb(${cr},${cg},${cb})`
  ctx.fillText(text, cx - w / 2, cy)
}

type CanvasPack = { canvas: HTMLCanvasElement; textureKey: string }

export function buildHazardCanvas(
  layers: Record<HazardLayerId, boolean>,
  simMinutes: number,
  size = 2048,
): CanvasPack {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size / 2
  const ctx = canvas.getContext('2d')
  if (!ctx) return { canvas, textureKey: 'empty' }

  const simHour = simMinutes / 60
  const active = (Object.keys(layers) as HazardLayerId[]).filter((k) => layers[k])
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const blobs = HAZARD_BLOBS.filter((b) => layers[b.layer]).sort(
    (a, b) => DRAW_ORDER.indexOf(a.layer) - DRAW_ORDER.indexOf(b.layer),
  )

  const painted: { x: number; y: number; layer: HazardLayerId }[] = []

  for (const def of blobs) {
    const cLon = wrapLon(def.lon + simHour * def.drift)
    const pts = radialContourPolygon(def, def.lat, cLon, simHour, canvas.width, canvas.height)
    if (!pts || pts.length < 8) continue

    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length
    if (painted.some((p) => p.layer === def.layer && Math.hypot(p.x - cx, p.y - cy) < 28)) continue
    if (def.label) painted.push({ x: cx, y: cy, layer: def.layer })

    paintClosedBlob(ctx, def, pts, simHour, canvas.width)
    paintBlobLabel(ctx, def, pts, simHour)
  }

  return { canvas, textureKey: `${simMinutes}-${active.join(',')}` }
}

export function siteThumbStyle(lat: number, lon: number) {
  const x = ((wrapLon(lon) + 180) / 360) * 100
  const y = ((90 - lat) / 180) * 100
  return {
    backgroundImage: `url('${import.meta.env.BASE_URL}ui/moon.jpg')`,
    backgroundSize: '220%',
    backgroundPosition: `${x}% ${y}%`,
  } as const
}