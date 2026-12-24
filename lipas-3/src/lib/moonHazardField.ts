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

type RegionDef = {
  id: string
  layer: HazardLayerId
  level: number
  lat: number
  lon: number
  spreadLat: number
  spreadLon: number
  amp: number
  floor: number
  harm: [number, number, number, number]
  phase: number
  elongLon: number
  armLat?: number
  armLon?: number
  label?: boolean
}

/** Irregular hazard regions — several per layer, overlapping centers, spread in lon. */
const HAZARD_REGIONS: RegionDef[] = [
  { id: 'dust-a', layer: 'dust', level: 1.1, lat: 14, lon: -14, spreadLat: 380, spreadLon: 520, amp: 0.62, floor: 0.68, harm: [0.42, 0.3, 0.18, 0.12], phase: 0.4, elongLon: 1.75, armLat: 8, armLon: 22, label: true },
  { id: 'dust-b', layer: 'dust', level: 1.1, lat: -10, lon: 18, spreadLat: 360, spreadLon: 540, amp: 0.55, floor: 0.68, harm: [0.38, 0.32, 0.2, 0.1], phase: 1.3, elongLon: 1.9, armLat: -12, armLon: -20, label: true },
  { id: 'dust-c', layer: 'dust', level: 1.1, lat: 22, lon: -52, spreadLat: 400, spreadLon: 620, amp: 0.5, floor: 0.68, harm: [0.45, 0.28, 0.16, 0.11], phase: 2.2, elongLon: 2.0, label: true },
  { id: 'dust-d', layer: 'dust', level: 1.5, lat: -6, lon: 8, spreadLat: 280, spreadLon: 400, amp: 0.48, floor: 0.68, harm: [0.36, 0.34, 0.14, 0.1], phase: 0.9, elongLon: 1.65 },
  { id: 'dust-e', layer: 'dust', level: 1.1, lat: -24, lon: 108, spreadLat: 420, spreadLon: 680, amp: 0.44, floor: 0.68, harm: [0.4, 0.26, 0.18, 0.12], phase: 3.1, elongLon: 2.1 },
  { id: 'dust-f', layer: 'dust', level: 1.1, lat: 6, lon: -112, spreadLat: 410, spreadLon: 650, amp: 0.42, floor: 0.68, harm: [0.44, 0.24, 0.15, 0.1], phase: 1.8, elongLon: 1.95 },

  { id: 'micro-a', layer: 'micrometeorites', level: 1.6, lat: 8, lon: -4, spreadLat: 340, spreadLon: 500, amp: 1.3, floor: 1.0, harm: [0.4, 0.3, 0.18, 0.11], phase: 0.6, elongLon: 1.8, armLat: 14, armLon: 30, label: true },
  { id: 'micro-b', layer: 'micrometeorites', level: 1.6, lat: -14, lon: 24, spreadLat: 360, spreadLon: 530, amp: 1.18, floor: 1.0, harm: [0.44, 0.28, 0.2, 0.1], phase: 1.7, elongLon: 1.95, armLat: 6, armLon: -18, label: true },
  { id: 'micro-c', layer: 'micrometeorites', level: 1.6, lat: 18, lon: -48, spreadLat: 380, spreadLon: 580, amp: 1.08, floor: 1.0, harm: [0.38, 0.34, 0.16, 0.12], phase: 2.5, elongLon: 2.05, label: true },
  { id: 'micro-d', layer: 'micrometeorites', level: 2.2, lat: 8, lon: -4, spreadLat: 240, spreadLon: 360, amp: 1.05, floor: 1.0, harm: [0.42, 0.26, 0.14, 0.1], phase: 1.1, elongLon: 1.55 },
  { id: 'micro-e', layer: 'micrometeorites', level: 1.6, lat: -20, lon: -95, spreadLat: 400, spreadLon: 640, amp: 1.02, floor: 1.0, harm: [0.4, 0.3, 0.15, 0.09], phase: 3.3, elongLon: 2.0 },
  { id: 'micro-f', layer: 'micrometeorites', level: 1.6, lat: 4, lon: 118, spreadLat: 390, spreadLon: 620, amp: 0.98, floor: 1.0, harm: [0.36, 0.32, 0.17, 0.11], phase: 2.9, elongLon: 1.85 },

  { id: 'solar-a', layer: 'solar_storms', level: 0.05, lat: 6, lon: 2, spreadLat: 350, spreadLon: 510, amp: 0.1, floor: 0.022, harm: [0.44, 0.3, 0.2, 0.12], phase: 0.5, elongLon: 1.85, armLat: -10, armLon: 24, label: true },
  { id: 'solar-b', layer: 'solar_storms', level: 0.05, lat: -12, lon: -22, spreadLat: 370, spreadLon: 540, amp: 0.092, floor: 0.022, harm: [0.4, 0.34, 0.18, 0.1], phase: 1.6, elongLon: 2.0, armLat: 12, armLon: -16, label: true },
  { id: 'solar-c', layer: 'solar_storms', level: 0.05, lat: 16, lon: 32, spreadLat: 360, spreadLon: 560, amp: 0.086, floor: 0.022, harm: [0.46, 0.28, 0.16, 0.11], phase: 2.4, elongLon: 1.9, label: true },
  { id: 'solar-d', layer: 'solar_storms', level: 0.08, lat: 6, lon: 2, spreadLat: 260, spreadLon: 380, amp: 0.084, floor: 0.022, harm: [0.38, 0.32, 0.14, 0.1], phase: 1.0, elongLon: 1.6 },
  { id: 'solar-e', layer: 'solar_storms', level: 0.05, lat: -22, lon: 102, spreadLat: 400, spreadLon: 660, amp: 0.078, floor: 0.022, harm: [0.42, 0.26, 0.15, 0.1], phase: 3.0, elongLon: 2.1 },
  { id: 'solar-f', layer: 'solar_storms', level: 0.05, lat: 10, lon: -108, spreadLat: 390, spreadLon: 630, amp: 0.075, floor: 0.022, harm: [0.4, 0.3, 0.16, 0.09], phase: 2.2, elongLon: 1.95 },

  { id: 'rad-a', layer: 'radiation', level: 0.05, lat: 4, lon: -6, spreadLat: 330, spreadLon: 480, amp: 0.095, floor: 0.024, harm: [0.42, 0.32, 0.18, 0.11], phase: 0.3, elongLon: 1.8, armLat: 16, armLon: -26, label: true },
  { id: 'rad-b', layer: 'radiation', level: 0.05, lat: -8, lon: 14, spreadLat: 350, spreadLon: 520, amp: 0.088, floor: 0.024, harm: [0.46, 0.3, 0.16, 0.1], phase: 1.5, elongLon: 1.92, armLat: -14, armLon: 20, label: true },
  { id: 'rad-c', layer: 'radiation', level: 0.05, lat: 12, lon: -38, spreadLat: 370, spreadLon: 550, amp: 0.082, floor: 0.024, harm: [0.4, 0.34, 0.2, 0.12], phase: 2.3, elongLon: 2.0, label: true },
  { id: 'rad-d', layer: 'radiation', level: 0.08, lat: 4, lon: -6, spreadLat: 240, spreadLon: 350, amp: 0.08, floor: 0.024, harm: [0.38, 0.28, 0.14, 0.09], phase: 0.9, elongLon: 1.55 },
  { id: 'rad-e', layer: 'radiation', level: 0.05, lat: -18, lon: -88, spreadLat: 400, spreadLon: 640, amp: 0.076, floor: 0.024, harm: [0.44, 0.26, 0.17, 0.1], phase: 2.8, elongLon: 2.05 },
  { id: 'rad-f', layer: 'radiation', level: 0.05, lat: 8, lon: 112, spreadLat: 385, spreadLon: 610, amp: 0.072, floor: 0.024, harm: [0.4, 0.3, 0.15, 0.1], phase: 3.2, elongLon: 1.88 },
]

