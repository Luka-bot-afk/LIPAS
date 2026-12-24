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

const DISPLAY_LEVEL: Partial<Record<HazardLayerId, number>> = {
  radiation: 0.05,
  solar_storms: 0.05,
  micrometeorites: 1.6,
  dust: 1.1,
}

const FIELD_THRESH: Partial<Record<HazardLayerId, number>> = {
  radiation: 0.34,
  solar_storms: 0.36,
  micrometeorites: 0.38,
  dust: 0.4,
}

type Seed = {
  layer: HazardLayerId
  lat: number
  lon: number
  amp: number
  rLat: number
  rLon: number
  drift: number
}

/** Tight knots: several per layer; overlapping centers → merged weird iso-blobs. */
const FIELD_SEEDS: Seed[] = [
  { layer: 'dust', lat: 18, lon: -48, amp: 0.55, rLat: 95, rLon: 140, drift: 11 },
  { layer: 'dust', lat: 8, lon: -22, amp: 0.48, rLat: 75, rLon: 110, drift: 9 },
  { layer: 'dust', lat: -4, lon: 6, amp: 0.52, rLat: 88, rLon: 130, drift: 10 },
  { layer: 'dust', lat: -22, lon: 34, amp: 0.44, rLat: 82, rLon: 155, drift: 8 },
  { layer: 'dust', lat: 12, lon: 118, amp: 0.4, rLat: 90, rLon: 120, drift: 12 },
  { layer: 'dust', lat: -30, lon: -118, amp: 0.38, rLat: 85, rLon: 135, drift: 7 },
  { layer: 'micrometeorites', lat: 10, lon: -12, amp: 0.58, rLat: 72, rLon: 125, drift: 10 },
  { layer: 'micrometeorites', lat: -6, lon: 18, amp: 0.52, rLat: 80, rLon: 145, drift: 9 },
  { layer: 'micrometeorites', lat: 20, lon: 42, amp: 0.46, rLat: 70, rLon: 160, drift: 11 },
  { layer: 'micrometeorites', lat: -18, lon: -38, amp: 0.5, rLat: 78, rLon: 130, drift: 8 },
  { layer: 'micrometeorites', lat: 4, lon: -132, amp: 0.42, rLat: 86, rLon: 118, drift: 13 },
  { layer: 'solar_storms', lat: 6, lon: -8, amp: 0.5, rLat: 80, rLon: 135, drift: 10 },
  { layer: 'solar_storms', lat: -12, lon: 22, amp: 0.48, rLat: 88, rLon: 150, drift: 9 },
  { layer: 'solar_storms', lat: 16, lon: -42, amp: 0.44, rLat: 76, rLon: 142, drift: 11 },
  { layer: 'solar_storms', lat: -28, lon: 98, amp: 0.4, rLat: 92, rLon: 128, drift: 12 },
  { layer: 'solar_storms', lat: 2, lon: 128, amp: 0.38, rLat: 84, rLon: 125, drift: 8 },
  { layer: 'radiation', lat: 2, lon: 0, amp: 0.54, rLat: 74, rLon: 128, drift: 10 },
  { layer: 'radiation', lat: -8, lon: -18, amp: 0.5, rLat: 82, rLon: 140, drift: 9 },
  { layer: 'radiation', lat: 14, lon: 28, amp: 0.46, rLat: 78, rLon: 152, drift: 11 },
  { layer: 'radiation', lat: -20, lon: -58, amp: 0.42, rLat: 86, rLon: 138, drift: 7 },
  { layer: 'radiation', lat: 6, lon: -108, amp: 0.4, rLat: 80, rLon: 122, drift: 12 },
]

const DRAW_ORDER: HazardLayerId[] = ['dust', 'micrometeorites', 'solar_storms', 'radiation']

const GRID_COLS = 288
const GRID_ROWS = 144
const LAT_MIN = -72
const LAT_MAX = 72

function wrapLon(lon: number) {
  let x = lon
  while (x > 180) x -= 360
  while (x < -180) x += 360
  return x
}

function hash2(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return s - Math.floor(s)
}

