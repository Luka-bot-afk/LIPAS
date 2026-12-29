export const MOON_RADIUS_KM = 1737.4

export type Vec3 = { x: number; y: number; z: number }

export type CraftKind = 'orbiter' | 'satellite' | 'rover' | 'lander'

export type LunarMover = {
  id: string
  name: string
  kind: CraftKind
  /** JPL Horizons spacecraft id. Positions come from that ephemeris. */
  horizonsId?: string
  /** Fixed surface coordinate for rovers and landing sites. */
  site?: { lat: number; lon: number }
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

const rover = (id: string, name: string, lat: number, lon: number, image?: string): LunarMover => ({ id, name, kind: 'rover', site: { lat, lon }, image })
const lander = (id: string, name: string, lat: number, lon: number): LunarMover => ({ id, name, kind: 'lander', site: { lat, lon } })

/**
 * Stationary rovers and landing sites at published coordinates (LIPAS catalogue and NASA NSSDCA).
 * Yutu-2, Pragyan and the Apollo 17 LRV sit at their mission's landing coordinate.
 */
export const SURFACE_CRAFT: LunarMover[] = [
  rover('yutu-2', "Yutu-2 (Chang'e-4)", -45.4446, 177.5991, 'craft/yutu-2.jpg'),
  rover('pragyan', 'Pragyan (Chandrayaan-3)', -69.373, 32.319, 'craft/pragyan.jpg'),
  rover('apollo17-lrv', 'Apollo 17 LRV', 20.1908, 30.77168, 'craft/apollo17-lrv.jpg'),
  rover('lunokhod-1', 'Lunokhod 1 (Luna 17)', 38.315, -35.0081),
  rover('lunokhod-2', 'Lunokhod 2 (Luna 21)', 25.8323, 30.9222),
  lander('apollo11', 'Apollo 11', 0.67408, 23.47297),
  lander('apollo12', 'Apollo 12', -3.01381, -23.42155),
  lander('apollo14', 'Apollo 14', -3.6453, -17.47136),
  lander('apollo15', 'Apollo 15', 26.13224, 3.634),
  lander('apollo16', 'Apollo 16', -8.97341, 15.49859),
  lander('apollo17', 'Apollo 17', 20.1908, 30.77168),
  lander('change3', "Chang'e-3", 44.12, -19.51),
  lander('change4', "Chang'e-4", -45.4446, 177.5991),
  lander('change5', "Chang'e-5", 43.0576, -51.9161),
  lander('change6', "Chang'e-6", -41.6385, -153.9852),
  lander('chandrayaan3', 'Chandrayaan-3 (Vikram)', -69.373, 32.319),
  lander('slim', 'SLIM', -13.316, 25.251),
]

export const ALL_CRAFT: LunarMover[] = [...LUNAR_MOVERS, ...SURFACE_CRAFT]

/** Craft considered earlier that have no current Horizons track or landing coordinate. */
export const UNTRACKED_CRAFT = [
  'CAPSTONE',
  'Lunar relay satellite',
  'Chandrayaan-2 lander',
  'Chandrayaan-3 orbiter',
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