/** Preferred lat/lon on each region contour for its metric label (defaults to region center). */
const LABEL_ANCHOR: Partial<Record<string, { lat: number; lon: number }>> = {
  'dust-a': { lat: 12, lon: -18 },
  'dust-b': { lat: -12, lon: 20 },
  'dust-c': { lat: 20, lon: -44 },
  'micro-a': { lat: 10, lon: -8 },
  'micro-b': { lat: -16, lon: 22 },
  'micro-c': { lat: 16, lon: -40 },
  'solar-a': { lat: 8, lon: 6 },
  'solar-b': { lat: -14, lon: -18 },
  'solar-c': { lat: 14, lon: 28 },
  'rad-a': { lat: 6, lon: -10 },
  'rad-b': { lat: -10, lon: 12 },
  'rad-c': { lat: 10, lon: -32 },
}

const DRAW_ORDER: HazardLayerId[] = ['dust', 'micrometeorites', 'solar_storms', 'radiation']

function wrapLon(lon: number) {
  let x = lon
  while (x > 180) x -= 360
  while (x < -180) x += 360
  return x
}

function regionLongitude(def: RegionDef, simHour: number) {
  const wobble = Math.sin(simHour * 0.65 + def.lat * 0.07) * 10
  const crawl = Math.sin(simHour * 0.22 + def.lon * 0.04) * 12
  return wrapLon(def.lon + wobble + crawl)
}

