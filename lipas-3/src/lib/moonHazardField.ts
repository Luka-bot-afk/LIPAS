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

type LobeDef = {
  layer: HazardLayerId
  level: number
  lat: number
  lon: number
  spreadLat: number
  spreadLon: number
  amp: number
  floor: number
  /** Harmonic wobble amplitudes for sin(2θ), sin(3θ), sin(5θ), sin(7θ). */
  harm: [number, number, number, number]
  phase: number
  elongLon: number
  armLat?: number
  armLon?: number
  label?: boolean
}

/** Several irregular lobes per hazard layer; regions overlap by design. */
const HAZARD_LOBES: LobeDef[] = [
  { layer: 'dust', level: 1.1, lat: 22, lon: -32, spreadLat: 520, spreadLon: 680, amp: 0.62, floor: 0.7, harm: [0.48, 0.34, 0.22, 0.16], phase: 0.3, elongLon: 1.85, armLat: 6, armLon: 24, label: true },
  { layer: 'dust', level: 1.1, lat: -8, lon: 8, spreadLat: 480, spreadLon: 720, amp: 0.55, floor: 0.7, harm: [0.44, 0.36, 0.2, 0.14], phase: 1.1, elongLon: 2.05, armLat: -14, armLon: -18, label: true },
  { layer: 'dust', level: 1.5, lat: -8, lon: 8, spreadLat: 380, spreadLon: 520, amp: 0.5, floor: 0.7, harm: [0.36, 0.18, 0.16, 0.1], phase: 2.4, elongLon: 1.45 },
  { layer: 'dust', level: 1.1, lat: -28, lon: -68, spreadLat: 500, spreadLon: 800, amp: 0.48, floor: 0.7, harm: [0.34, 0.2, 0.15, 0.09], phase: 0.9, elongLon: 1.85 },
  { layer: 'micrometeorites', level: 1.6, lat: 6, lon: 14, spreadLat: 420, spreadLon: 640, amp: 1.28, floor: 1.02, harm: [0.46, 0.32, 0.2, 0.14], phase: 0.5, elongLon: 1.95, armLat: 18, armLon: 38, label: true },
  { layer: 'micrometeorites', level: 1.6, lat: -14, lon: -22, spreadLat: 460, spreadLon: 700, amp: 1.15, floor: 1.02, harm: [0.5, 0.28, 0.18, 0.12], phase: 1.7, elongLon: 2.1, armLat: 4, armLon: 28, label: true },
  { layer: 'micrometeorites', level: 2.2, lat: 6, lon: 14, spreadLat: 300, spreadLon: 440, amp: 1.1, floor: 1.02, harm: [0.4, 0.22, 0.12, 0.1], phase: 2.8, elongLon: 1.5 },
  { layer: 'micrometeorites', level: 1.6, lat: 18, lon: 42, spreadLat: 440, spreadLon: 760, amp: 1.05, floor: 1.02, harm: [0.33, 0.25, 0.13, 0.09], phase: 3.2, elongLon: 1.9 },
  { layer: 'solar_storms', level: 0.05, lat: 10, lon: -6, spreadLat: 450, spreadLon: 700, amp: 0.1, floor: 0.024, harm: [0.52, 0.34, 0.22, 0.14], phase: 0.8, elongLon: 2.0, armLat: -8, armLon: 22, label: true },
  { layer: 'solar_storms', level: 0.05, lat: -12, lon: 28, spreadLat: 480, spreadLon: 740, amp: 0.092, floor: 0.024, harm: [0.48, 0.36, 0.2, 0.12], phase: 2.1, elongLon: 2.15, armLat: -26, armLon: 8, label: true },
  { layer: 'solar_storms', level: 0.08, lat: 10, lon: -6, spreadLat: 340, spreadLon: 500, amp: 0.088, floor: 0.024, harm: [0.42, 0.2, 0.16, 0.1], phase: 1.4, elongLon: 1.55 },
  { layer: 'solar_storms', level: 0.05, lat: -20, lon: -58, spreadLat: 520, spreadLon: 820, amp: 0.08, floor: 0.024, harm: [0.36, 0.24, 0.12, 0.11], phase: 3.6, elongLon: 2.0 },
  { layer: 'radiation', level: 0.05, lat: 4, lon: -2, spreadLat: 400, spreadLon: 620, amp: 0.094, floor: 0.026, harm: [0.5, 0.36, 0.22, 0.14], phase: 0.2, elongLon: 1.95, armLat: 16, armLon: -28, label: true },
  { layer: 'radiation', level: 0.05, lat: -10, lon: 18, spreadLat: 430, spreadLon: 680, amp: 0.086, floor: 0.026, harm: [0.52, 0.3, 0.18, 0.11], phase: 1.9, elongLon: 2.05, armLat: 8, armLon: -16, label: true },
  { layer: 'radiation', level: 0.08, lat: 4, lon: -2, spreadLat: 310, spreadLon: 460, amp: 0.082, floor: 0.026, harm: [0.4, 0.22, 0.13, 0.1], phase: 2.6, elongLon: 1.45 },
  { layer: 'radiation', level: 0.05, lat: 14, lon: -38, spreadLat: 460, spreadLon: 780, amp: 0.078, floor: 0.026, harm: [0.32, 0.26, 0.14, 0.1], phase: 3.4, elongLon: 1.95 },
]

