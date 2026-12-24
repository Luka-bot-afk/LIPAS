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
  radiation: [0.02, 0.05, 0.08, 0.12],
  solar_storms: [0.03, 0.06, 0.1],
  micrometeorites: [1.2, 2.0, 3.1],
  dust: [0.8, 1.4, 2.2],
  temperature: [180, 220, 260],
  moonquakes: [0.6, 1.1, 1.8],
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

const SURFACE_SPLATS: Splat[] = [
  { lat: 26, lon: 3.6, radiusDeg: 11, layer: 'radiation', strength: 1 },
  { lat: -8, lon: 15.5, radiusDeg: 8, layer: 'radiation', strength: 0.85 },
  { lat: 44, lon: -19.5, radiusDeg: 9, layer: 'dust', strength: 0.9 },
  { lat: -45.4, lon: 177.6, radiusDeg: 10, layer: 'dust', strength: 1 },
  { lat: 0.67, lon: 23.47, radiusDeg: 7, layer: 'micrometeorites', strength: 0.75 },
  { lat: -43.3, lon: -11.4, radiusDeg: 8, layer: 'micrometeorites', strength: 0.95 },
  { lat: 12, lon: 62, radiusDeg: 6, layer: 'solar_storms', strength: 0.8 },
  { lat: -22, lon: -128, radiusDeg: 5, layer: 'solar_storms', strength: 0.7 },
  { lat: 20.19, lon: 30.77, radiusDeg: 6, layer: 'moonquakes', strength: 0.65 },
  { lat: -69.4, lon: 32.3, radiusDeg: 7, layer: 'temperature', strength: 0.7 },
  // narrow passages (elongated)
  { lat: 5, lon: 24, radiusDeg: 3.5, narrowDeg: 16, angleDeg: 75, layer: 'radiation', strength: 1 },
  { lat: -15, lon: 168, radiusDeg: 2.8, narrowDeg: 14, angleDeg: 20, layer: 'dust', strength: 0.95 },
  { lat: 32, lon: -45, radiusDeg: 2.5, narrowDeg: 18, angleDeg: 110, layer: 'micrometeorites', strength: 0.9 },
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
      const pole = Math.abs(lat) / 90
      const trench = Math.exp(-((lo - 60 + simHour * 2.5) ** 2) / 420)
      const shard = Math.exp(-((lat + 18) ** 2 + (lo + 132) ** 2) / 95)
      return 0.03 + pole * 0.04 + trench * 0.09 * stormPulse + shard * 0.07 + noise2(lat, lo, 1) * 0.02
    }
    case 'solar_storms':
      return 0.02 + stormPulse * 0.14 * Math.max(0, Math.sin((lo + simHour * 6) * 0.04)) + noise2(lat, lo, 2) * 0.03
    case 'micrometeorites': {
      const passage = Math.exp(-((lat - 8) ** 2 + (lo - 24) ** 2) / 45)
      const shard = Math.exp(-((lat + 42) ** 2 + (lo + 11) ** 2) / 28)
      return 1.1 + passage * 2.4 + shard * 1.8 + noise2(lat, lo, 3)
    }
    case 'dust':
      return (
        0.7 +
        Math.exp(-((lat - 44) ** 2 + (lo + 19) ** 2) / 55) * 1.6 +
        Math.exp(-((lat + 45) ** 2 + (lo - 178) ** 2) / 80) * 1.2 +
        t * 0.4 +
        noise2(lat, lo, 4) * 0.35
      )
    case 'temperature': {
      const day = Math.cos(((lo + simHour * 3.6) / 360) * Math.PI * 2)
      return 190 + Math.max(0, day) * 90 + Math.abs(lat) * 0.35
    }
    case 'moonquakes':
      return 0.5 + Math.exp(-((lat - 26) ** 2 + (lo - 3.6) ** 2) / 70) * 1.4 + noise2(lat, lo, 5) * 0.25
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
  if (!LAYER_COLORS[splat.layer]) return
  const [r, g, b] = LAYER_COLORS[splat.layer]
  const px = lonToPx(splat.lon + simHour * 0.35, width)
  const py = latToPy(splat.lat, height)
  const rx = (splat.radiusDeg / 180) * height * (splat.narrowDeg ? 0.45 : 1)
  const ry = (splat.narrowDeg ?? splat.radiusDeg) / 180
  const ryPx = ry * height
  const breath = 0.92 + 0.08 * Math.sin(pulse + splat.lon)
  const alpha = Math.min(0.95, 0.45 + splat.strength * 0.42)

  ctx.save()
  ctx.translate(px, py)
  if (splat.angleDeg != null) ctx.rotate((splat.angleDeg * Math.PI) / 180)
  const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ryPx) * breath)
  grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`)
  grad.addColorStop(0.42, `rgba(${r},${g},${b},${alpha * 0.55})`)
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.ellipse(0, 0, rx * breath, ryPx * breath, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ;[-width, 0, width].forEach((dx) => {
    if (!dx) return
    ctx.save()
    ctx.translate(px + dx, py)
    if (splat.angleDeg != null) ctx.rotate((splat.angleDeg * Math.PI) / 180)
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.ellipse(0, 0, rx * breath, ryPx * breath, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })
}

export type ContourSegment = {
  layer: HazardLayerId
  level: number
  label: string
  points: { lat: number; lon: number }[]
}

function formatContourLabel(layer: HazardLayerId, level: number) {
  const unit = layerUnit(layer)
  if (unit.includes('mSv')) return `${level.toFixed(2)} mSv/h`
  if (unit) return `${level} ${unit}`
  return `${level}`
}

/** Marching squares isolines on the lunar grid (for texture + 3D surface lines). */
export function buildContourSegments(
  layers: Record<HazardLayerId, boolean>,
  simHour: number,
  latStep = 3,
  lonStep = 3,
): ContourSegment[] {
  const active = (Object.keys(layers) as HazardLayerId[]).filter((k) => layers[k])
  const segments: ContourSegment[] = []

  for (const layer of active) {
    for (const level of contourLevels(layer)) {
      const pts: { lat: number; lon: number }[] = []
      for (let lat = -84; lat <= 84; lat += latStep) {
        for (let lon = -180; lon < 180; lon += lonStep) {
          const v = hazardScalar(layer, lat, lon, simHour)
          const vE = hazardScalar(layer, lat, lon + lonStep, simHour)
          const vN = hazardScalar(layer, lat + latStep, lon, simHour)
          if ((v - level) * (vE - level) < 0) {
            const t = (level - v) / (vE - v || 1)
            pts.push({ lat, lon: lon + t * lonStep })
          }
          if ((v - level) * (vN - level) < 0) {
            const t = (level - v) / (vN - v || 1)
            pts.push({ lat: lat + t * latStep, lon })
          }
        }
      }
      if (pts.length < 4) continue
      // chunk into short polylines for rendering
      for (let i = 0; i < pts.length; i += 5) {
        const chunk = pts.slice(i, i + 6)
        if (chunk.length < 2) continue
        segments.push({
          layer,
          level,
          label: formatContourLabel(layer, level),
          points: chunk,
        })
      }
    }
  }
  return segments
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

  // Base scalar field
  for (let y = 0; y < canvas.height; y += 2) {
    const lat = 90 - (y / canvas.height) * 180
    for (let x = 0; x < canvas.width; x += 2) {
      const lon = (x / canvas.width) * 360 - 180
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      for (const layer of active) {
        const v = hazardScalar(layer, lat, lon, simHour)
        const [cr, cg, cb] = LAYER_COLORS[layer] ?? [255, 80, 60]
        const norm =
          layer === 'radiation' || layer === 'solar_storms'
            ? Math.min(1, v / 0.2)
            : layer === 'temperature'
              ? Math.min(1, (v - 180) / 120)
              : Math.min(1, v / 3.5)
        if (norm < 0.06) continue
        const w = norm * norm * 1.15
        r += cr * w
        g += cg * w
        b += cb * w
        a += w
      }
      if (a <= 0) continue
      const inv = 1 / a
      ctx.fillStyle = `rgba(${Math.min(255, r * inv)},${Math.min(255, g * inv)},${Math.min(255, b * inv)},${Math.min(0.98, 0.35 + a * 0.62)})`
      ctx.fillRect(x, y, 2, 2)
    }
  }

  // Separate surface pieces + narrow passages
  const pulse = simHour
  for (const splat of SURFACE_SPLATS) {
    if (!layers[splat.layer]) continue
    splatOnCanvas(ctx, splat, simHour, canvas.width, canvas.height, pulse)
  }

  // Contour strokes + value labels on the field
  for (const layer of active) {
    const col = LAYER_COLORS[layer] ?? [255, 80, 60]
    ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},0.95)`
    ctx.lineWidth = 1.6
    ctx.font = 'bold 13px IBM Plex Mono, ui-monospace, monospace'
    ctx.fillStyle = `rgba(255,250,245,0.98)`
    ctx.shadowColor = 'rgba(0,0,0,0.85)'
    ctx.shadowBlur = 3

    for (const level of contourLevels(layer)) {
      let labelPlaced = 0
      for (let y = 0; y < canvas.height - 1; y++) {
        const lat = 90 - (y / canvas.height) * 180
        for (let x = 0; x < canvas.width - 1; x++) {
          const lon = (x / canvas.width) * 360 - 180
          const lon2 = ((x + 1) / canvas.width) * 360 - 180
          const lat2 = 90 - ((y + 1) / canvas.height) * 180
          const v00 = hazardScalar(layer, lat, lon, simHour)
          const v10 = hazardScalar(layer, lat, lon2, simHour)
          const v01 = hazardScalar(layer, lat2, lon, simHour)
          if ((v00 - level) * (v10 - level) < 0) {
            const t = (level - v00) / (v10 - v00 || 1)
            const px = x + t
            ctx.beginPath()
            ctx.moveTo(px, y)
            ctx.lineTo(px, y + 1)
            ctx.stroke()
            if (labelPlaced < 8 && x % 72 === 0 && (layer === 'radiation' || layer === 'solar_storms')) {
              ctx.fillText(formatContourLabel(layer, level), px + 3, y - 2)
              labelPlaced++
            }
          }
          if ((v00 - level) * (v01 - level) < 0) {
            const t = (level - v00) / (v01 - v00 || 1)
            const py = y + t
            ctx.beginPath()
            ctx.moveTo(x, py)
            ctx.lineTo(x + 1, py)
            ctx.stroke()
          }
        }
      }
    }
    ctx.shadowBlur = 0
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