function smoothNoise(lat: number, lon: number) {
  const x = lat * 0.19
  const y = lon * 0.17
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const a = hash2(ix, iy)
  const b = hash2(ix + 1, iy)
  const c = hash2(ix, iy + 1)
  const d = hash2(ix + 1, iy + 1)
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  return a * (1 - ux) * (1 - uy) + b * ux * (1 - uy) + c * (1 - ux) * uy + d * ux * uy
}

function fbm(lat: number, lon: number, simHour: number) {
  let v = 0
  let amp = 0.55
  let f = 1
  for (let i = 0; i < 4; i++) {
    v += amp * smoothNoise(lat * f + simHour * 0.35, lon * f + simHour * 0.28)
    amp *= 0.52
    f *= 2.05
  }
  return v
}

function seedLon(seed: Seed, simHour: number) {
  const wobble = Math.sin(simHour * 0.6 + seed.lat * 0.09) * seed.drift
  const crawl = Math.sin(simHour * 0.18 + seed.lon * 0.05) * (seed.drift * 0.85)
  return wrapLon(seed.lon + wobble + crawl)
}

function layerField(layer: HazardLayerId, lat: number, lon: number, simHour: number) {
  const pulse = 0.86 + 0.14 * Math.sin(simHour * 1.1 + layer.charCodeAt(0) * 0.01)
  const warpLat = lat + 14 * Math.sin(lon * 0.11 + simHour * 0.45) + 9 * Math.sin(lat * 0.08)
  const warpLon = lon + 18 * Math.sin(lat * 0.1 + simHour * 0.38)

  let sum = 0
  for (const seed of FIELD_SEEDS) {
    if (seed.layer !== layer) continue
    const cLon = seedLon(seed, simHour)
    const dLat = warpLat - seed.lat
    const dLon = wrapLon(warpLon - cLon)
    const b = Math.exp(-(dLat * dLat) / seed.rLat - (dLon * dLon) / seed.rLon)
    sum += seed.amp * b
  }
  const ridge = 1 - Math.abs(fbm(lat, lon, simHour) * 2 - 1)
  sum += 0.12 * ridge + 0.08 * fbm(lat + 40, lon - 20, simHour + 2)
  return sum * pulse
}

