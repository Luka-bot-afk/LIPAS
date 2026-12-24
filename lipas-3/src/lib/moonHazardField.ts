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
  lobeCount?: number
  label?: boolean
}

/** Irregular hazard regions — several per layer, overlapping centers, spread in lon. */
const HAZARD_REGIONS: RegionDef[] = [
  { id: 'dust-a', layer: 'dust', level: 1.1, lat: 12, lon: -46, spreadLat: 380, spreadLon: 520, amp: 0.62, floor: 0.68, harm: [0.42, 0.3, 0.18, 0.12], phase: 0.4, elongLon: 1.0, armLat: 8, armLon: 22 },
  { id: 'dust-b', layer: 'dust', level: 1.1, lat: -14, lon: 6, spreadLat: 360, spreadLon: 540, amp: 0.55, floor: 0.68, harm: [0.38, 0.32, 0.2, 0.1], phase: 1.3, elongLon: 1.0, armLat: -12, armLon: -20 },
  { id: 'dust-c', layer: 'dust', level: 1.1, lat: 22, lon: -52, spreadLat: 400, spreadLon: 620, amp: 0.5, floor: 0.68, harm: [0.45, 0.28, 0.16, 0.11], phase: 2.2, elongLon: 1.0 },
  { id: 'dust-d', layer: 'dust', level: 1.5, lat: -6, lon: 8, spreadLat: 280, spreadLon: 400, amp: 0.48, floor: 0.68, harm: [0.36, 0.34, 0.14, 0.1], phase: 0.9, elongLon: 1.0 },
  { id: 'dust-e', layer: 'dust', level: 1.1, lat: -24, lon: 108, spreadLat: 420, spreadLon: 680, amp: 0.44, floor: 0.68, harm: [0.4, 0.26, 0.18, 0.12], phase: 3.1, elongLon: 1.0 },
  { id: 'dust-f', layer: 'dust', level: 1.1, lat: 6, lon: -112, spreadLat: 410, spreadLon: 650, amp: 0.42, floor: 0.68, harm: [0.44, 0.24, 0.15, 0.1], phase: 1.8, elongLon: 1.0 },
  {
    id: 'dust-g',
    layer: 'dust',
    level: 1.1,
    lat: 20,
    lon: 11,
    spreadLat: 320,
    spreadLon: 320,
    amp: 0.58,
    floor: 0.68,
    harm: [0.52, 0.44, 0.3, 0.2],
    phase: 0.7,
    elongLon: 1.0,
    lobeCount: 6,
    label: true,
  },

  { id: 'micro-a', layer: 'micrometeorites', level: 1.6, lat: 6, lon: -40, spreadLat: 340, spreadLon: 500, amp: 1.3, floor: 1.0, harm: [0.4, 0.3, 0.18, 0.11], phase: 0.6, elongLon: 1.0, armLat: 14, armLon: 30 },
  { id: 'micro-b', layer: 'micrometeorites', level: 1.6, lat: -16, lon: 10, spreadLat: 360, spreadLon: 530, amp: 1.18, floor: 1.0, harm: [0.44, 0.28, 0.2, 0.1], phase: 1.7, elongLon: 1.0, armLat: 6, armLon: -18 },
  { id: 'micro-c', layer: 'micrometeorites', level: 1.6, lat: 18, lon: -48, spreadLat: 380, spreadLon: 580, amp: 1.08, floor: 1.0, harm: [0.38, 0.34, 0.16, 0.12], phase: 2.5, elongLon: 1.0 },
  { id: 'micro-d', layer: 'micrometeorites', level: 2.2, lat: 2, lon: -8, spreadLat: 240, spreadLon: 360, amp: 1.05, floor: 1.0, harm: [0.42, 0.26, 0.14, 0.1], phase: 1.1, elongLon: 1.0 },
  { id: 'micro-e', layer: 'micrometeorites', level: 1.6, lat: -20, lon: -95, spreadLat: 400, spreadLon: 640, amp: 1.02, floor: 1.0, harm: [0.4, 0.3, 0.15, 0.09], phase: 3.3, elongLon: 1.0 },
  { id: 'micro-f', layer: 'micrometeorites', level: 1.6, lat: 4, lon: 118, spreadLat: 390, spreadLon: 620, amp: 0.98, floor: 1.0, harm: [0.36, 0.32, 0.17, 0.11], phase: 2.9, elongLon: 1.0 },
  {
    id: 'micro-g',
    layer: 'micrometeorites',
    level: 1.6,
    lat: 8,
    lon: 13,
    spreadLat: 300,
    spreadLon: 300,
    amp: 1.22,
    floor: 1.0,
    harm: [0.48, 0.4, 0.28, 0.18],
    phase: 1.2,
    elongLon: 1.0,
    lobeCount: 6,
    label: true,
  },

  { id: 'solar-a', layer: 'solar_storms', level: 0.05, lat: 8, lon: -36, spreadLat: 350, spreadLon: 510, amp: 0.1, floor: 0.022, harm: [0.44, 0.3, 0.2, 0.12], phase: 0.5, elongLon: 1.0, armLat: -10, armLon: 24 },
  { id: 'solar-b', layer: 'solar_storms', level: 0.05, lat: -14, lon: -8, spreadLat: 370, spreadLon: 540, amp: 0.092, floor: 0.022, harm: [0.4, 0.34, 0.18, 0.1], phase: 1.6, elongLon: 1.0, armLat: 12, armLon: -16 },
  { id: 'solar-c', layer: 'solar_storms', level: 0.05, lat: 16, lon: 32, spreadLat: 360, spreadLon: 560, amp: 0.086, floor: 0.022, harm: [0.46, 0.28, 0.16, 0.11], phase: 2.4, elongLon: 1.0 },
  { id: 'solar-d', layer: 'solar_storms', level: 0.08, lat: 0, lon: -12, spreadLat: 260, spreadLon: 380, amp: 0.084, floor: 0.022, harm: [0.38, 0.32, 0.14, 0.1], phase: 1.0, elongLon: 1.0 },
  { id: 'solar-e', layer: 'solar_storms', level: 0.05, lat: -22, lon: 102, spreadLat: 400, spreadLon: 660, amp: 0.078, floor: 0.022, harm: [0.42, 0.26, 0.15, 0.1], phase: 3.0, elongLon: 1.0 },
  { id: 'solar-f', layer: 'solar_storms', level: 0.05, lat: 10, lon: -108, spreadLat: 390, spreadLon: 630, amp: 0.075, floor: 0.022, harm: [0.4, 0.3, 0.16, 0.09], phase: 2.2, elongLon: 1.0 },
  {
    id: 'solar-g',
    layer: 'solar_storms',
    level: 0.05,
    lat: 16,
    lon: 7,
    spreadLat: 310,
    spreadLon: 310,
    amp: 0.098,
    floor: 0.022,
    harm: [0.5, 0.42, 0.3, 0.2],
    phase: 2.0,
    elongLon: 1.0,
    lobeCount: 6,
    label: true,
  },

  { id: 'rad-a', layer: 'radiation', level: 0.05, lat: 4, lon: -44, spreadLat: 330, spreadLon: 480, amp: 0.095, floor: 0.024, harm: [0.42, 0.32, 0.18, 0.11], phase: 0.3, elongLon: 1.0, armLat: 16, armLon: -26 },
  { id: 'rad-b', layer: 'radiation', level: 0.05, lat: -10, lon: 4, spreadLat: 350, spreadLon: 520, amp: 0.088, floor: 0.024, harm: [0.46, 0.3, 0.16, 0.1], phase: 1.5, elongLon: 1.0, armLat: -14, armLon: 20 },
  { id: 'rad-c', layer: 'radiation', level: 0.05, lat: 12, lon: -38, spreadLat: 370, spreadLon: 550, amp: 0.082, floor: 0.024, harm: [0.4, 0.34, 0.2, 0.12], phase: 2.3, elongLon: 1.0 },
  { id: 'rad-d', layer: 'radiation', level: 0.08, lat: -2, lon: -14, spreadLat: 240, spreadLon: 350, amp: 0.08, floor: 0.024, harm: [0.38, 0.28, 0.14, 0.09], phase: 0.9, elongLon: 1.0 },
  { id: 'rad-e', layer: 'radiation', level: 0.05, lat: -18, lon: -88, spreadLat: 400, spreadLon: 640, amp: 0.076, floor: 0.024, harm: [0.44, 0.26, 0.17, 0.1], phase: 2.8, elongLon: 1.0 },
  { id: 'rad-f', layer: 'radiation', level: 0.05, lat: 8, lon: 112, spreadLat: 385, spreadLon: 610, amp: 0.072, floor: 0.024, harm: [0.4, 0.3, 0.15, 0.1], phase: 3.2, elongLon: 1.0 },
  {
    id: 'rad-g',
    layer: 'radiation',
    level: 0.05,
    lat: 12,
    lon: 15,
    spreadLat: 295,
    spreadLon: 295,
    amp: 0.1,
    floor: 0.024,
    harm: [0.46, 0.38, 0.26, 0.16],
    phase: 1.4,
    elongLon: 1.0,
    lobeCount: 6,
    label: true,
  },
]

