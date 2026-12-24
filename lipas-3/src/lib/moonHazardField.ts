import type { HazardLayerId } from '../state/store'

const LAYER_UNITS: Partial<Record<HazardLayerId, string>> = {
  radiation: 'mSv/h',
  solar_storms: 'mSv/h',
  micrometeorites: 'hits/m²/d',
  dust: 'index',
  temperature: 'K swing',
  moonquakes: 'index',
}

const CONTOUR_LEVELS: Record<string, number[]> = {
  radiation: [0.05, 0.08],
  solar_storms: [0.06],
  micrometeorites: [2.0],
  dust: [1.4],
  temperature: [220],
  moonquakes: [1.1],
}

const LAYER_COLORS: Record<string, [number, number, number]> = {
  radiation: [255, 55, 40],
  solar_storms: [255, 95, 20],
  micrometeorites: [255, 185, 30],
  dust: [196, 150, 75],
  temperature: [70, 175, 255],
  moonquakes: [170, 95, 255],
}

const CONTOUR_LAYERS: HazardLayerId[] = [
  'radiation',
  'solar_storms',
  'micrometeorites',
  'dust',
  'temperature',
  'moonquakes',
]

type Splat = {
  lat: number
  lon: number
  radiusDeg: number
  narrowDeg?: number
  angleDeg?: number
  layer: HazardLayerId
  strength: number
}

const SURFACE_SPLATS: Splat[] = [
  { lat: 14, lon: -8, radiusDeg: 22, layer: 'radiation', strength: 1 },
  { lat: 2, lon: 18, radiusDeg: 18, layer: 'radiation', strength: 0.95 },
  { lat: -16, lon: 6, radiusDeg: 15, layer: 'radiation', strength: 0.88 },
  { lat: 28, lon: -32, radiusDeg: 16, layer: 'dust', strength: 0.92 },
  { lat: -8, lon: 34, radiusDeg: 14, layer: 'dust', strength: 0.9 },
  { lat: 10, lon: -42, radiusDeg: 13, layer: 'micrometeorites', strength: 0.9 },
  { lat: -22, lon: -22, radiusDeg: 12, layer: 'micrometeorites', strength: 0.85 },
  { lat: 20, lon: 28, radiusDeg: 15, layer: 'solar_storms', strength: 0.88 },
  { lat: 44, lon: -120, radiusDeg: 14, layer: 'solar_storms', strength: 0.82 },
  { lat: -35, lon: 142, radiusDeg: 13, layer: 'dust', strength: 0.86 },
  { lat: 8, lon: 4, radiusDeg: 4.5, narrowDeg: 24, angleDeg: 72, layer: 'radiation', strength: 1 },
  { lat: -4, lon: 22, radiusDeg: 3.5, narrowDeg: 21, angleDeg: 8, layer: 'dust', strength: 0.98 },
  { lat: 18, lon: -28, radiusDeg: 3.2, narrowDeg: 20, angleDeg: 105, layer: 'micrometeorites', strength: 0.95 },
]

function wrapLon(lon: number) {
  let x = lon
  while (x > 180) x -= 360
  while (x < -180) x += 360
  return x
}

function noise2(lat: number, lon: number, seed: number) {
  const x = Math.sin((lat + seed) * 0.11) * 43758.5453
  const y = Math.cos((wrapLon(lon) - seed * 7) * 0.09) * 24634.6345
  return x - Math.floor(x) + (y - Math.floor(y)) * 0.5
}

