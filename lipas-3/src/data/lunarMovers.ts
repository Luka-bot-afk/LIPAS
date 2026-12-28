export const MOON_RADIUS_KM = 1737.4

export type Vec3 = { x: number; y: number; z: number }

export type CraftKind = 'orbiter' | 'satellite' | 'rover' | 'lander'

export type LunarMover = {
  id: string
  name: string
  kind: CraftKind
  /** JPL Horizons spacecraft id. Positions come from that ephemeris. */
  horizonsId: string
  image?: string
}

/**
 * Craft with a current JPL Horizons lunar ephemeris.
 * Other catalogued craft are listed in UNTRACKED_CRAFT and are not drawn.
 */
export const LUNAR_MOVERS: LunarMover[] = [
  { id: 'lro', name: 'Lunar Reconnaissance Orbiter', kind: 'orbiter', horizonsId: '-85', image: 'craft/lro.jpg' },
  { id: 'chandrayaan2', name: 'Chandrayaan-2 orbiter', kind: 'orbiter', horizonsId: '-152', image: 'craft/chandrayaan2.jpg' },
  { id: 'danuri', name: 'Danuri (KPLO)', kind: 'orbiter', horizonsId: '-155' },
  { id: 'artemis-p1', name: 'THEMIS-B (ARTEMIS P1)', kind: 'satellite', horizonsId: '-192' },
  { id: 'artemis-p2', name: 'THEMIS-C (ARTEMIS P2)', kind: 'satellite', horizonsId: '-193' },
]

/** Craft considered earlier that Horizons cannot place around the Moon right now. */
export const UNTRACKED_CRAFT = [
  'CAPSTONE',
  'Lunar relay satellite',
  "Yutu-2 (Chang'e-4)",
  'Pragyan (Chandrayaan-3)',
  'Apollo 17 LRV',
  'Chandrayaan-2 lander',
  'Chandrayaan-3 lander',
  'Chandrayaan-3 orbiter',
  'SLIM',
  'EQUULEUS',
  'Lunar Flashlight',
] as const

const RAD = Math.PI / 180

/** Moon-centred position in km. +X points to 0° lon, +Z to the north pole. */
export function latLonToKm(lat: number, lon: number, altKm = 0): Vec3 {
  const r = MOON_RADIUS_KM + altKm
  const c = Math.cos(lat * RAD)
  return { x: r * c * Math.cos(lon * RAD), y: r * c * Math.sin(lon * RAD), z: r * Math.sin(lat * RAD) }
}

export function kmToLatLon(p: Vec3) {
  const r = Math.hypot(p.x, p.y, p.z) || 1
  return { lat: Math.asin(Math.max(-1, Math.min(1, p.z / r))) / RAD, lon: Math.atan2(p.y, p.x) / RAD, altKm: r - MOON_RADIUS_KM }
}

export function formatLunar(lat: number, lon: number) {
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`
}

export function formatSpace(p: Vec3) {
  const f = (v: number) => Math.round(v).toLocaleString('en-US')
  return `X ${f(p.x)}, Y ${f(p.y)}, Z ${f(p.z)} km`
}

/** Shared clock: the timeline scrubber offsets real UTC. */
export type SimClock = { base: number; started: number }
export const clockMinutes = (c: SimClock) => c.base + (performance.now() - c.started) / 1000
