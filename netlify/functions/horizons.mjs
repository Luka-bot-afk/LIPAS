/**
 * Proxies JPL Horizons Moon-fixed vectors for craft the globe can track.
 * Does not invent positions when Horizons has no current ephemeris.
 */
const CRAFT = [
  { id: 'lro', name: 'Lunar Reconnaissance Orbiter', kind: 'orbiter', horizonsId: '-85' },
  { id: 'chandrayaan2', name: 'Chandrayaan-2 orbiter', kind: 'orbiter', horizonsId: '-152' },
  { id: 'danuri', name: 'Danuri (KPLO)', kind: 'orbiter', horizonsId: '-155' },
  { id: 'artemis-p1', name: 'THEMIS-B (ARTEMIS P1)', kind: 'satellite', horizonsId: '-192' },
  { id: 'artemis-p2', name: 'THEMIS-C (ARTEMIS P2)', kind: 'satellite', horizonsId: '-193' },
]

function stamp(date) {
  const p = (n) => String(n).padStart(2, '0')
  return `${date.getUTCFullYear()}-${p(date.getUTCMonth() + 1)}-${p(date.getUTCDate())} ${p(date.getUTCHours())}:${p(date.getUTCMinutes())}`
}

function parseVectors(text) {
  const start = text.indexOf('$$SOE')
  const end = text.indexOf('$$EOE')
  if (start < 0 || end < 0) return []
  const samples = []
  for (const line of text.slice(start + 5, end).split('\n')) {
    const parts = line.split(',').map((s) => s.trim()).filter(Boolean)
    if (parts.length < 5) continue
    const months = { Jan:0, Feb:1, Mar:2, Apr:3, May:4, Jun:5, Jul:6, Aug:7, Sep:8, Oct:9, Nov:10, Dec:11 }
    const m = parts[1].match(/(\d{4})-([A-Za-z]{3})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/)
    const t = m ? Date.UTC(+m[1], months[m[2]], +m[3], +m[4], +m[5], Math.floor(+m[6])) : NaN
    const x = Number(parts[2])
    const y = Number(parts[3])
    const z = Number(parts[4])
    if (!Number.isFinite(t) || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) continue
    samples.push({ t, x, y, z })
  }
  return samples
}

async function fetchTrack(craft, start, stop) {
  const params = new URLSearchParams({
    format: 'text',
    COMMAND: `'${craft.horizonsId}'`,
    EPHEM_TYPE: 'VECTORS',
    CENTER: '500@301',
    START_TIME: stamp(start),
    STOP_TIME: stamp(stop),
    STEP_SIZE: '2 m',
    VEC_TABLE: '1',
    REF_PLANE: 'BODY',
    OUT_UNITS: 'KM-S',
    CSV_FORMAT: 'YES',
  })
  const res = await fetch(`https://ssd.jpl.nasa.gov/api/horizons.api?${params}`, {
    headers: { 'User-Agent': 'LIPAS-craft-track' },
  })
  const text = await res.text()
  const samples = parseVectors(text)
  if (!samples.length) return { missing: { id: craft.id, name: craft.name, reason: 'Horizons has no current Moon ephemeris' } }
  return {
    track: {
      id: craft.id,
      name: craft.name,
      kind: craft.kind,
      source: `JPL Horizons ${craft.horizonsId}`,
      samples,
    },
  }
}

export async function handler() {
  const start = new Date(Date.now() - 30 * 60_000)
  const stop = new Date(Date.now() + 26 * 3600_000)
  const tracks = []
  const missing = []
  for (const craft of CRAFT) {
    try {
      const result = await fetchTrack(craft, start, stop)
      if (result.track) tracks.push(result.track)
      else missing.push(result.missing)
    } catch (e) {
      missing.push({ id: craft.id, name: craft.name, reason: e instanceof Error ? e.message : 'Horizons request failed' })
    }
  }
  return {
    statusCode: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'access-control-allow-origin': '*',
      'cache-control': 'public, max-age=60',
    },
    body: JSON.stringify({ source: 'JPL Horizons', frame: 'Moon body-fixed', tracks, missing }),
  }
}