/** simHour = minutes ahead / 60 (0…24). */
export function hazardScalar(layer: HazardLayerId, lat: number, lon: number, simHour: number): number {
  const t = simHour / 24
  const stormPulse = 0.55 + 0.45 * Math.sin(simHour * 0.45 + 0.4)
  const lo = wrapLon(lon - simHour * 6)
  switch (layer) {
    case 'radiation': {
      const trench = Math.exp(-((lo - 60) ** 2) / 420)
      const shard = Math.exp(-((lat + 18) ** 2 + (lo + 132) ** 2) / 95)
      return 0.03 + trench * 0.09 * stormPulse + shard * 0.07 + noise2(lat, lo, 1) * 0.015
    }
    case 'solar_storms':
      return (
        0.02 +
        stormPulse * 0.12 * Math.max(0, Math.sin((lo + simHour * 12) * 0.04)) +
        noise2(lat, lo, 2) * 0.02
      )
    case 'micrometeorites': {
      const passage = Math.exp(-((lat - 8) ** 2 + (lo - 24) ** 2) / 45)
      const tail = Math.exp(-((lat + 30) ** 2 + (lo - 160) ** 2) / 60)
      return 1.0 + passage * 2.2 + tail * 1.4 + noise2(lat, lo, 3) * 0.2
    }
    case 'dust':
      return (
        0.65 +
        Math.exp(-((lat - 44) ** 2 + (lo + 19) ** 2) / 55) * 1.5 +
        Math.exp(-((lat + 45) ** 2 + (lo - 178) ** 2) / 80) * 1.1 +
        t * 0.35
      )
    case 'temperature': {
      const day = Math.cos(((lo + simHour * 7.2) / 360) * Math.PI * 2)
      return 190 + Math.max(0, day) * 90
    }
    case 'moonquakes':
      return 0.5 + Math.exp(-((lat - 26) ** 2 + (lo - 3.6) ** 2) / 70) * 1.3
    default:
      return 0
  }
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
  if (unit === 'index' || unit === 'K swing') return `${Math.round(level)}`
  return unit ? `${level} ${unit}` : String(level)
}

function lonToPx(lon: number, width: number) {
  return ((wrapLon(lon) + 180) / 360) * width
}

function latToPy(lat: number, height: number) {
  return ((90 - lat) / 180) * height
}

