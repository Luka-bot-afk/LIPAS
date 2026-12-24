import type { HazardLayerId } from '../state/store'

const LAYER_UNITS: Partial<Record<HazardLayerId, string>> = {
  radiation: 'mSv/h',
  solar_storms: 'index',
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
  /** Value shown on the contour pill (defaults to `level`). */
  labelLevel?: number
}

/** Irregular hazard regions — several per layer on the near-side disk, overlapping across layers. */
const HAZARD_REGIONS: RegionDef[] = [
  { id: 'dust-a', layer: 'dust', level: 1.1, lat: 30, lon: -20, spreadLat: 380, spreadLon: 520, amp: 0.72, floor: 0.68, harm: [0.42, 0.3, 0.18, 0.12], phase: 0.4, elongLon: 1.0, armLat: 8, armLon: 22 },
  { id: 'dust-b', layer: 'dust', level: 1.1, lat: 26, lon: 18, spreadLat: 360, spreadLon: 540, amp: 0.65, floor: 0.68, harm: [0.38, 0.32, 0.2, 0.1], phase: 1.3, elongLon: 1.0, armLat: -12, armLon: -20 },
  { id: 'dust-c', layer: 'dust', level: 1.1, lat: 6, lon: -26, spreadLat: 400, spreadLon: 620, amp: 0.58, floor: 0.68, harm: [0.45, 0.28, 0.16, 0.11], phase: 2.2, elongLon: 1.0 },
  { id: 'dust-d', layer: 'dust', level: 1.5, lat: -4, lon: 24, spreadLat: 280, spreadLon: 400, amp: 0.55, floor: 0.68, harm: [0.36, 0.34, 0.14, 0.1], phase: 0.9, elongLon: 1.0 },
  { id: 'dust-e', layer: 'dust', level: 1.1, lat: -30, lon: -14, spreadLat: 420, spreadLon: 680, amp: 0.52, floor: 0.68, harm: [0.4, 0.26, 0.18, 0.12], phase: 3.1, elongLon: 1.0 },
  { id: 'dust-f', layer: 'dust', level: 1.1, lat: -28, lon: 20, spreadLat: 410, spreadLon: 650, amp: 0.5, floor: 0.68, harm: [0.44, 0.24, 0.15, 0.1], phase: 1.8, elongLon: 1.0 },
  {
    id: 'dust-g',
    layer: 'dust',
    level: 1.1,
    lat: 21,
    lon: -12,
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

  { id: 'micro-a', layer: 'micrometeorites', level: 1.6, lat: 32, lon: 8, spreadLat: 340, spreadLon: 500, amp: 1.38, floor: 1.0, harm: [0.4, 0.3, 0.18, 0.11], phase: 0.6, elongLon: 1.0, armLat: 14, armLon: 30 },
  { id: 'micro-b', layer: 'micrometeorites', level: 1.6, lat: 24, lon: -24, spreadLat: 360, spreadLon: 530, amp: 1.26, floor: 1.0, harm: [0.44, 0.28, 0.2, 0.1], phase: 1.7, elongLon: 1.0, armLat: 6, armLon: -18 },
  { id: 'micro-c', layer: 'micrometeorites', level: 1.6, lat: 0, lon: 20, spreadLat: 380, spreadLon: 580, amp: 1.15, floor: 1.0, harm: [0.38, 0.34, 0.16, 0.12], phase: 2.5, elongLon: 1.0 },
  { id: 'micro-d', layer: 'micrometeorites', level: 2.2, lat: -8, lon: -22, spreadLat: 240, spreadLon: 360, amp: 1.12, floor: 1.0, harm: [0.42, 0.26, 0.14, 0.1], phase: 1.1, elongLon: 1.0 },
  { id: 'micro-e', layer: 'micrometeorites', level: 1.6, lat: -32, lon: 6, spreadLat: 400, spreadLon: 640, amp: 1.08, floor: 1.0, harm: [0.4, 0.3, 0.15, 0.09], phase: 3.3, elongLon: 1.0 },
  { id: 'micro-f', layer: 'micrometeorites', level: 1.6, lat: -24, lon: 22, spreadLat: 390, spreadLon: 620, amp: 1.05, floor: 1.0, harm: [0.36, 0.32, 0.17, 0.11], phase: 2.9, elongLon: 1.0 },
  {
    id: 'micro-g',
    layer: 'micrometeorites',
    level: 1.6,
    lat: -19,
    lon: 12,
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

  { id: 'solar-a', layer: 'solar_storms', level: 0.05, lat: 34, lon: 12, spreadLat: 350, spreadLon: 510, amp: 0.11, floor: 0.022, harm: [0.44, 0.3, 0.2, 0.12], phase: 0.5, elongLon: 1.0, armLat: -10, armLon: 24 },
  { id: 'solar-b', layer: 'solar_storms', level: 0.05, lat: 22, lon: -16, spreadLat: 370, spreadLon: 540, amp: 0.1, floor: 0.022, harm: [0.4, 0.34, 0.18, 0.1], phase: 1.6, elongLon: 1.0, armLat: 12, armLon: -16 },
  { id: 'solar-c', layer: 'solar_storms', level: 0.05, lat: 10, lon: 26, spreadLat: 360, spreadLon: 560, amp: 0.095, floor: 0.022, harm: [0.46, 0.28, 0.16, 0.11], phase: 2.4, elongLon: 1.0 },
  { id: 'solar-d', layer: 'solar_storms', level: 0.08, lat: -12, lon: -18, spreadLat: 260, spreadLon: 380, amp: 0.092, floor: 0.022, harm: [0.38, 0.32, 0.14, 0.1], phase: 1.0, elongLon: 1.0 },
  { id: 'solar-e', layer: 'solar_storms', level: 0.05, lat: -34, lon: -10, spreadLat: 400, spreadLon: 660, amp: 0.088, floor: 0.022, harm: [0.42, 0.26, 0.15, 0.1], phase: 3.0, elongLon: 1.0 },
  { id: 'solar-f', layer: 'solar_storms', level: 0.05, lat: -20, lon: 18, spreadLat: 390, spreadLon: 630, amp: 0.085, floor: 0.022, harm: [0.4, 0.3, 0.16, 0.09], phase: 2.2, elongLon: 1.0 },
  {
    id: 'solar-g',
    layer: 'solar_storms',
    level: 0.05,
    lat: 21,
    lon: 12,
    spreadLat: 310,
    spreadLon: 310,
    amp: 0.098,
    floor: 0.022,
    harm: [0.5, 0.42, 0.3, 0.2],
    phase: 2.0,
    elongLon: 1.0,
    lobeCount: 6,
    label: true,
    labelLevel: 1.4,
  },

  { id: 'rad-a', layer: 'radiation', level: 0.05, lat: 26, lon: -8, spreadLat: 330, spreadLon: 480, amp: 0.105, floor: 0.024, harm: [0.42, 0.32, 0.18, 0.11], phase: 0.3, elongLon: 1.0, armLat: 16, armLon: -26 },
  { id: 'rad-b', layer: 'radiation', level: 0.05, lat: 18, lon: 24, spreadLat: 350, spreadLon: 520, amp: 0.098, floor: 0.024, harm: [0.46, 0.3, 0.16, 0.1], phase: 1.5, elongLon: 1.0, armLat: -14, armLon: 20 },
  { id: 'rad-c', layer: 'radiation', level: 0.05, lat: -2, lon: -30, spreadLat: 370, spreadLon: 550, amp: 0.092, floor: 0.024, harm: [0.4, 0.34, 0.2, 0.12], phase: 2.3, elongLon: 1.0 },
  { id: 'rad-d', layer: 'radiation', level: 0.08, lat: 8, lon: 14, spreadLat: 240, spreadLon: 350, amp: 0.09, floor: 0.024, harm: [0.38, 0.28, 0.14, 0.09], phase: 0.9, elongLon: 1.0 },
  { id: 'rad-e', layer: 'radiation', level: 0.05, lat: -26, lon: 20, spreadLat: 400, spreadLon: 640, amp: 0.086, floor: 0.024, harm: [0.44, 0.26, 0.17, 0.1], phase: 2.8, elongLon: 1.0 },
  { id: 'rad-f', layer: 'radiation', level: 0.05, lat: -32, lon: -22, spreadLat: 385, spreadLon: 610, amp: 0.082, floor: 0.024, harm: [0.4, 0.3, 0.15, 0.1], phase: 3.2, elongLon: 1.0 },
  {
    id: 'rad-g',
    layer: 'radiation',
    level: 0.05,
    lat: -19,
    lon: -12,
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

/** Fixed label slots on the near-side disk — four quadrants, well separated in lat/lon. */
const LAYER_LABEL_SLOTS: Partial<Record<HazardLayerId, { lat: number; lon: number }>> = {
  dust: { lat: 21, lon: -12 },
  solar_storms: { lat: 21, lon: 12 },
  radiation: { lat: -19, lon: -12 },
  micrometeorites: { lat: -19, lon: 12 },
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
  if (layer === 'radiation') return `${level.toFixed(2)} mSv`
  if (layer === 'solar_storms') return `${level.toFixed(1)} index`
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
    const rDeg = Math.max(3.4, Math.min(17.5, baseDeg * (0.42 + (0.56 * mod) / 2.05 + flutter)))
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
  if (!def.label && centerV < def.level * 0.58) return null

  const pulse = 0.92 + 0.08 * Math.sin(simHour * 0.85 + def.phase)
  const base = (11.5 + def.amp * 8.4) * pulse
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
  const pulse = 0.88 + 0.12 * Math.sin(simHour * 1.25 + level)
  const fillA = (0.56 + (level > 1 ? 0.08 : 0.1)) * pulse
  const tLine = Math.min(1, simHour / 24)
  const lineW = 1.15 + 2.65 * (1 - tLine)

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
    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${1 - tLine * 0.12})`
    ctx.lineWidth = lineW
    ctx.stroke()
  }

  const offsets = new Set<number>([0])
  if (minX < 0) offsets.add(width)
  if (maxX > width) offsets.add(-width)
  for (const ox of offsets) draw(ox)
}

function contourPointNearSlot(ring: Pt[], slot: { lat: number; lon: number }): Pt | null {
  let best: Pt | null = null
  let bestD = Infinity
  for (const p of ring) {
    if (!labelOnNearDisk(p.lat, p.lon)) continue
    const d = Math.hypot(p.lat - slot.lat, wrapLon(p.lon - slot.lon) * 0.92)
    if (d < bestD) {
      bestD = d
      best = p
    }
  }
  return best
}

type LabelBox = { left: number; top: number; right: number; bottom: number }

function measureLabelBox(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  width: number,
  height: number,
): { x: number; y: number; box: LabelBox; boxW: number; boxH: number } {
  ctx.font = '700 18px ui-monospace, monospace'
  const tw = ctx.measureText(text).width
  const boxW = tw + 14
  const boxH = 24
  let x = cx - boxW / 2
  let y = cy - boxH / 2
  const minX = lonToPx(-17, width) + 4
  const maxX = lonToPx(17, width) - boxW - 4
  const minY = latToPy(23, height) + 4
  const maxY = latToPy(-21, height) - boxH - 4
  x = Math.max(minX, Math.min(maxX, x))
  y = Math.max(minY, Math.min(maxY, y))
  return {
    x,
    y,
    boxW,
    boxH,
    box: { left: x, top: y, right: x + boxW, bottom: y + boxH },
  }
}

function labelBoxesOverlap(a: LabelBox, b: LabelBox, gap: number) {
  return !(
    a.right + gap < b.left ||
    b.right + gap < a.left ||
    a.bottom + gap < b.top ||
    b.bottom + gap < a.top
  )
}

function resolveLabelCenter(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  text: string,
  width: number,
  height: number,
  placed: LabelBox[],
): { cx: number; cy: number; layout: ReturnType<typeof measureLabelBox> } {
  const offsets: [number, number][] = [
    [0, 0],
    [0, -36],
    [0, 36],
    [-52, 0],
    [52, 0],
    [-52, -36],
    [52, -36],
    [-52, 36],
    [52, 36],
    [0, -72],
    [0, 72],
    [-88, 0],
    [88, 0],
  ]
  for (const [dx, dy] of offsets) {
    const layout = measureLabelBox(ctx, anchorX + dx, anchorY + dy, text, width, height)
    const collides = placed.some((b) => labelBoxesOverlap(layout.box, b, 10))
    if (!collides) {
      return { cx: layout.x + layout.boxW / 2, cy: layout.y + layout.boxH / 2, layout }
    }
  }
  const fallback = measureLabelBox(ctx, anchorX, anchorY, text, width, height)
  return { cx: fallback.x + fallback.boxW / 2, cy: fallback.y + fallback.boxH / 2, layout: fallback }
}

function paintLabelHorizontal(
  ctx: CanvasRenderingContext2D,
  layout: ReturnType<typeof measureLabelBox>,
  text: string,
  ink: string,
) {
  const { x, y, boxW, boxH } = layout
  ctx.fillStyle = 'rgba(4, 6, 10, 0.94)'
  ctx.strokeStyle = ink
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(x, y, boxW, boxH, 4)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ink
  ctx.fillText(text, x + 7, y + 17)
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

  const LABEL_ORDER: HazardLayerId[] = ['dust', 'solar_storms', 'radiation', 'micrometeorites']
  const placedLabels: LabelBox[] = []
  for (const layer of LABEL_ORDER) {
    if (!layers[layer]) continue
    const baseSlot = LAYER_LABEL_SLOTS[layer]
    if (!baseSlot) continue
    const entry =
      painted.find((p) => p.def.layer === layer && p.def.label) ?? painted.find((p) => p.def.layer === layer)
    if (!entry?.rings[0]) continue
    const slot = baseSlot
    const targetX = lonToPx(slot.lon, canvas.width)
    const targetY = latToPy(slot.lat, canvas.height)
    const snap = contourPointNearSlot(entry.rings[0], slot)
    const anchorX = snap ? targetX * 0.82 + snap.x * 0.18 : targetX
    const anchorY = snap ? targetY * 0.82 + snap.y * 0.18 : targetY
    const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[layer] ?? [255, 255, 255])
    const text = formatWeatherLabel(layer, entry.def.labelLevel ?? entry.def.level)
    const ink = `rgb(${cr},${cg},${cb})`
    const resolved = resolveLabelCenter(ctx, anchorX, anchorY, text, canvas.width, canvas.height, placedLabels)
    paintLabelHorizontal(ctx, resolved.layout, text, ink)
    placedLabels.push(resolved.layout.box)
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