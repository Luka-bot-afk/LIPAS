export const MOON_RADIUS_KM = 1737.4

export type Vec3 = { x: number; y: number; z: number }

export type LunarMover = {
  id: string
  name: string
  kind: 'orbiter' | 'satellite' | 'rover'
  /** Optional photo URL. A placeholder is shown when absent. */
  image?: string
  orbit?: { altKm: number; inclinationDeg: number; raanDeg: number; periodMin: number; phase0: number }
  waypoints?: { lat: number; lon: number }[]
}

/** Demo lunar craft. Positions are simulated, not live tracking. */
export const LUNAR_MOVERS: LunarMover[] = [
  { id: 'lro', name: 'Lunar Reconnaissance Orbiter', kind: 'orbiter', image: 'craft/lro.jpg', orbit: { altKm: 50, inclinationDeg: 89.2, raanDeg: 12, periodMin: 113, phase0: 0.2 } },
  { id: 'chandrayaan2', name: 'Chandrayaan-2 orbiter', kind: 'orbiter', image: 'craft/chandrayaan2.jpg', orbit: { altKm: 100, inclinationDeg: 90, raanDeg: 120, periodMin: 118, phase0: 1.6 } },
  { id: 'danuri', name: 'Danuri (KPLO)', kind: 'orbiter', orbit: { altKm: 100, inclinationDeg: 90, raanDeg: 220, periodMin: 118, phase0: 3.1 } },
  { id: 'capstone', name: 'CAPSTONE', kind: 'satellite', image: 'craft/capstone.jpg', orbit: { altKm: 1600, inclinationDeg: 70, raanDeg: 210, periodMin: 420, phase0: 1.1 } },
  { id: 'relay', name: 'Lunar relay satellite', kind: 'satellite', orbit: { altKm: 600, inclinationDeg: 55, raanDeg: 44, periodMin: 180, phase0: 0.7 } },
  { id: 'artemis-p1', name: 'THEMIS-B (ARTEMIS P1)', kind: 'satellite', orbit: { altKm: 2200, inclinationDeg: 12, raanDeg: 300, periodMin: 600, phase0: 2.4 } },
  {
    id: 'yutu-2',
    name: "Yutu-2 (Chang'e-4)",
    kind: 'rover',
    image: 'craft/yutu-2.jpg',
    waypoints: [
      { lat: -45.44, lon: 177.6 },
      { lat: -45.42, lon: 177.72 },
      { lat: -45.39, lon: 177.85 },
      { lat: -45.36, lon: 177.95 },
    ],
  },
  {
    id: 'pragyan',
    name: 'Pragyan (Chandrayaan-3)',
    kind: 'rover',
    image: 'craft/pragyan.jpg',
    waypoints: [
      { lat: -69.37, lon: 32.32 },
      { lat: -69.36, lon: 32.38 },
      { lat: -69.35, lon: 32.44 },
    ],
  },
  {
    id: 'apollo17-lrv',
    name: 'Apollo 17 LRV',
    kind: 'rover',
    image: 'craft/apollo17-lrv.jpg',
    waypoints: [
      { lat: 20.19, lon: 30.77 },
      { lat: 20.18, lon: 30.79 },
      { lat: 20.17, lon: 30.82 },
      { lat: 20.16, lon: 30.85 },
    ],
  },
]

const RAD = Math.PI / 180

/** Moon-centred position in km. +X points to 0° lon, +Z to the north pole. */
export function latLonToKm(lat: number, lon: number, altKm = 0): Vec3 {
  const r = MOON_RADIUS_KM + altKm
  const c = Math.cos(lat * RAD)
  return { x: r * c * Math.cos(lon * RAD), y: r * c * Math.sin(lon * RAD), z: r * Math.sin(lat * RAD) }
}

export function kmToLatLon(p: Vec3) {
  const r = Math.hypot(p.x, p.y, p.z)
  return { lat: Math.asin(p.z / r) / RAD, lon: Math.atan2(p.y, p.x) / RAD, altKm: r - MOON_RADIUS_KM }
}

export function orbitPoint(o: NonNullable<LunarMover['orbit']>, angle: number): Vec3 {
  const r = MOON_RADIUS_KM + o.altKm
  const i = o.inclinationDeg * RAD
  const n = o.raanDeg * RAD
  const xo = r * Math.cos(angle)
  const yo = r * Math.sin(angle)
  const y1 = yo * Math.cos(i)
  return {
    x: Math.cos(n) * xo - Math.sin(n) * y1,
    y: Math.sin(n) * xo + Math.cos(n) * y1,
    z: yo * Math.sin(i),
  }
}

export function moverPosition(m: LunarMover, minutes: number): Vec3 {
  if (m.orbit) return orbitPoint(m.orbit, m.orbit.phase0 + (2 * Math.PI * minutes) / m.orbit.periodMin)
  const pts = m.waypoints ?? [{ lat: 0, lon: 0 }]
  if (pts.length < 2) return latLonToKm(pts[0].lat, pts[0].lon)
  const cycle = ((minutes / (24 * 60)) % 2 + 2) % 2
  const t = (cycle > 1 ? 2 - cycle : cycle) * (pts.length - 1)
  const i0 = Math.min(pts.length - 2, Math.floor(t))
  const f = t - i0
  return latLonToKm(pts[i0].lat + (pts[i0 + 1].lat - pts[i0].lat) * f, pts[i0].lon + (pts[i0 + 1].lon - pts[i0].lon) * f)
}

export function formatLunar(lat: number, lon: number) {
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`
}

export function formatSpace(p: Vec3) {
  const f = (v: number) => Math.round(v).toLocaleString('en-US')
  return `X ${f(p.x)}, Y ${f(p.y)}, Z ${f(p.z)} km`
}

/** Shared simulation clock: craft advance one simulated minute per real second. */
export type SimClock = { base: number; started: number }
export const clockMinutes = (c: SimClock) => c.base + (performance.now() - c.started) / 1000
