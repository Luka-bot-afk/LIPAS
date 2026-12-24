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

type Splat = {
  lat: number
  lon: number
  radiusDeg: number
  narrowDeg?: number
  angleDeg?: number
  layer: HazardLayerId
  strength: number
}

/** Centered on the default camera-facing hemisphere (roughly lon −30…50°, mare latitudes). */
const SURFACE_SPLATS: Splat[] = [
  { lat: 14, lon: -8, radiusDeg: 22, layer: 'radiation', strength: 1 },
  { lat: 2, lon: 18, radiusDeg: 18, layer: 'radiation', strength: 0.95 },
  { lat: -16, lon: 6, radiusDeg: 15, layer: 'radiation', strength: 0.88 },
  { lat: 28, lon: -32, radiusDeg: 16, layer: 'dust', strength: 0.92 },
  { lat: -8, lon: 34, radiusDeg: 14, layer: 'dust', strength: 0.9 },
  { lat: 10, lon: -42, radiusDeg: 13, layer: 'micrometeorites', strength: 0.9 },
  { lat: -22, lon: -22, radiusDeg: 12, layer: 'micrometeorites', strength: 0.85 },
  { lat: 20, lon: 28, radiusDeg: 15, layer: 'solar_storms', strength: 0.88 },
  { lat: 8, lon: 4, radiusDeg: 4.5, narrowDeg: 24, angleDeg: 72, layer: 'radiation', strength: 1 },
  { lat: -4, lon: 22, radiusDeg: 3.5, narrowDeg: 21, angleDeg: 8, layer: 'dust', strength: 0.98 },
  { lat: 18, lon: -28, radiusDeg: 3.2, narrowDeg: 20, angleDeg: 105, layer: 'micrometeorites', strength: 0.95 },
]

/** Weather-map contour labels on the default camera-facing mare (no overlap). */
const RADIATION_CONTOUR_LABELS: { level: number; lat: number; lon: number }[] = [
  { level: 0.05, lat: 17, lon: 10 },
  { level: 0.08, lat: -11, lon: 28 },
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

export function hazardScalar(layer: HazardLayerId, lat: number, lon: number, simHour: number): number {
  const t = simHour / 48
  const stormPulse = 0.55 + 0.45 * Math.sin(simHour * 0.28 + 0.4)
  const lo = wrapLon(lon)
  switch (layer) {
    case 'radiation': {
      const trench = Math.exp(-((lo - 60 + simHour * 2.5) ** 2) / 420)
      const shard = Math.exp(-((lat + 18) ** 2 + (lo + 132) ** 2) / 95)
      return 0.03 + trench * 0.09 * stormPulse + shard * 0.07 + noise2(lat, lo, 1) * 0.015
    }
    case 'solar_storms':
      return 0.02 + stormPulse * 0.12 * Math.max(0, Math.sin((lo + simHour * 6) * 0.04)) + noise2(lat, lo, 2) * 0.02
    case 'micrometeorites': {
      const passage = Math.exp(-((lat - 8) ** 2 + (lo - 24) ** 2) / 45)
      return 1.0 + passage * 2.2 + noise2(lat, lo, 3) * 0.2
    }
    case 'dust':
      return (
        0.65 +
        Math.exp(-((lat - 44) ** 2 + (lo + 19) ** 2) / 55) * 1.5 +
        Math.exp(-((lat + 45) ** 2 + (lo - 178) ** 2) / 80) * 1.1 +
        t * 0.35
      )
    case 'temperature': {
      const day = Math.cos(((lo + simHour * 3.6) / 360) * Math.PI * 2)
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
  const px = lonToPx(splat.lon + simHour * 4.5, width)
  const py = latToPy(splat.lat, height)
  const rx = (splat.radiusDeg / 180) * height * (splat.narrowDeg ? 0.42 : 1)
  const ryPx = ((splat.narrowDeg ?? splat.radiusDeg) / 180) * height
  const breath = 0.94 + 0.06 * Math.sin(pulse + splat.lon)
  const alpha = Math.min(0.99, 0.68 + splat.strength * 0.3)

  const paint = (ox: number) => {
    ctx.save()
    ctx.translate(px + ox, py)
    if (splat.angleDeg != null) ctx.rotate((splat.angleDeg * Math.PI) / 180)
    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ryPx) * breath)
    grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`)
    grad.addColorStop(0.5, `rgba(${r},${g},${b},${alpha * 0.5})`)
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

/** Short contour arc on the near-side hemisphere only (no full-globe graticule). */
function drawLocalContourArc(
  ctx: CanvasRenderingContext2D,
  simHour: number,
  width: number,
  height: number,
  baseLat: number,
  lonMin: number,
  lonMax: number,
) {
  const points: { x: number; y: number; lon: number; lat: number }[] = []
  const lonShift = simHour * 4.5
  for (let lon = lonMin; lon <= lonMax; lon += 1.8) {
    const lat =
      baseLat +
      5.5 * Math.sin((lon + lonShift) * 0.07) +
      2.2 * Math.sin((lon + lonShift) * 0.16 + 0.4)
    points.push({
      lon,
      lat,
      x: lonToPx(lon + lonShift, width),
      y: latToPy(lat, height),
    })
  }
  if (points.length < 2) return points

  ctx.beginPath()
  ctx.moveTo(points[0].x, points[0].y)
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y)
  ctx.strokeStyle = 'rgba(255, 235, 220, 0.92)'
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.stroke()
  return points
}

function paintContourLabel(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  ctx.font = '600 15px IBM Plex Mono, ui-monospace, monospace'
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)'
  ctx.lineWidth = 4
  ctx.strokeText(text, x, y)
  ctx.fillStyle = '#fff8f2'
  ctx.fillText(text, x, y)
}

type CanvasPack = { canvas: HTMLCanvasElement; textureKey: string }

export function buildHazardCanvas(
  layers: Record<HazardLayerId, boolean>,
  simHour: number,
  size = 2048,
): CanvasPack {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size / 2
  const ctx = canvas.getContext('2d')
  if (!ctx) return { canvas, textureKey: 'empty' }

  const active = (Object.keys(layers) as HazardLayerId[]).filter((k) => layers[k])
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const pulse = simHour
  for (const splat of SURFACE_SPLATS) {
    if (!layers[splat.layer]) continue
    splatOnCanvas(ctx, splat, simHour, canvas.width, canvas.height, pulse)
  }

  if (layers.radiation) {
    drawLocalContourArc(ctx, simHour, canvas.width, canvas.height, 11, -42, 48)
    drawLocalContourArc(ctx, simHour, canvas.width, canvas.height, -3, -38, 44)
    for (const tag of RADIATION_CONTOUR_LABELS) {
      const px = lonToPx(tag.lon + simHour * 4.5, canvas.width)
      const py = latToPy(tag.lat, canvas.height)
      paintContourLabel(ctx, formatWeatherLabel('radiation', tag.level), px + 10, py - 6)
    }
  }

  return { canvas, textureKey: `${simHour.toFixed(1)}-${active.join(',')}` }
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