const DRAW_ORDER: HazardLayerId[] = ['dust', 'micrometeorites', 'solar_storms', 'radiation']

function wrapLon(lon: number) {
  let x = lon
  while (x > 180) x -= 360
  while (x < -180) x += 360
  return x
}

function lobeLongitude(def: LobeDef, simHour: number) {
  const wobble = Math.sin(simHour * 0.65 + def.lat * 0.07) * 10
  const crawl = Math.sin(simHour * 0.22 + def.lon * 0.04) * 14
  return wrapLon(def.lon + wobble + crawl)
}

function irregularMod(def: LobeDef, ang: number) {
  const [h2, h3, h5, h7] = def.harm
  let m = 1
  m += h2 * Math.sin(2 * ang + def.phase)
  m += h3 * Math.sin(3 * ang + def.phase * 1.25)
  m += h5 * Math.sin(5 * ang + def.phase * 0.85)
  m += h7 * Math.sin(7 * ang + def.phase * 1.6)
  return Math.max(0.38, m)
}

function lobeScalar(def: LobeDef, lat: number, lon: number, cLat: number, cLon: number, simHour: number) {
  const pulse = 0.84 + 0.16 * Math.sin(simHour * 1.12 + def.lon * 0.025)
  const wobble = Math.sin(simHour * 2.0 + def.lat * 0.04) * 0.006
  const core = (aLat: number, aLon: number, scale = 1) => {
    const dLat = lat - aLat
    const dLon = wrapLon(lon - aLon)
    return Math.exp(-(dLat * dLat) / (def.spreadLat * scale) - (dLon * dLon) / (def.spreadLon * scale))
  }
  const ell = core(cLat, cLon)
  const arm =
    def.armLat != null && def.armLon != null
      ? core(cLat + def.armLat, wrapLon(cLon + def.armLon), 0.92) * 0.72
      : 0
  return def.floor + pulse * def.amp * (ell + arm) + wobble
}

