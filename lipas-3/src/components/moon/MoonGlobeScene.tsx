import { useEffect, useRef, useState } from 'react'
import type { Entity, ImageryLayer } from 'cesium'
import { Cesium } from '../../lib/cesium'
import type { Selection } from '../../adapters/forecast'
import { LUNAR_SITES } from '../../data/lunarSites'
import {
  LUNAR_MOVERS,
  MOON_RADIUS_KM,
  clockMinutes,
  formatLunar,
  formatSpace,
  kmToLatLon,
  latLonToKm,
  type LunarMover,
  type SimClock,
  type Vec3,
} from '../../data/lunarMovers'
import { trackPosition, type CraftTrack } from '../../lib/craftTrack'
import { frameFor, paintHazard, type HazardGrid, type MoonHazardId } from '../../lib/moonHazardField'

const {
  ArcType,
  CallbackPositionProperty,
  Cartesian3,
  Color,
  Ellipsoid,
  EllipsoidTerrainProvider,
  GeographicProjection,
  GeographicTilingScheme,
  IntersectionTests,
  Math: CMath,
  Matrix4,
  Plane,
  PolylineCollection,
  Material,
  Rectangle,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  SingleTileImageryProvider,
  UrlTemplateImageryProvider,
  Viewer,
} = Cesium

const R = MOON_RADIUS_KM * 1000
const MOON = new Ellipsoid(R, R, R)
const GRID_STEP_KM = 1000
const TREK = 'https://trek.nasa.gov/tiles/Moon/EQ/LRO_WAC_Mosaic_Global_303ppd_v02/1.0.0/default/default028mm/{z}/{y}/{x}.jpg'
const FALLBACK_TEX = 'https://threejs.org/examples/textures/planets/moon_1024.jpg'

const toC = (p: Vec3) => new Cartesian3(p.x * 1000, p.y * 1000, p.z * 1000)
const toKm = (c: import('cesium').Cartesian3): Vec3 => ({ x: c.x / 1000, y: c.y / 1000, z: c.z / 1000 })

export type MoonPick =
  | { kind: 'surface'; lat: number; lon: number; name: string }
  | { kind: 'space'; xyz: Vec3; name: string }
  | { kind: 'mover'; mover: LunarMover }

type Props = {
  grid: HazardGrid | null
  hazard: MoonHazardId | null
  simMinutes: number
  clock: SimClock
  pick: MoonPick | null
  showGrid: boolean
  tracks: CraftTrack[]
  onPick: (pick: MoonPick) => void
}

export function pickToSelection(pick: MoonPick): Selection {
  if (pick.kind === 'surface') {
    return { id: `pt-${pick.lat.toFixed(3)}-${pick.lon.toFixed(3)}`, kind: 'point', name: pick.name, lat: pick.lat, lon: pick.lon, altKm: 0, body: 'moon' }
  }
  if (pick.kind === 'space') {
    const ll = kmToLatLon(pick.xyz)
    return { id: `sp-${pick.name}`, kind: 'point', name: pick.name, ...ll, xyzKm: pick.xyz, body: 'moon', meta: { space: 1 } }
  }
  return { id: pick.mover.id, kind: 'satellite', name: pick.mover.name, lat: 0, lon: 0, altKm: 0, body: 'moon' }
}

