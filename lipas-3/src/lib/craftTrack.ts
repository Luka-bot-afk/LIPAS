import { LUNAR_MOVERS, type LunarMover, type Vec3 } from '../data/lunarMovers'

export type TrackSample = { t: number; x: number; y: number; z: number }

export type CraftTrack = {
  id: string
  name: string
  kind: LunarMover['kind']
  source: string
  samples: TrackSample[]
}

export type CraftTrackResult = {
  tracks: CraftTrack[]
  missing: { id: string; name: string; reason: string }[]
}

const TRACK_URLS = [
  `${import.meta.env.BASE_URL}api/craft-track`,
  '/.netlify/functions/horizons',
  'https://lipas.netlify.app/.netlify/functions/horizons',
]

export async function loadCraftTracks(): Promise<CraftTrackResult> {
  let last = 'Craft tracking unavailable'
  for (const url of TRACK_URLS) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(25000) })
      if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) continue
      const body = (await res.json()) as CraftTrackResult
      if (Array.isArray(body.tracks)) return { tracks: body.tracks, missing: body.missing ?? [] }
    } catch (e) {
      last = e instanceof Error ? e.message : last
    }
  }
  return {
    tracks: [],
    missing: LUNAR_MOVERS.map((m) => ({ id: m.id, name: m.name, reason: last })),
  }
}

export function trackPosition(track: CraftTrack | undefined, whenMs: number): Vec3 | null {
  const samples = track?.samples
  if (!samples?.length) return null
  if (whenMs <= samples[0].t) return { x: samples[0].x, y: samples[0].y, z: samples[0].z }
  const last = samples[samples.length - 1]
  if (whenMs >= last.t) return { x: last.x, y: last.y, z: last.z }
  let i = 1
  while (i < samples.length && samples[i].t < whenMs) i++
  const a = samples[i - 1]
  const b = samples[i]
  const f = (whenMs - a.t) / Math.max(1, b.t - a.t)
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f }
}
