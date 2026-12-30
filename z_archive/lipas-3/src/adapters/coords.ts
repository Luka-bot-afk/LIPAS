/** Coordinate helpers for Earth / Moon / deep-space contexts. */

export const EARTH_RADIUS_KM = 6371
export const MOON_RADIUS_KM = 1737.4
export const AU_KM = 149597870.7

export type CoordContext = 'earth-orbit' | 'lunar-surface' | 'deep-space' | 'earth-body' | 'moon-body'

export function latLonAltToEcef(lat: number, lon: number, altKm: number, radiusKm = EARTH_RADIUS_KM) {
  const φ = (lat * Math.PI) / 180
  const λ = (lon * Math.PI) / 180
  const r = radiusKm + altKm
  return {
    x: r * Math.cos(φ) * Math.cos(λ),
    y: r * Math.cos(φ) * Math.sin(λ),
    z: r * Math.sin(φ),
  }
}

/** Scene units: 1 unit ≈ Earth radius. */
export function latLonToScene(lat: number, lon: number, altKm: number, radiusUnits = 1, radiusKm = EARTH_RADIUS_KM) {
  const φ = (lat * Math.PI) / 180
  const λ = (lon * Math.PI) / 180
  const r = radiusUnits * (1 + altKm / radiusKm)
  return {
    x: r * Math.cos(φ) * Math.cos(λ),
    y: r * Math.sin(φ),
    z: r * Math.cos(φ) * Math.sin(λ),
  }
}

export function sceneToLatLon(x: number, y: number, z: number, radiusKm = EARTH_RADIUS_KM) {
  const r = Math.sqrt(x * x + y * y + z * z) || 1
  const lat = (Math.asin(y / r) * 180) / Math.PI
  const lon = (Math.atan2(z, x) * 180) / Math.PI
  const altKm = (r - 1) * radiusKm
  return { lat, lon, altKm, r }
}

export function formatLatLon(lat: number, lon: number, digits = 2) {
  const ns = lat >= 0 ? 'N' : 'S'
  const ew = lon >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(digits)}°${ns}  ${Math.abs(lon).toFixed(digits)}°${ew}`
}

export function formatXyz(x: number, y: number, z: number, unit = 'km') {
  return `X ${x.toFixed(1)}  Y ${y.toFixed(1)}  Z ${z.toFixed(1)} ${unit}`
}

export function parseSearchQuery(q: string): {
  kind: 'text' | 'latlon' | 'xyz'
  lat?: number
  lon?: number
  alt?: number
  x?: number
  y?: number
  z?: number
  text?: string
} {
  const s = q.trim()
  const xyz = s.match(/^([+-]?\d+(?:\.\d+)?)\s*[,\s]\s*([+-]?\d+(?:\.\d+)?)\s*[,\s]\s*([+-]?\d+(?:\.\d+)?)(?:\s*(?:km|xyz))?$/i)
  if (xyz && Math.abs(Number(xyz[1])) > 90) {
    return { kind: 'xyz', x: Number(xyz[1]), y: Number(xyz[2]), z: Number(xyz[3]) }
  }
  const ll = s.match(/^([+-]?\d+(?:\.\d+)?)\s*[,\s]\s*([+-]?\d+(?:\.\d+)?)(?:\s*[,\s]\s*([+-]?\d+(?:\.\d+)?))?/)
  if (ll) {
    const lat = Number(ll[1])
    const lon = Number(ll[2])
    if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      return { kind: 'latlon', lat, lon, alt: ll[3] != null ? Number(ll[3]) : 0 }
    }
  }
  return { kind: 'text', text: s }
}
