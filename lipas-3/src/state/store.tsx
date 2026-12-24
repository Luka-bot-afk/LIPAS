import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { buildForecast, type ForecastBundle, type Selection } from '../adapters/forecast'
import { LUNAR_SITES } from '../data/lunarSites'

export type FocusBody = 'system' | 'earth' | 'moon'
export type HazardLayerId =
  | 'solar_wind'
  | 'geomagnetic'
  | 'particles'
  | 'radiation'
  | 'solar_storms'
  | 'micrometeorites'
  | 'temperature'
  | 'dust'
  | 'moonquakes'

export type SatelliteRecord = {
  id: string
  norad: string
  name: string
  type: string
  inclination?: number
  meanMotion?: number
  raan?: number
  argp?: number
  meanAnomaly?: number
  eccentricity?: number
  period_min?: number
  alt_km?: number
  epoch?: string
  source?: string
}

export type DataStatus = {
  catalog: 'loading' | 'demo' | 'live-subset' | 'error'
  catalogCount: number
  indexCount: number
  label: string
}

type Store = {
  selection: Selection | null
  forecast: ForecastBundle | null
  focus: FocusBody
  followSatellite: boolean
  simTime: number
  playing: boolean
  speed: number
  timeMode: 'historical' | 'now' | 'forecast'
  layers: Record<HazardLayerId, boolean>
  satellites: SatelliteRecord[]
  searchIndex: { id: string; norad: string; name: string }[]
  dataStatus: DataStatus
  panel: 'none' | 'compare' | 'settings'
  compareWith: Selection | null
  legendOpen: boolean
  filtersOpen: boolean
  detailSplit: boolean
  setLegendOpen: (v: boolean) => void
  setFiltersOpen: (v: boolean) => void
  setDetailSplit: (v: boolean) => void
  setSelection: (s: Selection | null) => void
  setFocus: (f: FocusBody) => void
  setFollowSatellite: (v: boolean) => void
  setSimTime: (t: number) => void
  setPlaying: (v: boolean) => void
  setSpeed: (v: number) => void
  setTimeMode: (m: 'historical' | 'now' | 'forecast') => void
  toggleLayer: (id: HazardLayerId) => void
  setPanel: (p: Store['panel']) => void
  setCompareWith: (s: Selection | null) => void
  teleportRequest: { key: number; target: Selection; focus?: FocusBody } | null
  requestTeleport: (target: Selection, focus?: FocusBody) => void
}

const DEFAULT_LAYERS: Record<HazardLayerId, boolean> = {
  solar_wind: false,
  geomagnetic: false,
  particles: false,
  radiation: true,
  solar_storms: true,
  micrometeorites: true,
  temperature: false,
  dust: true,
  moonquakes: false,
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<Selection | null>(null)
  const [focus, setFocus] = useState<FocusBody>('system')
  const [followSatellite, setFollowSatellite] = useState(false)
  const [simTime, setSimTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [timeMode, setTimeMode] = useState<'historical' | 'now' | 'forecast'>('now')
  const [layers, setLayers] = useState(DEFAULT_LAYERS)
  const [satellites, setSatellites] = useState<SatelliteRecord[]>([])
  const [searchIndex, setSearchIndex] = useState<{ id: string; norad: string; name: string }[]>([])
  const [dataStatus, setDataStatus] = useState<DataStatus>({
    catalog: 'loading',
    catalogCount: 0,
    indexCount: 0,
    label: 'Loading catalog…',
  })
  const [panel, setPanel] = useState<Store['panel']>('none')
  const [compareWith, setCompareWith] = useState<Selection | null>(null)
  const [legendOpen, setLegendOpen] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [detailSplit, setDetailSplit] = useState(false)
  const [teleportRequest, setTeleportRequest] = useState<Store['teleportRequest']>(null)
  const tick = useRef(0)

  const forecast = useMemo(
    () => (selection ? buildForecast(selection, simTime) : null),
    [selection, simTime],
  )

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const base = import.meta.env.BASE_URL
        const [catRes, idxRes] = await Promise.all([
          fetch(`${base}data/satellites-demo.json`),
          fetch(`${base}data/satellite-index.json`),
        ])
        const cat = await catRes.json()
        const idx = await idxRes.json()
        if (cancelled) return
        setSatellites(cat.items || [])
        setSearchIndex(idx.items || [])
        setDataStatus({
          catalog: 'demo',
          catalogCount: (cat.items || []).length,
          indexCount: (idx.items || []).length,
          label: `Demo scene ${cat.count ?? 0} sats · search index ${idx.count ?? 0} (CelesTrak subset)`,
        })
      } catch {
        if (cancelled) return
        setDataStatus({
          catalog: 'error',
          catalogCount: 0,
          indexCount: 0,
          label: 'Catalog load failed — using empty set',
        })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setSimTime((t) => {
        const next = t + 0.05 * speed
        if (next > 48) {
          setTimeMode('forecast')
          return next % 72
        }
        if (next > 24) setTimeMode('forecast')
        else setTimeMode('now')
        return next
      })
    }, 50)
    return () => clearInterval(id)
  }, [playing, speed])

  const toggleLayer = useCallback((id: HazardLayerId) => {
    setLayers((prev) => ({ ...prev, [id]: !prev[id] }))
  }, [])

  const requestTeleport = useCallback((target: Selection, focusBody?: FocusBody) => {
    tick.current += 1
    setSelection(target)
    setLegendOpen(false)
    setFiltersOpen(false)
    setDetailSplit(true)
    if (focusBody) setFocus(focusBody)
    else if (target.body === 'moon' || target.kind === 'lunar-site' || target.kind === 'moon') setFocus('moon')
    else if (target.kind === 'earth' || target.kind === 'satellite' || target.body === 'earth') setFocus('earth')
    setTeleportRequest({ key: tick.current, target, focus: focusBody })
  }, [])

  const setSelectionWrapped = useCallback((s: Selection | null) => {
    if (s) {
      setLegendOpen(false)
      setFiltersOpen(false)
      setDetailSplit(true)
    } else setDetailSplit(false)
    setSelection(s)
  }, [])

  const value: Store = {
    selection,
    forecast,
    focus,
    followSatellite,
    simTime,
    playing,
    speed,
    timeMode,
    layers,
    satellites,
    searchIndex,
    dataStatus,
    panel,
    compareWith,
    legendOpen,
    filtersOpen,
    detailSplit,
    setLegendOpen,
    setFiltersOpen,
    setDetailSplit,
    setSelection: setSelectionWrapped,
    setFocus,
    setFollowSatellite,
    setSimTime,
    setPlaying,
    setSpeed,
    setTimeMode,
    toggleLayer,
    setPanel,
    setCompareWith,
    teleportRequest,
    requestTeleport,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore outside provider')
  return v
}

export function siteSelection(id: string): Selection | null {
  const s = LUNAR_SITES.find((x) => x.id === id)
  if (!s) return null
  return {
    id: s.id,
    kind: 'lunar-site',
    name: s.name,
    lat: s.lat,
    lon: s.lon,
    altKm: 0,
    body: 'moon',
    meta: { terrain: s.terrain, note: s.note },
  }
}
