import type { HazardLayerId } from '../state/store'

const LAYER_UNITS: Partial<Record<HazardLayerId, string>> = {
  radiation: 'mSv/h',
  solar_storms: 'mSv/h',
  micrometeorites: 'hits/m²/d',
  dust: 'index',
  temperature: 'K swing',
  moonquakes: 'index',
}

/** Contour thresholds tuned to the demo scalar field below. */
const CONTOUR_LEVELS: Record<string, number[]> = {
  radiation: [0.05, 0.08, 0.11],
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
  { lat: 14, lon: -8, radiusDeg: 20, layer: 'radiation', strength: 1 },
  { lat: 2, lon: 18, radiusDeg: 17, layer: 'radiation', strength: 0.92 },
  { lat: -16, lon: 6, radiusDeg: 14, layer: 'radiation', strength: 0.85 },
  { lat: 28, lon: -32, radiusDeg: 15, layer: 'dust', strength: 0.9 },
  { lat: -8, lon: 34, radiusDeg: 13, layer: 'dust', strength: 0.88 },
  { lat: 10, lon: -42, radiusDeg: 12, layer: 'micrometeorites', strength: 0.88 },
  { lat: -22, lon: -22, radiusDeg: 11, layer: 'micrometeorites', strength: 0.82 },
  { lat: 20, lon: 28, radiusDeg: 14, layer: 'solar_storms', strength: 0.86 },
  { lat: -30, lon: 118, radiusDeg: 13, layer: 'solar_storms', strength: 0.8 },
  { lat: 8, lon: 4, radiusDeg: 4, narrowDeg: 22, angleDeg: 72, layer: 'radiation', strength: 1 },
]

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

function blob(lat: number, lon: number, cLat: number, cLon: number, spread: number) {
  return Math.exp(-dist2(lat, lon, cLat, cLon) / spread)
}

function noise2(lat: number, lon: number, seed: number) {
  const x = Math.sin((lat + seed) * 0.11) * 43758.5453
  const y = Math.cos((wrapLon(lon) - seed * 7) * 0.09) * 24634.6345
  return (x - Math.floor(x) + (y - Math.floor(y)) * 0.5) * 0.02
}