export function hazardScalar(layer: HazardLayerId, lat: number, lon: number, simHour: number): number {
  const raw = layerField(layer, lat, lon, simHour)
  const thr = FIELD_THRESH[layer] ?? 0.35
  const display = DISPLAY_LEVEL[layer] ?? raw
  if (raw < thr * 0.5) return 0
  return display * (raw / thr)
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

function gridToLon(col: number) {
  return (col / GRID_COLS) * 360 - 180
}

function gridToLat(row: number) {
  return LAT_MAX - (row / GRID_ROWS) * (LAT_MAX - LAT_MIN)
}

type Pt = { x: number; y: number; lon: number; lat: number }

function marchingSquaresLoops(layer: HazardLayerId, threshold: number, simHour: number, width: number, height: number) {
  const values: Float32Array = new Float32Array((GRID_COLS + 1) * (GRID_ROWS + 1))
  const idx = (c: number, r: number) => r * (GRID_COLS + 1) + c

  for (let r = 0; r <= GRID_ROWS; r++) {
    for (let c = 0; c <= GRID_COLS; c++) {
      const lat = gridToLat(r)
      const lon = gridToLon(c)
      values[idx(c, r)] = layerField(layer, lat, lon, simHour)
    }
  }

  const segKey = (x1: number, y1: number, x2: number, y2: number) => {
    const a = `${x1.toFixed(3)},${y1.toFixed(3)}`
    const b = `${x2.toFixed(3)},${y2.toFixed(3)}`
    return a < b ? `${a}|${b}` : `${b}|${a}`
  }

  const segments: [Pt, Pt][] = []

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const v0 = values[idx(c, r)] >= threshold ? 1 : 0
      const v1 = values[idx(c + 1, r)] >= threshold ? 1 : 0
      const v2 = values[idx(c + 1, r + 1)] >= threshold ? 1 : 0
      const v3 = values[idx(c, r + 1)] >= threshold ? 1 : 0
      const caseId = v0 | (v1 << 1) | (v2 << 2) | (v3 << 3)
      if (caseId === 0 || caseId === 15) continue

      const lonL = gridToLon(c)
      const lonR = gridToLon(c + 1)
      const latT = gridToLat(r)
      const latB = gridToLat(r + 1)

      const interpH = (vA: number, vB: number, lonA: number, lonB: number) => {
        const t = (threshold - vA) / (vB - vA + 1e-8)
        const lon = lonA + t * (lonB - lonA)
        return lon
      }
      const interpV = (vA: number, vB: number, latA: number, latB: number) => {
        const t = (threshold - vA) / (vB - vA + 1e-8)
        return latA + t * (latB - latA)
      }

      const tl = values[idx(c, r)]
      const tr = values[idx(c + 1, r)]
      const br = values[idx(c + 1, r + 1)]
      const bl = values[idx(c, r + 1)]

      const addSeg = (lonA: number, latA: number, lonB: number, latB: number) => {
        const a: Pt = { lon: lonA, lat: latA, x: lonToPx(lonA, width), y: latToPy(latA, height) }
        const b: Pt = { lon: lonB, lat: latB, x: lonToPx(lonB, width), y: latToPy(latB, height) }
        segments.push([a, b])
      }

      const top: Pt = { lon: interpH(tl, tr, lonL, lonR), lat: latT, x: 0, y: 0 }
      top.x = lonToPx(top.lon, width)
      top.y = latToPy(top.lat, height)
      const right: Pt = { lon: lonR, lat: interpV(tr, br, latT, latB), x: 0, y: 0 }
      right.x = lonToPx(right.lon, width)
      right.y = latToPy(right.lat, height)
      const bottom: Pt = { lon: interpH(bl, br, lonL, lonR), lat: latB, x: 0, y: 0 }
      bottom.x = lonToPx(bottom.lon, width)
      bottom.y = latToPy(bottom.lat, height)
      const left: Pt = { lon: lonL, lat: interpV(tl, bl, latT, latB), x: 0, y: 0 }
      left.x = lonToPx(left.lon, width)
      left.y = latToPy(left.lat, height)

      switch (caseId) {
        case 1:
        case 14:
          addSeg(left.lon, left.lat, top.lon, top.lat)
          break
        case 2:
        case 13:
          addSeg(top.lon, top.lat, right.lon, right.lat)
          break
        case 3:
        case 12:
          addSeg(left.lon, left.lat, right.lon, right.lat)
          break
        case 4:
        case 11:
          addSeg(right.lon, right.lat, bottom.lon, bottom.lat)
          break
        case 5:
          addSeg(left.lon, left.lat, top.lon, top.lat)
          addSeg(right.lon, right.lat, bottom.lon, bottom.lat)
          break
        case 6:
        case 9:
          addSeg(top.lon, top.lat, bottom.lon, bottom.lat)
          break
        case 7:
        case 8:
          addSeg(left.lon, left.lat, bottom.lon, bottom.lat)
          break
        case 10:
          addSeg(left.lon, left.lat, bottom.lon, bottom.lat)
          addSeg(top.lon, top.lat, right.lon, right.lat)
          break
        default:
          break
      }
      void segKey
    }
  }

  const adj = new Map<string, Pt[]>()
  const ptKey = (p: Pt) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`
  for (const [a, b] of segments) {
    const ka = ptKey(a)
    const kb = ptKey(b)
    if (!adj.has(ka)) adj.set(ka, [])
    if (!adj.has(kb)) adj.set(kb, [])
    adj.get(ka)!.push(b)
    adj.get(kb)!.push(a)
  }

  const usedSeg = new Set<string>()
  const loops: Pt[][] = []

  for (const [a, b] of segments) {
    const sk = segKey(a.x, a.y, b.x, b.y)
    if (usedSeg.has(sk)) continue
    const loop: Pt[] = [a, b]
    usedSeg.add(sk)
    let tail = b
    let head = a
    for (let guard = 0; guard < 8000; guard++) {
      const neighbors = adj.get(ptKey(tail)) ?? []
      let next: Pt | null = null
      for (const n of neighbors) {
        const k = segKey(tail.x, tail.y, n.x, n.y)
        if (usedSeg.has(k)) continue
        next = n
        usedSeg.add(k)
        break
      }
      if (!next) break
      if (ptKey(next) === ptKey(head)) {
        loops.push(loop)
        break
      }
      loop.push(next)
      tail = next
    }
  }

  return { loops: loops.filter((l) => l.length >= 6), segments }
}

function timeTint(simHour: number, rgb: [number, number, number]) {
  const t = 0.5 + 0.5 * Math.sin(simHour * 1.2 + 0.3)
  return [
    Math.round(rgb[0] * (0.9 + t * 0.1)),
    Math.round(rgb[1] * (0.88 + t * 0.12)),
    Math.round(rgb[2] * (0.86 + t * 0.14)),
  ] as [number, number, number]
}

function paintLoop(
  ctx: CanvasRenderingContext2D,
  loop: Pt[],
  layer: HazardLayerId,
  simHour: number,
  width: number,
) {
  const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[layer] ?? [255, 80, 60])
  const pulse = 0.78 + 0.22 * Math.sin(simHour * 1.25)
  const level = DISPLAY_LEVEL[layer] ?? 1
  const fillA = (0.36 + (level > 1 ? 0.06 : 0.1)) * pulse
  const tLine = Math.min(1, simHour / 24)
  const lineW = 0.75 + 2.45 * (1 - tLine)

  const draw = (ox: number) => {
    ctx.beginPath()
    ctx.moveTo(loop[0].x + ox, loop[0].y)
    for (let i = 1; i < loop.length; i++) ctx.lineTo(loop[i].x + ox, loop[i].y)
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

function visibleLon(lat: number, lon: number) {
  return Math.abs(wrapLon(lon)) < 58 && Math.abs(lat) < 62
}

function paintLabelOnContour(
  ctx: CanvasRenderingContext2D,
  edge: { ax: number; ay: number; bx: number; by: number },
  text: string,
  ink: string,
  stroke: string,
) {
  const mx = (edge.ax + edge.bx) / 2
  const my = (edge.ay + edge.by) / 2

  ctx.strokeStyle = stroke
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(edge.ax, edge.ay)
  ctx.lineTo(edge.bx, edge.by)
  ctx.stroke()

  ctx.font = '700 18px IBM Plex Mono, ui-monospace, monospace'
  const tw = ctx.measureText(text).width
  const boxW = tw + 14
  const boxH = 24
  const x = mx - boxW / 2
  const top = my - boxH / 2

  ctx.fillStyle = 'rgba(4, 6, 10, 0.92)'
  ctx.strokeStyle = ink
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(x, top, boxW, boxH, 5)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ink
  ctx.fillText(text, x + 7, top + 17)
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

  const labelUsed: { x: number; y: number }[] = []

  for (const layer of DRAW_ORDER) {
    if (!layers[layer]) continue
    const thr = FIELD_THRESH[layer] ?? 0.35
    const { loops, segments } = marchingSquaresLoops(layer, thr, simHour, canvas.width, canvas.height)
    for (const loop of loops) {
      paintLoop(ctx, loop, layer, simHour, canvas.width)
    }
    const level = DISPLAY_LEVEL[layer] ?? 1
    const text = formatWeatherLabel(layer, level)
    const [cr, cg, cb] = timeTint(simHour, LAYER_COLORS[layer] ?? [255, 255, 255])
    const ink = `rgb(${cr},${cg},${cb})`
    const stroke = `rgba(${cr},${cg},${cb},0.95)`

    const segRank = segments
      .map(([a, b]) => {
        const latM = (a.lat + b.lat) / 2
        const lonM = wrapLon((a.lon + b.lon) / 2)
        const mx = (a.x + b.x) / 2
        const my = (a.y + b.y) / 2
        const len = Math.hypot(b.x - a.x, b.y - a.y)
        return { ax: a.x, ay: a.y, bx: b.x, by: b.y, latM, lonM, mx, my, len }
      })
      .filter((s) => visibleLon(s.latM, s.lonM) && Math.abs(s.lonM) < 42 && s.len >= 6)
      .sort((p, q) => Math.abs(p.lonM) - Math.abs(q.lonM) + q.len * 0.001 - p.len * 0.001)

    let placed = 0
    for (const s of segRank) {
      if (placed >= 4) break
      if (labelUsed.some((u) => Math.hypot(u.x - s.mx, u.y - s.my) < 48)) continue
      labelUsed.push({ x: s.mx, y: s.my })
      paintLabelOnContour(ctx, { ax: s.ax, ay: s.ay, bx: s.bx, by: s.by }, text, ink, stroke)
      placed++
    }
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