function irregularMod(def: RegionDef, ang: number) {
  const [h2, h3, h5, h7] = def.harm
  let m = 1
  m += h2 * Math.sin(2 * ang + def.phase)
  m += h3 * Math.sin(3 * ang + def.phase * 1.2)
  m += h5 * Math.sin(5 * ang + def.phase * 0.9)
  m += h7 * Math.sin(7 * ang + def.phase * 1.5)
  return Math.max(0.45, m)
}

function regionScalar(def: RegionDef, lat: number, lon: number, cLat: number, cLon: number, simHour: number) {
  const pulse = 0.84 + 0.16 * Math.sin(simHour * 1.15 + def.lon * 0.025)
  const wobble = Math.sin(simHour * 2.05 + def.lat * 0.04) * 0.006
  const bump = (aLat: number, aLon: number, sLat: number, sLon: number) => {
    const dLat = lat - aLat
    const dLon = wrapLon(lon - aLon)
    return Math.exp(-(dLat * dLat) / sLat - (dLon * dLon) / sLon)
  }
  let v = bump(cLat, cLon, def.spreadLat, def.spreadLon)
  if (def.armLat != null && def.armLon != null) {
    v += 0.68 * bump(cLat + def.armLat, wrapLon(cLon + def.armLon), def.spreadLat * 0.92, def.spreadLon * 0.92)
  }
  return def.floor + pulse * def.amp * v + wobble
}