export function hazardScalar(layer: HazardLayerId, lat: number, lon: number, simHour: number): number {
  let max = 0
  for (const def of HAZARD_LOBES) {
    if (def.layer !== layer) continue
    const cLon = lobeLongitude(def, simHour)
    const v = lobeScalar(def, lat, lon, def.lat, cLon, simHour)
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

function lonToPx(lon: number, width: number) {
  return ((wrapLon(lon) + 180) / 360) * width
}

function latToPy(lat: number, height: number) {
  return ((90 - lat) / 180) * height
}

function pxToLon(x: number, width: number) {
  return (x / width) * 360 - 180
}

function irregularContourPolygon(
  def: LobeDef,
  cLat: number,
  cLon: number,
  simHour: number,
  width: number,
  height: number,
) {
  const centerV = lobeScalar(def, cLat, cLon, cLat, cLon, simHour)
  if (centerV < def.level) return null

  const pts: { x: number; y: number; lat: number; lon: number }[] = []
  const steps = 64
  const cosLat = Math.cos((cLat * Math.PI) / 180)

  for (let i = 0; i < steps; i++) {
    const ang = (i / steps) * Math.PI * 2
    const mod = irregularMod(def, ang)
    let lo = 0.35
    let hi = 32
    for (let k = 0; k < 17; k++) {
      const r = (lo + hi) / 2
      const dLat = (r * Math.cos(ang) * 0.9) / mod
      const dLon = (r * Math.sin(ang) * def.elongLon) / mod / Math.max(0.45, cosLat)
      const lat = Math.max(-84, Math.min(84, cLat + dLat))
      const lon = wrapLon(cLon + dLon)
      const v = lobeScalar(def, lat, lon, cLat, cLon, simHour)
      if (v >= def.level) lo = r
      else hi = r
    }
    const r = lo
    const dLat = (r * Math.cos(ang) * 0.9) / mod
    const dLon = (r * Math.sin(ang) * def.elongLon) / mod / Math.max(0.45, cosLat)
    const lat = Math.max(-84, Math.min(84, cLat + dLat))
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

function paintClosedLobe(
  ctx: CanvasRenderingContext2D,
  def: LobeDef,
  pts: { x: number; y: number }[],
  simHour: number,
  width: number,
) {
  const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[def.layer] ?? [255, 80, 60])
  const pulse = 0.78 + 0.22 * Math.sin(simHour * 1.25 + def.lat * 0.05)
  const fillA = (0.34 + (def.level > 1 ? 0.07 : 0.11)) * pulse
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

function onVisibleDisk(px: number, py: number, width: number, height: number) {
  const lon = pxToLon(px, width)
  const lat = 90 - (py / height) * 180
  return Math.abs(lon) < 52 && Math.abs(lat) < 58
}

function pickLabelVertex(
  pts: { x: number; y: number }[],
  width: number,
  height: number,
  used: { x: number; y: number }[],
) {
  const cx = width * 0.5
  const cy = height * 0.5
  let bestI = -1
  let best = -1e9
  for (let i = 0; i < pts.length; i += 2) {
    const p = pts[i]
    if (p.x < width * 0.14 || p.x > width * 0.86) continue
    if (p.y < height * 0.1 || p.y > height * 0.9) continue
    if (!onVisibleDisk(p.x, p.y, width, height)) continue
    const lon = Math.abs(pxToLon(p.x, width))
    if (lon > 34) continue
    let sep = 1e6
    for (const u of used) {
      const d = Math.hypot(u.x - p.x, u.y - p.y)
      if (d < sep) sep = d
    }
    const distCenter = Math.hypot(p.x - cx, p.y - cy)
    const score = sep * 0.55 + (width * 0.4 - distCenter) * 0.35 - lon * 4
    if (score > best) {
      best = score
      bestI = i
    }
  }
  if (bestI < 0) {
    for (let i = 0; i < pts.length; i += 3) {
      const p = pts[i]
      if (p.x < width * 0.2 || p.x > width * 0.8) continue
      const score = -Math.hypot(p.x - cx, p.y - cy)
      if (score > best) {
        best = score
        bestI = i
      }
    }
  }
  return bestI
}

function paintContourLabel(
  ctx: CanvasRenderingContext2D,
  pts: { x: number; y: number }[],
  index: number,
  text: string,
  ink: string,
  width: number,
  height: number,
) {
  if (index < 0) return
  const n = pts.length
  const p = pts[index]
  const prev = pts[(index - 1 + n) % n]
  const next = pts[(index + 1) % n]
  const cx = pts.reduce((s, q) => s + q.x, 0) / n
  const cy = pts.reduce((s, q) => s + q.y, 0) / n
  const inx = (cx - p.x) * 0.06
  const iny = (cy - p.y) * 0.06
  const tx = next.x - prev.x
  const ty = next.y - prev.y
  const len = Math.hypot(tx, ty) || 1
  const px = (-ty / len) * 10
  const py = (tx / len) * 10
  paintLabelAt(ctx, text, p.x + inx + px, p.y + iny + py, ink, width, height)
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
  ctx.font = '700 17px IBM Plex Mono, ui-monospace, monospace'
  const tw = ctx.measureText(text).width
  const boxW = tw + 14
  const boxH = 26
  let x = cx - boxW / 2
  let y = cy + 6
  let top = y - boxH + 6

  const minX = lonToPx(-18, width) + 4
  const maxX = lonToPx(18, width) - boxW - 4
  const minTop = latToPy(26, height) + 4
  const maxTop = latToPy(-24, height) - boxH - 4
  x = Math.max(minX, Math.min(maxX, x))
  top = Math.max(minTop, Math.min(maxTop, top))
  y = top + boxH - 6

  if (x + boxW < 0 || x > width) return
  ctx.fillStyle = 'rgba(4, 6, 10, 0.88)'
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(x, top, boxW, boxH, 5)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ink
  ctx.fillText(text, x + 7, y)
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

  const lobes = HAZARD_LOBES.filter((b) => layers[b.layer]).sort(
    (a, b) => DRAW_ORDER.indexOf(a.layer) - DRAW_ORDER.indexOf(b.layer),
  )

  const labelPlaced: { x: number; y: number }[] = []
  const contours: { def: LobeDef; pts: { x: number; y: number }[] }[] = []

  for (const def of lobes) {
    const cLon = lobeLongitude(def, simHour)
    const pts = irregularContourPolygon(def, def.lat, cLon, simHour, canvas.width, canvas.height)
    if (!pts || pts.length < 10) continue
    paintClosedLobe(ctx, def, pts, simHour, canvas.width)
    contours.push({ def, pts })
  }

  for (const { def, pts } of contours) {
    if (!def.label) continue
    const idx = pickLabelVertex(pts, canvas.width, canvas.height, labelPlaced)
    if (idx < 0) continue
    const p = pts[idx]
    const minSep = 72
    if (labelPlaced.some((u) => Math.hypot(u.x - p.x, u.y - p.y) < minSep)) continue
    labelPlaced.push({ x: p.x, y: p.y })
    const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[def.layer] ?? [255, 255, 255])
    const text = formatWeatherLabel(def.layer, def.level)
    paintContourLabel(ctx, pts, idx, text, `rgb(${cr},${cg},${cb})`, canvas.width, canvas.height)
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