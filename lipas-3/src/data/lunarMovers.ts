export type LunarOrbiter = {
  id: string
  name: string
  altKm: number
  inclinationDeg: number
  raanDeg: number
  periodMin: number
  phase0: number
}

/** Demo lunar orbiters — positions advance with mission timeline hours. */
export const LUNAR_ORBITERS: LunarOrbiter[] = [
  { id: 'lro', name: 'Lunar Reconnaissance Orbiter', altKm: 50, inclinationDeg: 89.2, raanDeg: 12, periodMin: 113, phase0: 0.2 },
  { id: 'capstone', name: 'CAPSTONE', altKm: 3430, inclinationDeg: 7.4, raanDeg: 210, periodMin: 420, phase0: 1.1 },
  { id: 'artemis-p', name: 'Artemis P-Orbit (NRHO demo)', altKm: 75000, inclinationDeg: 55, raanDeg: 88, periodMin: 7680, phase0: 2.4 },
  { id: 'slim-orb', name: 'SLIM relay demo', altKm: 600, inclinationDeg: 74, raanDeg: 44, periodMin: 680, phase0: 0.7 },
]

export type LunarRover = {
  id: string
  name: string
  /** Waypoints in degrees; rover interpolates along the path over 48 h sim window. */
  waypoints: { lat: number; lon: number }[]
}

export const LUNAR_ROVERS: LunarRover[] = [
  {
    id: 'yutu-2',
    name: "Yutu-2 (Chang'e-4)",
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
    waypoints: [
      { lat: -69.37, lon: 32.32 },
      { lat: -69.36, lon: 32.38 },
      { lat: -69.35, lon: 32.44 },
    ],
  },
  {
    id: 'apollo17-lrv',
    name: 'Apollo 17 LRV traverse',
    waypoints: [
      { lat: 20.19, lon: 30.77 },
      { lat: 20.18, lon: 30.79 },
      { lat: 20.17, lon: 30.82 },
      { lat: 20.16, lon: 30.85 },
    ],
  },
]