function splatOnCanvas(
  ctx: CanvasRenderingContext2D,
  splat: Splat,
  simHour: number,
  width: number,
  height: number,
  pulse: number,
) {
  const [r, g, b] = LAYER_COLORS[splat.layer] ?? [255, 80, 60]
  const lonShift = simHour * 6
  const px = lonToPx(splat.lon + lonShift, width)
  const py = latToPy(splat.lat, height)
  const rx = (splat.radiusDeg / 180) * height * (splat.narrowDeg ? 0.42 : 1)
  const ryPx = ((splat.narrowDeg ?? splat.radiusDeg) / 180) * height
  const breath = 0.94 + 0.06 * Math.sin(pulse + splat.lon)
  const alpha = Math.min(0.99, 0.55 + splat.strength * 0.28)

  const paint = (ox: number) => {
    ctx.save()
    ctx.translate(px + ox, py)
    if (splat.angleDeg != null) ctx.rotate((splat.angleDeg * Math.PI) / 180)
    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ryPx) * breath)
    grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`)
    grad.addColorStop(0.55, `rgba(${r},${g},${b},${alpha * 0.45})`)
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.ellipse(0, 0, rx * breath, ryPx * breath, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  paint(0)
  paint(-width)
  paint(width)
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function lerpPt(
  x0: number,
  y0: number,
  v0: number,
  x1: number,
  y1: number,
  v1: number,
  level: number,
) {
  const t = (level - v0) / (v1 - v0 || 1e-6)
  return { x: lerp(x0, x1, t), y: lerp(y0, y1, t) }
}

/** Marching squares on an equirectangular scalar grid. */
function drawContoursForLayer(
  ctx: CanvasRenderingContext2D,
  layer: HazardLayerId,
  level: number,
  simHour: number,
  width: number,
  height: number,
  cols: number,
  rows: number,
  labelSlots: { x: number; y: number }[],
) {
  const [cr, cg, cb] = LAYER_COLORS[layer] ?? [255, 80, 60]
  const values = new Float32Array(cols * rows)
  for (let j = 0; j < rows; j++) {
    const lat = 90 - (j / (rows - 1)) * 180
    for (let i = 0; i < cols; i++) {
      const lon = -180 + (i / cols) * 360
      values[j * cols + i] = hazardScalar(layer, lat, lon, simHour)
    }
  }
  const smooth = new Float32Array(values.length)
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      let s = 0
      let n = 0
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const jj = Math.min(rows - 1, Math.max(0, j + dj))
          const ii = (i + di + cols) % cols
          s += values[jj * cols + ii]
          n++
        }
      }
      smooth[j * cols + i] = s / n
    }
  }

  ctx.beginPath()
  let labelCandidate: { x: number; y: number; score: number } | null = null

  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const x0 = (i / (cols - 1)) * width
      const x1 = ((i + 1) / (cols - 1)) * width
      const y0 = (j / (rows - 1)) * height
      const y1 = ((j + 1) / (rows - 1)) * height
      const v00 = smooth[j * cols + i]
      const v10 = smooth[j * cols + i + 1]
      const v11 = smooth[(j + 1) * cols + i + 1]
      const v01 = smooth[(j + 1) * cols + i]
      let idx = 0
      if (v00 >= level) idx |= 1
      if (v10 >= level) idx |= 2
      if (v11 >= level) idx |= 4
      if (v01 >= level) idx |= 8
      if (idx === 0 || idx === 15) continue

      const seg: { x: number; y: number }[] = []
      const push = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        seg.push(a, b)
      }
      const top = lerpPt(x0, y0, v00, x1, y0, v10, level)
      const right = lerpPt(x1, y0, v10, x1, y1, v11, level)
      const bottom = lerpPt(x1, y1, v11, x0, y1, v01, level)
      const left = lerpPt(x0, y1, v01, x0, y0, v00, level)

      switch (idx) {
        case 1:
        case 14:
          push(left, top)
          break
        case 2:
        case 13:
          push(top, right)
          break
        case 3:
        case 12:
          push(left, right)
          break
        case 4:
        case 11:
          push(right, bottom)
          break
        case 6:
        case 9:
          push(top, bottom)
          break
        case 7:
        case 8:
          push(left, bottom)
          break
        case 5:
          push(top, right)
          push(left, bottom)
          break
        case 10:
          push(left, top)
          push(right, bottom)
          break
        default:
          break
      }

      for (let s = 0; s < seg.length; s += 2) {
        const a = seg[s]
        const b = seg[s + 1]
        if (!a || !b) continue
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        const mx = (a.x + b.x) / 2
        const my = (a.y + b.y) / 2
        const score = Math.hypot(mx - width / 2, my - height / 2)
        if (!labelCandidate || score > labelCandidate.score) {
          labelCandidate = { x: mx, y: my, score }
        }
      }
    }
  }

  ctx.strokeStyle = `rgba(${cr},${cg},${cb},0.92)`
  ctx.lineWidth = 1.6
  ctx.lineJoin = 'round'
  ctx.stroke()

  if (labelCandidate) {
    let ok = true
    for (const slot of labelSlots) {
      if (Math.hypot(slot.x - labelCandidate.x, slot.y - labelCandidate.y) < 56) {
        ok = false
        break
      }
    }
    if (ok) {
      labelSlots.push({ x: labelCandidate.x, y: labelCandidate.y })
      paintContourLabel(
        ctx,
        formatWeatherLabel(layer, level),
        labelCandidate.x + 6,
        labelCandidate.y - 4,
        `rgb(${cr},${cg},${cb})`,
      )
    }
  }
}

function paintContourLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  ink = '#fff8f2',
) {
  ctx.font = '600 14px IBM Plex Mono, ui-monospace, monospace'
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)'
  ctx.lineWidth = 3.5
  ctx.strokeText(text, x, y)
  ctx.fillStyle = ink
  ctx.fillText(text, x, y)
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

  const pulse = simHour
  for (const splat of SURFACE_SPLATS) {
    if (!layers[splat.layer]) continue
    splatOnCanvas(ctx, splat, simHour, canvas.width, canvas.height, pulse)
  }

  const labelSlots: { x: number; y: number }[] = []
  const cols = 120
  const rows = 60
  for (const layer of CONTOUR_LAYERS) {
    if (!layers[layer]) continue
    for (const level of CONTOUR_LEVELS[layer] ?? []) {
      drawContoursForLayer(
        ctx,
        layer,
        level,
        simHour,
        canvas.width,
        canvas.height,
        cols,
        rows,
        labelSlots,
      )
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