function craftIcon(kind: LunarMover['kind']) {
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 32
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 32, 32)
  ctx.fillStyle = 'rgba(6, 10, 16, 0.72)'
  ctx.beginPath()
  ctx.arc(16, 16, 14, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#f4f7fb'
  ctx.fillStyle = '#f4f7fb'
  ctx.lineWidth = 1.6
  if (kind === 'rover') {
    ctx.strokeRect(8, 12, 16, 8)
    ctx.beginPath()
    ctx.arc(12, 23, 2.4, 0, Math.PI * 2)
    ctx.arc(20, 23, 2.4, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(16, 12)
    ctx.lineTo(16, 7)
    ctx.lineTo(21, 7)
    ctx.stroke()
  } else if (kind === 'lander') {
    ctx.beginPath()
    ctx.moveTo(16, 6)
    ctx.lineTo(24, 18)
    ctx.lineTo(8, 18)
    ctx.closePath()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(10, 18)
    ctx.lineTo(7, 25)
    ctx.moveTo(22, 18)
    ctx.lineTo(25, 25)
    ctx.stroke()
  } else {
    ctx.fillRect(13, 12, 6, 8)
    ctx.fillRect(3, 13, 9, 6)
    ctx.fillRect(20, 13, 9, 6)
    ctx.beginPath()
    ctx.moveTo(16, 12)
    ctx.lineTo(16, 6)
    ctx.stroke()
  }
  return canvas
}

function addGrid(viewer: import('cesium').Viewer) {
  const lines = viewer.scene.primitives.add(new PolylineCollection()) as import('cesium').PolylineCollection
  const faint = Material.fromType('Color', { color: Color.fromCssColorString('#9fb4cc').withAlpha(0.08) })
  const plane = Material.fromType('Color', { color: Color.fromCssColorString('#b8c8dc').withAlpha(0.16) })
  const paint = () => {
    lines.removeAll()
    const distKm = Cartesian3.magnitude(viewer.camera.positionWC) / 1000
    const half = 4
    const E = Math.max(half * GRID_STEP_KM, distKm * 4)
    const seg = (a: Vec3, b: Vec3, material: import('cesium').Material, width = 1) =>
      lines.add({ positions: [toC(a), toC(b)], width, material })
    for (let i = -half; i <= half; i++) {
      for (let j = -half; j <= half; j++) {
        const u = i * GRID_STEP_KM
        const v = j * GRID_STEP_KM
        const onPlane = i === 0 || j === 0
        if (!onPlane && (i % 2 !== 0 || j % 2 !== 0)) continue
        const m = onPlane ? plane : faint
        seg({ x: -E, y: u, z: v }, { x: E, y: u, z: v }, m)
        seg({ x: u, y: -E, z: v }, { x: u, y: E, z: v }, m)
        seg({ x: u, y: v, z: -E }, { x: u, y: v, z: E }, m)
      }
    }
    const axis = (c: string) => Material.fromType('Color', { color: Color.fromCssColorString(c).withAlpha(0.7) })
    seg({ x: 0, y: 0, z: 0 }, { x: E, y: 0, z: 0 }, axis('#ef8a8a'), 1.5)
    seg({ x: 0, y: 0, z: 0 }, { x: 0, y: E, z: 0 }, axis('#8ad6a8'), 1.5)
    seg({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: E }, axis('#8ab4ef'), 1.5)
  }
  paint()
  viewer.camera.changed.addEventListener(paint)
  viewer.camera.percentageChanged = 0.08
  return lines
}

function homeView(viewer: import('cesium').Viewer, lon = 10) {
  viewer.camera.lookAtTransform(Matrix4.IDENTITY)
  viewer.camera.setView({
    destination: Cartesian3.fromDegrees(lon, 12, R * 3.6, MOON),
    orientation: { heading: 0, pitch: -CMath.PI_OVER_TWO, roll: 0 },
  })
}

export function MoonGlobeScene({ grid, hazard, simMinutes, clock, pick, showGrid, tracks, onPick }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<import('cesium').Viewer | null>(null)
  const gridRef = useRef<import('cesium').PolylineCollection | null>(null)
  const layerRef = useRef<ImageryLayer | null>(null)
  const markerRef = useRef<Entity | null>(null)
  const movers = useRef(new Map<string, Entity>())
  const clockRef = useRef(clock)
  const tracksRef = useRef(tracks)
  const onPickRef = useRef(onPick)
  const homeLon = useRef<number | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    onPickRef.current = onPick
  }, [onPick])

  useEffect(() => {
    clockRef.current = clock
  }, [clock])

  useEffect(() => {
    tracksRef.current = tracks
  }, [tracks])

  useEffect(() => {
    const el = host.current
    if (!el) return
    Ellipsoid.default = MOON
    let viewer: import('cesium').Viewer
    try {
      viewer = new Viewer(el, {
        ellipsoid: MOON,
        terrainProvider: new EllipsoidTerrainProvider({ ellipsoid: MOON }),
        mapProjection: new GeographicProjection(MOON),
        baseLayer: false,
        baseLayerPicker: false,
        geocoder: false,
        homeButton: false,
        sceneModePicker: false,
        navigationHelpButton: false,
        animation: false,
        timeline: false,
        fullscreenButton: false,
        infoBox: false,
        selectionIndicator: false,
        skyAtmosphere: false,
        orderIndependentTranslucency: false,
      })
    } catch (e) {
      queueMicrotask(() => setError(e instanceof Error ? e.message : 'Cesium could not start'))
      return
    }
    viewerRef.current = viewer
    const scene = viewer.scene
    scene.backgroundColor = Color.fromCssColorString('#03050a')
    if (scene.sun) scene.sun.show = false
    if (scene.moon) scene.moon.show = false
    scene.globe.baseColor = Color.fromCssColorString('#5a5d63')
    scene.globe.enableLighting = false
    scene.globe.showGroundAtmosphere = false
    scene.globe.depthTestAgainstTerrain = true
    scene.fog.enabled = false
    const ctl = scene.screenSpaceCameraController
    ctl.minimumZoomDistance = 20_000
    ctl.maximumZoomDistance = R * 14

    void SingleTileImageryProvider.fromUrl(FALLBACK_TEX, { rectangle: Rectangle.MAX_VALUE, ellipsoid: MOON })
      .then((p) => {
        if (!viewer.isDestroyed()) viewer.imageryLayers.addImageryProvider(p, 0)
      })
      .catch(() => undefined)
    viewer.imageryLayers.addImageryProvider(
      new UrlTemplateImageryProvider({
        url: TREK,
        tilingScheme: new GeographicTilingScheme({ ellipsoid: MOON }),
        maximumLevel: 6,
        credit: 'NASA LRO WAC',
      }),
    )

    gridRef.current = addGrid(viewer)

    const when = () => Date.now() + clockMinutes(clockRef.current) * 60_000
    for (const m of LUNAR_MOVERS) {
      const entity = viewer.entities.add({
        id: `mover:${m.id}`,
        position: new CallbackPositionProperty(() => {
          const xyz = trackPosition(tracksRef.current.find((t) => t.id === m.id), when())
          return xyz ? toC(xyz) : undefined
        }, false),
        billboard: {
          image: craftIcon(m.kind),
          width: 26,
          height: 26,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        viewFrom: new Cartesian3(0, -250_000, 900_000),
      })
      movers.current.set(m.id, entity)
    }
    for (const s of LUNAR_SITES) {
      viewer.entities.add({
        id: `site:${s.id}`,
        position: Cartesian3.fromDegrees(s.lon, s.lat, 500, MOON),
        point: { pixelSize: 5, color: Color.WHITE.withAlpha(0.85), outlineColor: Color.BLACK.withAlpha(0.6), outlineWidth: 1 },
      })
    }

    homeView(viewer)
    viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(ScreenSpaceEventType.LEFT_DOUBLE_CLICK)

    const handler = new ScreenSpaceEventHandler(scene.canvas)
    handler.setInputAction((e: { position: import('cesium').Cartesian2 }) => {
      const picked = scene.pick(e.position)
      const id = typeof picked?.id?.id === 'string' ? (picked.id.id as string) : ''
      if (id.startsWith('mover:')) {
        const mover = LUNAR_MOVERS.find((m) => m.id === id.slice(6))
        if (mover) return onPickRef.current({ kind: 'mover', mover })
      }
      if (id.startsWith('site:')) {
        const s = LUNAR_SITES.find((x) => x.id === id.slice(5))
        if (s) return onPickRef.current({ kind: 'surface', lat: s.lat, lon: s.lon, name: `${s.name} · ${formatLunar(s.lat, s.lon)}` })
      }
      const ray = viewer.camera.getPickRay(e.position)
      if (!ray) return
      const hit = IntersectionTests.rayEllipsoid(ray, MOON)
      if (hit) {
        const p = Cartesian3.add(ray.origin, Cartesian3.multiplyByScalar(ray.direction, hit.start, new Cartesian3()), new Cartesian3())
        const c = MOON.cartesianToCartographic(p)
        const lat = CMath.toDegrees(c.latitude)
        const lon = CMath.toDegrees(c.longitude)
        return onPickRef.current({ kind: 'surface', lat, lon, name: `Lunar point ${formatLunar(lat, lon)}` })
      }
      // Space pick: the point on the camera-facing plane through the Moon's centre.
      const normal = Cartesian3.negate(viewer.camera.directionWC, new Cartesian3())
      const p = IntersectionTests.rayPlane(ray, Plane.fromPointNormal(Cartesian3.ZERO, normal))
      if (!p) return
      const xyz = toKm(p)
      onPickRef.current({ kind: 'space', xyz, name: `Space point ${formatSpace(xyz)}` })
    }, ScreenSpaceEventType.LEFT_CLICK)

    const moverMap = movers.current
    return () => {
      handler.destroy()
      viewer.destroy()
      viewerRef.current = null
      gridRef.current = null
      layerRef.current = null
      markerRef.current = null
      moverMap.clear()
    }
  }, [])

  useEffect(() => {
    if (gridRef.current) gridRef.current.show = showGrid
  }, [showGrid])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    for (const track of tracks) {
      const entity = movers.current.get(track.id)
      if (!entity || entity.polyline || track.samples.length < 2) continue
      entity.polyline = {
        positions: track.samples.map((s) => toC(s)),
        width: 1,
        material: Color.fromCssColorString('#9fd4ff').withAlpha(0.45),
        arcType: ArcType.NONE,
      } as never
    }
  }, [tracks])

  const frameTime = grid ? frameFor(grid, simMinutes).local_time : -1
  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer || !grid) return
    if (homeLon.current == null) {
      // Start with the strongest part of the first layer in view.
      const field = grid.frames[0].fields[hazard ?? 'radiation']
      let best = -Infinity
      let lon = 10
      field?.forEach((row) => row.forEach((v, j) => { if (v > best) { best = v; lon = grid.lons[j] } }))
      homeLon.current = lon - 50
      homeView(viewer, homeLon.current)
    }
    if (!hazard) {
      if (layerRef.current) {
        viewer.imageryLayers.remove(layerRef.current, true)
        layerRef.current = null
      }
      return
    }
    const canvas = paintHazard(grid, hazard, frameTime * 60)
    if (!canvas) return
    let stale = false
    void SingleTileImageryProvider.fromUrl(canvas.toDataURL('image/png'), { rectangle: Rectangle.MAX_VALUE, ellipsoid: MOON }).then((p) => {
      if (stale || viewer.isDestroyed()) return
      const layer = viewer.imageryLayers.addImageryProvider(p)
      layer.alpha = 0.82
      if (layerRef.current) viewer.imageryLayers.remove(layerRef.current, true)
      layerRef.current = layer
    })
    return () => {
      stale = true
    }
  }, [grid, hazard, frameTime])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    if (markerRef.current) {
      viewer.entities.remove(markerRef.current)
      markerRef.current = null
    }
    if (!pick) {
      if (viewer.trackedEntity) {
        viewer.trackedEntity = undefined
        homeView(viewer, homeLon.current ?? 10)
      }
      return
    }
    if (pick.kind === 'mover') {
      const entity = movers.current.get(pick.mover.id)
      if (!entity) return
      viewer.trackedEntity = entity
      return
    }
    if (viewer.trackedEntity) viewer.trackedEntity = undefined
    const pos = pick.kind === 'surface' ? toC(latLonToKm(pick.lat, pick.lon, 1)) : toC(pick.xyz)
    markerRef.current = viewer.entities.add({
      position: pos,
      point: { pixelSize: 10, color: Color.fromCssColorString('#e4c27a'), outlineColor: Color.BLACK, outlineWidth: 2, disableDepthTestDistance: Number.POSITIVE_INFINITY },
    })
    if (pick.kind === 'surface') {
      viewer.camera.flyTo({
        destination: Cartesian3.fromDegrees(pick.lon, pick.lat, R * 0.9, MOON),
        orientation: { heading: 0, pitch: -CMath.PI_OVER_TWO, roll: 0 },
        duration: 1.1,
      })
    }
  }, [pick])

  return (
    <div className="moon-globe-canvas" ref={host} data-globe="cesium">
      {error && <div className="moon-globe-error">Cesium globe unavailable: {error}</div>}
    </div>
  )
}
