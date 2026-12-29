export type MoonHazardId = 'radiation' | 'solar' | 'temperature' | 'dust' | 'micrometeorites' | 'moonquakes'

type RGB = [number, number, number]

export type MoonHazard = {
  id: MoonHazardId
  label: string
  unit: string
  digits: number
  stops: RGB[]
}

export const MOON_HAZARDS: MoonHazard[] = [
  { id: 'radiation', label: 'Radiation', unit: 'mSv/h', digits: 3, stops: [[255, 205, 226], [214, 140, 196], [122, 62, 150], [58, 22, 78], [0, 0, 0]] },
  { id: 'solar', label: 'Solar', unit: 'index', digits: 1, stops: [[255, 244, 200], [255, 190, 80], [240, 110, 40], [150, 40, 20]] },
  { id: 'temperature', label: 'Temperature', unit: '°C', digits: 0, stops: [[40, 70, 170], [90, 170, 230], [235, 225, 190], [235, 130, 60], [180, 40, 30]] },
  { id: 'dust', label: 'Dust', unit: 'index', digits: 1, stops: [[245, 230, 200], [205, 165, 105], [140, 95, 55], [70, 45, 25]] },
  { id: 'micrometeorites', label: 'Micrometeorites', unit: '/m²·d', digits: 2, stops: [[215, 240, 255], [120, 190, 240], [50, 110, 200], [20, 40, 110]] },
  { id: 'moonquakes', label: 'Moonquakes', unit: 'M eq.', digits: 2, stops: [[220, 245, 230], [120, 200, 160], [40, 130, 110], [15, 60, 60]] },
]

export function hazardById(id: MoonHazardId) {
  return MOON_HAZARDS.find((h) => h.id === id) ?? MOON_HAZARDS[0]
}

export type HazardGrid = {
  lats: number[]
  lons: number[]
  step_deg: number
  frames: { local_time: number; fields: Partial<Record<MoonHazardId, number[][]>> }[]
  note?: string
}

const GRID_QUERY = '/api/hazard-grid?step=10&times=0,6,12,18&mode=hybrid'
const LIVE_BASE = 'https://lipas.netlify.app'

/** Loads the Moon-wide hazard grid from the LIPAS forecast service. */
export async function loadHazardGrid(): Promise<HazardGrid> {
  let stored = ''
  try {
    stored = (localStorage.getItem('lipas_api_base') || '').replace(/\/$/, '')
  } catch {
    /* storage unavailable */
  }
  const bases = [...new Set([stored, LIVE_BASE])]
  for (const base of bases) {
    try {
      const res = await fetch(`${base}${GRID_QUERY}`, { signal: AbortSignal.timeout(15000) })
      if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) continue
      const grid = (await res.json()) as HazardGrid
      if (grid.frames?.length && grid.lats?.length && grid.lons?.length) return grid
    } catch {
      /* try the next source */
    }
  }
  throw new Error('Hazard grid unavailable')
}

export function frameFor(grid: HazardGrid, simMinutes: number) {
  const hour = simMinutes / 60
  let frame = grid.frames[0]
  for (const f of grid.frames) if (f.local_time <= hour) frame = f
  return frame
}

/** Fixed colour range per hazard across all frames, so colours stay comparable over time. */
export function hazardRange(grid: HazardGrid, id: MoonHazardId) {
  let min = Infinity
  let max = -Infinity
  for (const f of grid.frames) {
    for (const row of f.fields[id] ?? []) {
      for (const v of row) {
        if (!Number.isFinite(v)) continue
        if (v < min) min = v
        if (v > max) max = v
      }
    }
  }
  if (!Number.isFinite(min)) return { min: 0, max: 1 }
  return { min, max: max > min ? max : min + 1e-6 }
}

export function hazardColor(h: MoonHazard, t: number): RGB {
  const x = Math.max(0, Math.min(1, t)) * (h.stops.length - 1)
  const i = Math.min(h.stops.length - 2, Math.floor(x))
  const f = x - i
  const a = h.stops[i]
  const b = h.stops[i + 1]
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}

export function hazardGradient(h: MoonHazard) {
  return `linear-gradient(90deg, ${h.stops.map((c) => `rgb(${c.join(',')})`).join(', ')})`
}

/** Bilinear sample between grid cells. Adds no detail beyond the model's own grid. */
function sample(grid: HazardGrid, field: number[][], lat: number, lon: number) {
  const { lats, lons } = grid
  const latStep = lats[1] - lats[0]
  const lonStep = lons[1] - lons[0]
  const y = Math.max(0, Math.min(lats.length - 1, (lat - lats[0]) / latStep))
  const i0 = Math.min(lats.length - 2, Math.floor(y))
  const fy = y - i0
  const n = lons.length
  const x = ((((lon - lons[0]) / lonStep) % n) + n) % n
  const j0 = Math.floor(x)
  const j1 = (j0 + 1) % n
  const fx = x - j0
  const a = field[i0][j0] * (1 - fx) + field[i0][j1] * fx
  const b = field[i0 + 1][j0] * (1 - fx) + field[i0 + 1][j1] * fx
  return a * (1 - fy) + b * fy
}

export function paintHazard(grid: HazardGrid, id: MoonHazardId, simMinutes: number) {
  const field = frameFor(grid, simMinutes).fields[id]
  if (!field) return null
  const h = hazardById(id)
  const { min, max } = hazardRange(grid, id)
  const W = 512
  const H = 256
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(W, H)
  for (let py = 0; py < H; py++) {
    const lat = 90 - ((py + 0.5) / H) * 180
    for (let px = 0; px < W; px++) {
      const lon = -180 + ((px + 0.5) / W) * 360
      const [r, g, b] = hazardColor(h, (sample(grid, field, lat, lon) - min) / (max - min))
      const k = (py * W + px) * 4
      img.data[k] = r
      img.data[k + 1] = g
      img.data[k + 2] = b
      img.data[k + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return canvas
}