/** simHour = minutes ahead / 60 (0…24). Time shifts blob centers in degrees. */
export function hazardScalar(layer: HazardLayerId, lat: number, lon: number, simHour: number): number {
  const drift = simHour * 9 + Math.sin(simHour * 0.7) * 4
  const pulse = 0.88 + 0.12 * Math.sin(simHour * 1.15 + 0.35)
  switch (layer) {
    case 'radiation':
      return (
        0.028 +
        pulse * 0.09 * blob(lat, lon, 14, -12 + drift, 520) +
        0.075 * blob(lat, lon, -6, 28 + drift * 0.85, 480) +
        0.055 * blob(lat, lon, 22, 95 + drift * 0.6, 620) +
        noise2(lat, lon, 1)
      )
    case 'solar_storms':
      return (
        0.025 +
        pulse * 0.1 * blob(lat, lon, 8, 52 + drift * 1.1, 500) +
        0.07 * blob(lat, lon, -18, -88 + drift, 560) +
        0.05 * blob(lat, lon, 32, 150 + drift * 0.7, 700) +
        noise2(lat, lon, 2)
      )
    case 'micrometeorites':
      return (
        1.05 +
        1.35 * blob(lat, lon, 6, 18 + drift * 0.9, 420) +
        1.1 * blob(lat, lon, -24, -48 + drift, 500) +
        0.9 * blob(lat, lon, 18, 132 + drift * 0.5, 550) +
        noise2(lat, lon, 3) * 4
      )
    case 'dust':
      return (
        0.72 +
        0.55 * blob(lat, lon, 38, -24 + drift * 0.75, 580) +
        0.48 * blob(lat, lon, -42, 62 + drift, 640) +
        0.4 * blob(lat, lon, 5, -152 + drift * 0.65, 720) +
        (simHour / 24) * 0.25 +
        noise2(lat, lon, 4) * 3
      )
    case 'temperature': {
      const day = Math.cos(((wrapLon(lon + drift * 2) + 180) / 360) * Math.PI * 2)
      return 195 + Math.max(0, day) * 85
    }
    case 'moonquakes':
      return 0.55 + 0.9 * blob(lat, lon, 26, 4 + drift * 0.4, 800) + noise2(lat, lon, 5) * 2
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
  if (unit === 'index' || unit === 'K swing') return `${level.toFixed(1)}`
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
  const lonShift = simHour * 9
  const px = lonToPx(splat.lon + lonShift, width)
  const py = latToPy(splat.lat, height)
  const rx = (splat.radiusDeg / 180) * height * (splat.narrowDeg ? 0.42 : 1)
  const ryPx = ((splat.narrowDeg ?? splat.radiusDeg) / 180) * height
  const breath = 0.94 + 0.06 * Math.sin(pulse + splat.lon)
  const alpha = Math.min(0.92, 0.45 + splat.strength * 0.32)

  const paint = (ox: number) => {
    ctx.save()
    ctx.translate(px + ox, py)
    if (splat.angleDeg != null) ctx.rotate((splat.angleDeg * Math.PI) / 180)
    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ryPx) * breath)
    grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`)
    grad.addColorStop(0.6, `rgba(${r},${g},${b},${alpha * 0.35})`)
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

/** Find latitude where scalar crosses level at fixed longitude (one branch). */
function isoLatitudeAtLon(
  layer: HazardLayerId,
  level: number,
  lon: number,
  simHour: number,
  preferLat: number,
): number | null {
  const scan = (latMin: number, latMax: number) => {
    const v0 = hazardScalar(layer, latMin, lon, simHour) - level
    const v1 = hazardScalar(layer, latMax, lon, simHour) - level
    if (v0 * v1 > 0) return null
    let lo = latMin
    let hi = latMax
    for (let k = 0; k < 14; k++) {
      const mid = (lo + hi) / 2
      const vm = hazardScalar(layer, mid, lon, simHour) - level
      if (vm * v0 <= 0) hi = mid
      else lo = mid
    }
    return (lo + hi) / 2
  }
  const north = scan(preferLat, 72)
  if (north != null) return north
  return scan(-72, preferLat)
}

/** Wrap-around isoline: one wavy contour per (layer, level) across all longitudes. */
function drawGlobalIsoline(
  ctx: CanvasRenderingContext2D,
  layer: HazardLayerId,
  level: number,
  simHour: number,
  width: number,
  height: number,
  preferLat: number,
) {
  const [cr, cg, cb] = LAYER_COLORS[layer] ?? [255, 80, 60]
  const pts: { x: number; y: number }[] = []
  for (let lon = -180; lon <= 180; lon += 2.25) {
    const lat = isoLatitudeAtLon(layer, level, lon, simHour, preferLat)
    if (lat == null) continue
    pts.push({ x: lonToPx(lon, width), y: latToPy(lat, height) })
  }
  if (pts.length < 4) return pts

  const stroke = () => {
    ctx.beginPath()
    ctx.moveTo(pts[0].x, pts[0].y)
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
    ctx.strokeStyle = `rgba(${cr},${cg},${cb},0.94)`
    ctx.lineWidth = 2.4
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.stroke()
  }
  stroke()
  ctx.save()
  ctx.translate(-width, 0)
  stroke()
  ctx.restore()
  ctx.save()
  ctx.translate(width, 0)
  stroke()
  ctx.restore()
  return pts
}

const CONTOUR_STYLE: { layer: HazardLayerId; level: number; preferLat: number }[] = [
  { layer: 'radiation', level: 0.05, preferLat: 16 },
  { layer: 'radiation', level: 0.08, preferLat: -4 },
  { layer: 'radiation', level: 0.11, preferLat: 28 },
  { layer: 'solar_storms', level: 0.05, preferLat: 10 },
  { layer: 'solar_storms', level: 0.08, preferLat: -14 },
  { layer: 'micrometeorites', level: 1.6, preferLat: 8 },
  { layer: 'micrometeorites', level: 2.2, preferLat: -20 },
  { layer: 'dust', level: 1.1, preferLat: 34 },
  { layer: 'dust', level: 1.5, preferLat: -36 },
]

function paintContourLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  ink: string,
) {
  ctx.font = '700 24px IBM Plex Mono, ui-monospace, monospace'
  const w = ctx.measureText(text).width
  const padX = 8
  const padY = 5
  const boxH = 28
  ctx.fillStyle = 'rgba(4, 6, 10, 0.82)'
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(x - padX, y - boxH + padY, w + padX * 2, boxH, 6)
  ctx.fill()
  ctx.stroke()
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)'
  ctx.lineWidth = 4
  ctx.strokeText(text, x, y)
  ctx.fillStyle = ink
  ctx.fillText(text, x, y)
}

/** Labels anchored on the near-side disk (shift with timeline drift). */
const FACE_LABELS: { layer: HazardLayerId; level: number; lon: number; lat: number }[] = [
  { layer: 'radiation', level: 0.05, lon: 6, lat: 16 },
  { layer: 'radiation', level: 0.08, lon: 32, lat: -2 },
  { layer: 'radiation', level: 0.11, lon: -18, lat: 24 },
  { layer: 'solar_storms', level: 0.05, lon: -28, lat: 8 },
  { layer: 'solar_storms', level: 0.08, lon: 48, lat: -16 },
  { layer: 'micrometeorites', level: 1.6, lon: 14, lat: -22 },
  { layer: 'micrometeorites', level: 2.2, lon: -42, lat: -8 },
  { layer: 'dust', level: 1.1, lon: -8, lat: 30 },
  { layer: 'dust', level: 1.5, lon: 38, lat: -32 },
]

function paintFaceLabels(
  ctx: CanvasRenderingContext2D,
  layers: Record<HazardLayerId, boolean>,
  simHour: number,
  width: number,
  height: number,
) {
  const labelLonShift = simHour * 2.4
  for (const tag of FACE_LABELS) {
    if (!layers[tag.layer]) continue
    const [cr, cg, cb] = LAYER_COLORS[tag.layer] ?? [255, 255, 255]
    const x = lonToPx(tag.lon + labelLonShift, width)
    const y = latToPy(tag.lat, height)
    const text = formatWeatherLabel(tag.layer, tag.level)
    paintContourLabel(ctx, text, x, y, `rgb(${cr},${cg},${cb})`)
    if (tag.lon > 120) {
      paintContourLabel(ctx, text, x - width, y, `rgb(${cr},${cg},${cb})`)
    }
  }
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

  for (const splat of SURFACE_SPLATS) {
    if (!layers[splat.layer]) continue
    splatOnCanvas(ctx, splat, simHour, canvas.width, canvas.height, simHour)
  }

  for (const spec of CONTOUR_STYLE) {
    if (!layers[spec.layer]) continue
    if (!CONTOUR_LEVELS[spec.layer]?.includes(spec.level)) continue
    drawGlobalIsoline(ctx, spec.layer, spec.level, simHour, canvas.width, canvas.height, spec.preferLat)
    drawGlobalIsoline(
      ctx,
      spec.layer,
      spec.level,
      simHour,
      canvas.width,
      canvas.height,
      -spec.preferLat * 0.65,
    )
  }

  paintFaceLabels(ctx, layers, simHour, canvas.width, canvas.height)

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