/** Preferred lat/lon on each region contour for its metric label (defaults to region center). */
const LABEL_ANCHOR: Partial<Record<string, { lat: number; lon: number }>> = {
  'dust-g': { lat: 18, lon: 10 },
  'micro-g': { lat: 7, lon: 12 },
  'solar-g': { lat: 15, lon: 6 },
  'rad-g': { lat: 11, lon: 14 },
}

/** Keep metric pills on the near-side disk (avoids 3D limb clipping). */
function labelOnNearDisk(lat: number, lon: number) {
  return Math.abs(wrapLon(lon)) < 18 && Math.abs(lat) < 24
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
  let m = 0.62
  m += h2 * Math.sin(2 * ang + def.phase)
  m += h3 * Math.sin(3 * ang + def.phase * 1.2)
  m += h5 * Math.sin(5 * ang + def.phase * 0.9)
  m += h7 * Math.sin(7 * ang + def.phase * 1.5)
  m -= 0.18 * Math.max(0, Math.sin(4 * ang + def.phase * 1.7)) ** 2.2
  m -= 0.12 * Math.max(0, Math.sin(5 * ang + def.phase * 0.55)) ** 1.9
  return Math.max(0.34, Math.min(2.05, m))
}

function regionScalar(def: RegionDef, lat: number, lon: number, cLat: number, cLon: number, simHour: number) {
  const pulse = 0.84 + 0.16 * Math.sin(simHour * 1.15 + def.lon * 0.025)
  const wobble = Math.sin(simHour * 2.05 + def.lat * 0.04) * 0.006
  const bump = (aLat: number, aLon: number, sLat: number, sLon: number) => {
    const dLat = lat - aLat
    const dLon = wrapLon(lon - aLon)
    return Math.exp(-(dLat * dLat) / sLat - (dLon * dLon) / sLon)
  }
  const sLat = def.spreadLat * 0.5
  const sLon = def.spreadLon * 0.5
  let v = 0.22 * bump(cLat, cLon, def.spreadLat * 0.65, def.spreadLon * 0.65)

  const lobes = def.lobeCount ?? 5
  for (let k = 0; k < lobes; k++) {
    const a = def.phase + (k / lobes) * Math.PI * 2
    const rLat = 4.5 + 3.8 * Math.sin(k * 1.37 + def.phase * 1.6)
    const rLon = 6.5 + 4.5 * Math.cos(k * 0.92 + def.phase * 1.15)
    const wobbleK = 2.8 * Math.sin(3 * a + def.phase * 2.4)
    const lLat = cLat + rLat * Math.cos(a) + wobbleK * 0.35
    const lLon = wrapLon(cLon + rLon * Math.sin(a) + wobbleK)
    const w = 0.34 + 0.09 * ((k % 3) + 1)
    v += w * bump(lLat, lLon, sLat, sLon)
  }

  if (def.armLat != null && def.armLon != null) {
    v += 0.55 * bump(cLat + def.armLat, wrapLon(cLon + def.armLon), sLat * 1.05, sLon * 1.05)
    v += 0.38 * bump(cLat - def.armLat * 0.6, wrapLon(cLon - def.armLon * 0.7), sLat * 0.88, sLon * 0.88)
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

/** Equirectangular rings must use continuous x; otherwise seam jumps draw chords across the map. */
function unwrapRingX(pts: Pt[], width: number): Pt[] {
  if (pts.length < 2) return pts
  const out: Pt[] = pts.map((p) => ({ ...p }))
  for (let i = 1; i < out.length; i++) {
    const prev = out[i - 1].x
    let x = out[i].x
    while (x - prev > width / 2) x -= width
    while (x - prev < -width / 2) x += width
    out[i].x = x
  }
  const last = out[out.length - 1]
  let x0 = out[0].x
  while (x0 - last.x > width / 2) x0 -= width
  while (x0 - last.x < -width / 2) x0 += width
  out[0].x = x0
  return out
}

function smoothRing(pts: Pt[], width: number, height: number): Pt[] {
  const n = pts.length
  const out: Pt[] = []
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const lat = p0.lat * 0.2 + p1.lat * 0.6 + p2.lat * 0.2
    const lon = wrapLon(p0.lon * 0.2 + p1.lon * 0.6 + p2.lon * 0.2)
    out.push({ lat, lon, x: lonToPx(lon, width), y: latToPy(lat, height) })
  }
  return out
}

function weatherRing(
  def: RegionDef,
  cLat: number,
  cLon: number,
  width: number,
  height: number,
  baseDeg: number,
  phaseBias: number,
): Pt[] {
  const steps = 72
  const cosLat = Math.cos((cLat * Math.PI) / 180)
  const pts: Pt[] = []
  const hubLat = cLat + 1.4 * Math.sin(def.phase * 1.2 + phaseBias)
  const hubLon = wrapLon(cLon + 2 * Math.cos(def.phase * 0.9 + phaseBias * 0.8))
  for (let i = 0; i < steps; i++) {
    const ang = (i / steps) * Math.PI * 2
    const mod = irregularMod(def, ang + phaseBias)
    const flutter =
      0.14 * Math.sin(3 * ang + def.phase * 1.7 + phaseBias) +
      0.09 * Math.cos(4 * ang + def.phase * 0.95)
    const rDeg = Math.max(2.2, Math.min(11.5, baseDeg * (0.42 + (0.56 * mod) / 2.05 + flutter)))
    const shear = baseDeg * 0.4 * Math.sin(2 * ang + def.phase * 1.35 + phaseBias)
    const latStretch = 0.68 + 0.42 * Math.sin(3 * ang + def.phase * 1.05)
    const lonStretch = 0.68 + 0.42 * Math.cos(2 * ang + def.phase * 0.8)
    const cosA = Math.cos(ang)
    const sinA = Math.sin(ang)
    const dLat = rDeg * cosA * latStretch + shear * sinA
    const dLon = (rDeg * sinA * lonStretch - shear * cosA) / Math.max(0.5, cosLat)
    const lat = Math.max(-84, Math.min(84, hubLat + dLat))
    const lon = wrapLon(hubLon + dLon)
    pts.push({ lat, lon, x: lonToPx(lon, width), y: latToPy(lat, height) })
  }
  return smoothRing(smoothRing(pts, width, height), width, height)
}

function regionContours(
  def: RegionDef,
  cLon: number,
  simHour: number,
  width: number,
  height: number,
): Pt[][] | null {
  const cLat = def.lat
  const centerV = regionScalar(def, cLat, cLon, cLat, cLon, simHour)
  if (!def.label && centerV < def.level * 0.72) return null

  const pulse = 0.92 + 0.08 * Math.sin(simHour * 0.85 + def.phase)
  const base = (8.2 + def.amp * 6.5) * pulse
  return [weatherRing(def, cLat, cLon, width, height, base, 0)]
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

  const ring = unwrapRingX(pts, width)
  const xs = ring.map((p) => p.x)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)

  const draw = (ox: number) => {
    ctx.beginPath()
    ctx.moveTo(ring[0].x + ox, ring[0].y)
    for (let i = 1; i < ring.length; i++) ctx.lineTo(ring[i].x + ox, ring[i].y)
    ctx.closePath()
    ctx.fillStyle = `rgba(${cr},${cg},${cb},${fillA})`
    ctx.fill()
    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${0.98 - tLine * 0.2})`
    ctx.lineWidth = lineW
    ctx.stroke()
  }

  const offsets = new Set<number>([0])
  if (minX < 0) offsets.add(width)
  if (maxX > width) offsets.add(-width)
  for (const ox of offsets) draw(ox)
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
    if (!labelOnNearDisk(latM, lonM)) continue
    const dLon = wrapLon(lonM - anchor.lon)
    const dLat = latM - anchor.lat
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    if (len < 12) continue
    const edgeAng = Math.abs(Math.atan2(b.y - a.y, b.x - a.x))
    const cost =
      Math.hypot(dLon, dLat) + Math.hypot(mx - ax, my - ay) * 0.002 + Math.min(edgeAng, Math.PI - edgeAng)
    candidates.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, mx, my, cost })
  }

  candidates.sort((p, q) => p.cost - q.cost)
  const minDist = 108
  const ok: typeof candidates = []
  for (const c of candidates) {
    if (used.every((u) => Math.hypot(u.x - c.mx, u.y - c.my) >= minDist)) ok.push(c)
  }
  return ok
}

function fallbackLabelEdge(pts: Pt[], anchor: { lat: number; lon: number }) {
  let best: Pt | null = null
  let bestD = Infinity
  for (const p of pts) {
    if (!labelOnNearDisk(p.lat, p.lon)) continue
    const d = Math.hypot(p.lat - anchor.lat, wrapLon(p.lon - anchor.lon))
    if (d < bestD) {
      bestD = d
      best = p
    }
  }
  if (!best) return null
  const n = pts.length
  let idx = 0
  for (let i = 0; i < n; i++) {
    if (pts[i] === best) {
      idx = i
      break
    }
  }
  const a = pts[idx]
  const b = pts[(idx + 1) % n]
  return {
    ax: a.x,
    ay: a.y,
    bx: b.x,
    by: b.y,
    mx: (a.x + b.x) / 2,
    my: (a.y + b.y) / 2,
    cost: bestD,
  }
}

function paintLabelOnContour(
  ctx: CanvasRenderingContext2D,
  edge: { ax: number; ay: number; bx: number; by: number; mx: number; my: number },
  text: string,
  ink: string,
  _width: number,
  _height: number,
) {
  const tx = edge.bx - edge.ax
  const ty = edge.by - edge.ay
  let angle = Math.atan2(ty, tx)
  if (angle > Math.PI / 2) angle -= Math.PI
  if (angle < -Math.PI / 2) angle += Math.PI

  ctx.save()
  ctx.translate(edge.mx, edge.my)
  ctx.rotate(angle)
  ctx.font = '700 18px ui-monospace, monospace'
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
  return true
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

  const painted: { def: RegionDef; rings: Pt[][] }[] = []

  for (const def of regions) {
    const cLon = regionLongitude(def, simHour)
    const rings = regionContours(def, cLon, simHour, canvas.width, canvas.height)
    if (!rings) continue
    for (const pts of rings) paintRegion(ctx, pts, def.layer, def.level, simHour, canvas.width)
    painted.push({ def, rings })
  }

  const labelUsed: { x: number; y: number }[] = []
  const labelQueue = painted
    .filter((p) => p.def.label)
    .sort((a, b) => DRAW_ORDER.indexOf(a.def.layer) - DRAW_ORDER.indexOf(b.def.layer))

  const placeLabel = (
    def: RegionDef,
    rings: Pt[][],
    force = false,
  ) => {
    const cLon = regionLongitude(def, simHour)
    const lonShift = wrapLon(cLon - def.lon)
    const base = LABEL_ANCHOR[def.id] ?? { lat: def.lat, lon: def.lon }
    const anchor = { lat: base.lat, lon: wrapLon(base.lon + lonShift) }
    const candidates: ReturnType<typeof labelEdgeForRegion> = []
    const primary = rings[0]
    if (primary) {
      const pool = labelEdgeForRegion(primary, anchor, canvas.width, canvas.height, force ? [] : labelUsed)
      candidates.push(...pool)
    }
    if (!candidates.length && primary) {
      const fb = fallbackLabelEdge(primary, anchor)
      if (fb) candidates.push(fb)
    }
    if (!candidates.length) return false
  const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[def.layer] ?? [255, 255, 255])
    const text = formatWeatherLabel(def.layer, def.level)
    const ink = `rgb(${cr},${cg},${cb})`
    const edge = candidates[0]
    const ok = paintLabelOnContour(ctx, edge, text, ink, canvas.width, canvas.height)
    if (ok) labelUsed.push({ x: edge.mx, y: edge.my })
    return ok
  }

  const labeledLayers = new Set<HazardLayerId>()
  for (const { def, rings } of labelQueue) {
    if (placeLabel(def, rings)) labeledLayers.add(def.layer)
  }
  for (const { def, rings } of labelQueue) {
    if (labeledLayers.has(def.layer)) continue
    if (placeLabel(def, rings, true)) labeledLayers.add(def.layer)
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