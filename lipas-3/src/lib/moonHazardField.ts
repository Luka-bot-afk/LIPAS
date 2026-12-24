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
  radiation: [0.02, 0.05, 0.08, 0.12, 0.18],
  solar_storms: [0.03, 0.07, 0.11],
  micrometeorites: [1.2, 2.0, 3.1],
  dust: [0.8, 1.4, 2.2],
  temperature: [180, 220, 260],
  moonquakes: [0.6, 1.1, 1.8],
}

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

export function hazardScalar(
  layer: HazardLayerId,
  lat: number,
  lon: number,
  simHour: number,
): number {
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

export type HotBlob = {
  layer: HazardLayerId
  lat: number
  lon: number
  intensity: number
  elongation: [number, number, number]
  color: string
}

export function collectHotBlobs(layers: Record<HazardLayerId, boolean>, simHour: number): HotBlob[] {
  const palette: Record<string, string> = {
    radiation: '#ff3b2a',
    solar_storms: '#ff6a10',
    micrometeorites: '#ffc020',
    dust: '#c49a55',
    temperature: '#4ab0ff',
    moonquakes: '#b070ff',
  }
  const probes: { lat: number; lon: number }[] = [
    { lat: 26, lon: 3.6 },
    { lat: -45.4, lon: 177.6 },
    { lat: 44, lon: -19.5 },
    { lat: -69.4, lon: 32.3 },
    { lat: -43.3, lon: -11.4 },
    { lat: 0.67, lon: 23.47 },
    { lat: -8.97, lon: 15.5 },
    { lat: 20.19, lon: 30.77 },
    { lat: -85.3, lon: 31.1 },
    { lat: 12, lon: 62 },
    { lat: -22, lon: -128 },
    { lat: 38, lon: 140 },
  ]
  const out: HotBlob[] = []
  ;(Object.keys(layers) as HazardLayerId[]).forEach((layer) => {
    if (!layers[layer]) return
    probes.forEach((p, i) => {
      const v = hazardScalar(layer, p.lat, p.lon, simHour)
      const thr = layer === 'radiation' || layer === 'solar_storms' ? 0.06 : 1.3
      if (v < thr && i % 2 === 0) return
      out.push({
        layer,
        lat: p.lat + (noise2(p.lat, p.lon, i + 9) - 0.5) * 4,
        lon: p.lon + (noise2(p.lon, p.lat, i + 3) - 0.5) * 5,
        intensity: Math.min(1, v / (thr * 2.2)),
        elongation:
          layer === 'radiation' || layer === 'micrometeorites'
            ? [0.35 + noise2(p.lat, p.lon, 11) * 0.5, 0.18, 0.22]
            : [0.28, 0.28, 0.28],
        color: palette[layer] ?? '#ff5544',
      })
    })
  })
  return out
}

type CanvasPack = { canvas: HTMLCanvasElement; textureKey: string }

export function buildHazardCanvas(
  layers: Record<HazardLayerId, boolean>,
  simHour: number,
  size = 1024,
): CanvasPack {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size / 2
  const ctx = canvas.getContext('2d')
  if (!ctx) return { canvas, textureKey: 'empty' }

  const active = (Object.keys(layers) as HazardLayerId[]).filter((k) => layers[k])
  ctx.fillStyle = 'rgba(0,0,0,0)'
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const layerColors: Record<string, [number, number, number]> = {
    radiation: [255, 55, 40],
    solar_storms: [255, 95, 20],
    micrometeorites: [255, 185, 30],
    dust: [196, 150, 75],
    temperature: [70, 175, 255],
    moonquakes: [170, 95, 255],
  }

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
        const [cr, cg, cb] = layerColors[layer] ?? [255, 80, 60]
        const norm =
          layer === 'radiation' || layer === 'solar_storms'
            ? Math.min(1, v / 0.22)
            : layer === 'temperature'
              ? Math.min(1, (v - 180) / 120)
              : Math.min(1, v / 3.5)
        if (norm < 0.08) continue
        const w = norm * norm
        r += cr * w
        g += cg * w
        b += cb * w
        a += w
      }
      if (a <= 0) continue
      const inv = 1 / a
      ctx.fillStyle = `rgba(${Math.min(255, r * inv)},${Math.min(255, g * inv)},${Math.min(255, b * inv)},${Math.min(0.92, 0.22 + a * 0.55)})`
      ctx.fillRect(x, y, 2, 2)
    }
  }

  for (const layer of active) {
    const levels = contourLevels(layer)
    const col = layerColors[layer] ?? [255, 80, 60]
    ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},0.85)`
    ctx.lineWidth = 1.2
    ctx.font = '9px IBM Plex Mono, monospace'
    ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.95)`
    for (const level of levels) {
      for (let y = 0; y < canvas.height; y++) {
        const lat = 90 - (y / canvas.height) * 180
        for (let x = 0; x < canvas.width - 1; x++) {
          const lon = (x / canvas.width) * 360 - 180
          const lon2 = ((x + 1) / canvas.width) * 360 - 180
          const v0 = hazardScalar(layer, lat, lon, simHour)
          const v1 = hazardScalar(layer, lat, lon2, simHour)
          if ((v0 - level) * (v1 - level) < 0) {
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(x + 1, y)
            ctx.stroke()
            if (x % 97 === 0) {
              const unit = layerUnit(layer)
              ctx.fillText(`${level}${unit ? unit.replace(/[^a-zA-Z/°]/g, '').slice(0, 3) : ''}`, x + 2, y - 1)
            }
          }
        }
      }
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