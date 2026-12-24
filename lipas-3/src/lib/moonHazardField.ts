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
  { layer: 'micrometeorites', level: 1.6, lat: -22, lon: -44, drift: 8.5, spread: 460, amp: 1.15, floor: 1.05 },
  { layer: 'dust', level: 1.1, lat: 36, lon: -22, drift: 7, spread: 540, amp: 0.58, floor: 0.72, label: true },
  { layer: 'dust', level: 1.5, lat: 36, lon: -22, drift: 7, spread: 540, amp: 0.58, floor: 0.72 },
  { layer: 'dust', level: 1.1, lat: -38, lon: 58, drift: 7.2, spread: 580, amp: 0.52, floor: 0.72 },
  { layer: 'radiation', level: 0.05, lat: -18, lon: -48, drift: 8, spread: 440, amp: 0.08, floor: 0.028 },
  { layer: 'micrometeorites', level: 1.6, lat: 22, lon: -28, drift: 7, spread: 420, amp: 1.2, floor: 1.05 },
  { layer: 'dust', level: 1.1, lat: 8, lon: 42, drift: 6.5, spread: 520, amp: 0.5, floor: 0.72, label: true },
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
  let max = 0
  for (const def of HAZARD_BLOBS) {
    if (def.layer !== layer) continue
    const cLon = blobLongitude(def, simHour)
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
  if (layer === 'radiation' || layer === 'solar_storms') return `${level.toFixed(2)} mSv`
  if (layer === 'micrometeorites') return `${level.toFixed(1)} hits/m2/d`
  if (layer === 'dust') return `${level.toFixed(1)} dust idx`
  if (layer === 'temperature') return `${Math.round(level)} K`
  if (layer === 'moonquakes') return `${level.toFixed(1)} seismic`
  const unit = layerUnit(layer)
  return unit ? `${level} ${unit}` : String(level)
}

/** Keep blobs on the camera-facing hemisphere while timeline runs. */
function blobLongitude(def: BlobDef, simHour: number) {
  const wobble = Math.sin(simHour * 0.7 + def.lat * 0.08) * 12
  const crawl = Math.sin(simHour * 0.25 + def.lon * 0.05) * 16
  return wrapLon(def.lon + wobble + crawl)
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
  const tLine = Math.min(1, simHour / 24)
  const lineW = 0.75 + 2.45 * (1 - tLine)

  const draw = (ox: number) => {
    ctx.beginPath()
    ctx.moveTo(pts[0].x + ox, pts[0].y)
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x + ox, pts[i].y)
    ctx.closePath()
    ctx.fillStyle = `rgba(${cr},${cg},${cb},${fillA})`
    ctx.fill()
    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${0.98 - tLine * 0.22})`
    ctx.lineWidth = lineW
    ctx.stroke()
  }
  draw(0)
  draw(-width)
  draw(width)
}

const LAYER_LABEL_SLOTS: Partial<Record<HazardLayerId, { lat: number; lon: number }>> = {
  dust: { lat: 11, lon: -10 },
  micrometeorites: { lat: -9, lon: 11 },
  solar_storms: { lat: 3, lon: -13 },
  radiation: { lat: -5, lon: 4 },
}

function layerLabelPx(layer: HazardLayerId, width: number, height: number) {
  const slot = LAYER_LABEL_SLOTS[layer] ?? { lat: 0, lon: 0 }
  return { x: lonToPx(slot.lon, width), y: latToPy(slot.lat, height) }
}

function diskEllipse(width: number, height: number) {
  return { cx: width * 0.5, cy: height * 0.5, rx: width * 0.24, ry: height * 0.26 }
}

function insideEllipse(px: number, py: number, e: { cx: number; cy: number; rx: number; ry: number }, inset: number) {
  const rx = Math.max(8, e.rx - inset)
  const ry = Math.max(8, e.ry - inset)
  const dx = (px - e.cx) / rx
  const dy = (py - e.cy) / ry
  return dx * dx + dy * dy <= 1
}

function labelBoxInsideDisk(
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  width: number,
  height: number,
) {
  const e = diskEllipse(width, height)
  const inset = 16
  const top = y - boxH + 6
  const corners = () => [
    [x, top],
    [x + boxW, top],
    [x, top + boxH],
    [x + boxW, top + boxH],
  ]

  let bcx = x + boxW / 2
  let bcy = top + boxH / 2
  for (let i = 0; i < 48; i++) {
    if (corners().every(([px, py]) => insideEllipse(px, py, e, inset))) break
    bcx += (e.cx - bcx) * 0.18
    bcy += (e.cy - bcy) * 0.18
    x = bcx - boxW / 2
    y = bcy - boxH / 2 + 6
  }
  return { x, y, top: y - boxH + 6 }
}

function paintLabelAt(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  ink: string,
  width: number,
  height: number,
) {
  ctx.font = '700 19px IBM Plex Mono, ui-monospace, monospace'
  const tw = ctx.measureText(text).width
  const boxW = tw + 16
  const boxH = 28
  let x = cx - boxW / 2
  let y = cy - 4
  const fitted = labelBoxInsideDisk(x, y, boxW, boxH, width, height)
  x = fitted.x
  y = fitted.y
  let top = fitted.top

  const minX = lonToPx(-14, width) + 6
  const maxX = lonToPx(14, width) - boxW - 6
  const minTop = latToPy(24, height) + 6
  const maxTop = latToPy(-22, height) - boxH - 6
  x = Math.max(minX, Math.min(maxX, x))
  top = Math.max(minTop, Math.min(maxTop, top))
  y = top + boxH - 6

  const lx = x
  if (lx + boxW < 0 || lx > width) return
  ctx.fillStyle = 'rgba(4, 6, 10, 0.9)'
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(lx, top, boxW, boxH, 6)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ink
  ctx.fillText(text, lx + 8, y)
}

function paintBlobLabel(
  ctx: CanvasRenderingContext2D,
  def: BlobDef,
  cLon: number,
  _pts: { x: number; y: number }[],
  simHour: number,
  width: number,
  height: number,
) {
  if (!def.label) return
  const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[def.layer] ?? [255, 255, 255])
  const anchor = layerLabelPx(def.layer, width, height)
  const ax = anchor.x
  const ay = anchor.y
  void cLon
  const text = formatWeatherLabel(def.layer, def.level)
  paintLabelAt(ctx, text, ax, ay, `rgb(${cr},${cg},${cb})`, width, height)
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

  for (const def of blobs) {
    const cLon = blobLongitude(def, simHour)
    const pts = radialContourPolygon(def, def.lat, cLon, simHour, canvas.width, canvas.height)
    if (!pts || pts.length < 8) continue
    paintClosedBlob(ctx, def, pts, simHour, canvas.width)
  }

  const LABEL_ORDER: HazardLayerId[] = ['dust', 'micrometeorites', 'solar_storms', 'radiation']
  for (const layer of LABEL_ORDER) {
    if (!layers[layer]) continue
    const def = blobs.find((b) => b.layer === layer && b.label)
    if (!def) continue
    const cLon = blobLongitude(def, simHour)
  const pts = radialContourPolygon(def, def.lat, cLon, simHour, canvas.width, canvas.height) ?? []
  paintBlobLabel(ctx, def, cLon, pts, simHour, canvas.width, canvas.height)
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