export function hazardScalar(layer: HazardLayerId, lat: number, lon: number, simHour: number): number {
  let max = 0
  for (const def of HAZARD_REGIONS) {
    if (def.layer !== layer) continue
    const cLon = regionLongitude(def, simHour)
    const v = regionScalar(def, lat, lon, def.lat, cLon, simHour)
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

type Pt = { x: number; y: number; lat: number; lon: number }

function regionContour(
  def: RegionDef,
  cLon: number,
  simHour: number,
  width: number,
  height: number,
): Pt[] | null {
  const cLat = def.lat
  const centerV = regionScalar(def, cLat, cLon, cLat, cLon, simHour)
  if (centerV < def.level) return null

  const pts: Pt[] = []
  const steps = 72
  const cosLat = Math.cos((cLat * Math.PI) / 180)

  for (let i = 0; i < steps; i++) {
    const ang = (i / steps) * Math.PI * 2
    const mod = irregularMod(def, ang)
    let lo = 0.35
    let hi = 28
    for (let k = 0; k < 18; k++) {
      const r = (lo + hi) / 2
      const dLat = (r * Math.cos(ang) * 0.88) / mod
      const dLon = (r * Math.sin(ang) * def.elongLon) / mod / Math.max(0.45, cosLat)
      const lat = Math.max(-84, Math.min(84, cLat + dLat))
      const lon = wrapLon(cLon + dLon)
      const v = regionScalar(def, lat, lon, cLat, cLon, simHour)
      if (v >= def.level) lo = r
      else hi = r
    }
    const r = lo
    const dLat = (r * Math.cos(ang) * 0.88) / mod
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

function paintRegion(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  layer: HazardLayerId,
  level: number,
  simHour: number,
  width: number,
) {
  const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[layer] ?? [255, 80, 60])
  const pulse = 0.78 + 0.22 * Math.sin(simHour * 1.25 + level)
  const fillA = (0.34 + (level > 1 ? 0.08 : 0.12)) * pulse
  const tLine = Math.min(1, simHour / 24)
  const lineW = 0.75 + 2.45 * (1 - tLine)

  const draw = (ox: number) => {
    ctx.beginPath()
    ctx.moveTo(pts[0].x + ox, pts[0].y)
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x + ox, pts[i].y)
    ctx.closePath()
    ctx.fillStyle = `rgba(${cr},${cg},${cb},${fillA})`
    ctx.fill()
    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${0.98 - tLine * 0.2})`
    ctx.lineWidth = lineW
    ctx.stroke()
  }
  draw(0)
  draw(-width)
  draw(width)
}

function labelEdgeForRegion(
  pts: Pt[],
  anchor: { lat: number; lon: number },
  width: number,
  height: number,
  used: { x: number; y: number }[],
) {
  const ax = lonToPx(anchor.lon, width)
  const ay = latToPy(anchor.lat, height)
  const n = pts.length
  const candidates: { ax: number; ay: number; bx: number; by: number; mx: number; my: number; cost: number }[] = []

  for (let i = 0; i < n; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % n]
    const mx = (a.x + b.x) / 2
    const my = (a.y + b.y) / 2
    const latM = (a.lat + b.lat) / 2
    const lonM = wrapLon((a.lon + b.lon) / 2)
    if (Math.abs(lonM) > 34 || Math.abs(latM) > 38) continue
    const dLon = wrapLon(lonM - anchor.lon)
    const dLat = latM - anchor.lat
    if (Math.hypot(dLon, dLat) > 14) continue
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    if (len < 12) continue
    const cost = Math.hypot(dLon, dLat) + Math.hypot(mx - ax, my - ay) * 0.002
    candidates.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, mx, my, cost })
  }

  candidates.sort((p, q) => p.cost - q.cost)
  const minDist = 118
  for (const c of candidates) {
    if (used.every((u) => Math.hypot(u.x - c.mx, u.y - c.my) >= minDist)) return c
  }
  return null
}

function paintLabelOnContour(
  ctx: CanvasRenderingContext2D,
  edge: { ax: number; ay: number; bx: number; by: number; mx: number; my: number },
  text: string,
  ink: string,
) {
  const tx = edge.bx - edge.ax
  const ty = edge.by - edge.ay
  let angle = Math.atan2(ty, tx)
  if (angle > Math.PI / 2) angle -= Math.PI
  if (angle < -Math.PI / 2) angle += Math.PI

  ctx.save()
  ctx.strokeStyle = ink
  ctx.globalAlpha = 0.95
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(edge.ax, edge.ay)
  ctx.lineTo(edge.bx, edge.by)
  ctx.stroke()

  ctx.translate(edge.mx, edge.my)
  ctx.rotate(angle)
  ctx.font = '700 16px IBM Plex Mono, ui-monospace, monospace'
  const tw = ctx.measureText(text).width
  const boxW = tw + 12
  const boxH = 22
  ctx.fillStyle = 'rgba(4, 6, 10, 0.94)'
  ctx.strokeStyle = ink
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 4)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ink
  ctx.fillText(text, -tw / 2, 5)
  ctx.restore()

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

  const regions = HAZARD_REGIONS.filter((r) => layers[r.layer]).sort(
    (a, b) => DRAW_ORDER.indexOf(a.layer) - DRAW_ORDER.indexOf(b.layer),
  )

  const painted: { def: RegionDef; pts: Pt[] }[] = []

  for (const def of regions) {
    const cLon = regionLongitude(def, simHour)
    const pts = regionContour(def, cLon, simHour, canvas.width, canvas.height)
    if (!pts) continue
    paintRegion(ctx, pts, def.layer, def.level, simHour, canvas.width)
    painted.push({ def, pts })
  }

  const labelUsed: { x: number; y: number }[] = []
  const labelQueue = painted
    .filter((p) => p.def.label)
    .sort((a, b) => {
      const da = Math.hypot(a.def.lat, a.def.lon)
      const db = Math.hypot(b.def.lat, b.def.lon)
      return db - da
    })

  for (const { def, pts } of labelQueue) {
    const anchor = LABEL_ANCHOR[def.id] ?? { lat: def.lat, lon: def.lon }
    const edge = labelEdgeForRegion(pts, anchor, canvas.width, canvas.height, labelUsed)
    if (!edge) continue
    const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[def.layer] ?? [255, 255, 255])
    const text = formatWeatherLabel(def.layer, def.level)
    const ink = `rgb(${cr},${cg},${cb})`
    paintLabelOnContour(ctx, edge, text, ink)
    labelUsed.push({ x: edge.mx, y: edge.my })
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