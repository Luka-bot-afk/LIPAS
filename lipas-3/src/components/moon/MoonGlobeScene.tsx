import { useEffect, useRef, useState } from 'react'
import type { Entity, ImageryLayer } from 'cesium'
import { Cesium } from '../../lib/cesium'
import type { Selection } from '../../adapters/forecast'
import { CraftIcon, hasCraftIcon } from './CraftIcon'
import {
  ALL_CRAFT,
  LUNAR_MOVERS,
  SURFACE_CRAFT,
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

const AXES = [
  { id: 'X', color: '#ff7b7b', dir: { x: 1, y: 0, z: 0 } },
  { id: 'Y', color: '#6fe3a0', dir: { x: 0, y: 1, z: 0 } },
  { id: 'Z', color: '#7cb8ff', dir: { x: 0, y: 0, z: 1 } },
]
const PLANE_HALF = 3000
const AXIS_LABEL = 3450
const along = (d: Vec3, k: number): Vec3 => ({ x: d.x * k, y: d.y * k, z: d.z * k })

type PlaneDef = { id: string; color: string; alpha: number; at: (u: number, v: number) => Vec3 }
const PLANES: PlaneDef[] = [
  { id: 'XY plane', color: '#f2c46d', alpha: 0.16, at: (u, v) => ({ x: u, y: v, z: 0 }) },
  { id: 'XZ plane', color: '#c79bff', alpha: 0.08, at: (u, v) => ({ x: u, y: 0, z: v }) },
]

const ICON_CRAFT = ALL_CRAFT.filter((m) => hasCraftIcon(m.kind))
/** Rovers parked at a landing site are drawn beside that site's icon. */
const ICON_SHIFT = new Map(
  SURFACE_CRAFT.filter((m) => m.kind === 'rover' && SURFACE_CRAFT.some((o) => o.kind === 'lander' && Math.hypot(o.site!.lat - m.site!.lat, o.site!.lon - m.site!.lon) < 0.5)).map((m) => [m.id, 22]),
)

function addGrid(viewer: import('cesium').Viewer) {
  const group = viewer.scene.primitives.add(new Cesium.PrimitiveCollection()) as import('cesium').PrimitiveCollection
  const lines = group.add(new PolylineCollection()) as import('cesium').PolylineCollection
  const mat = (c: string, a: number) => Material.fromType('Color', { color: Color.fromCssColorString(c).withAlpha(a) })
  const H = PLANE_HALF

  for (const p of PLANES) {
    const corners = [p.at(-H, -H), p.at(H, -H), p.at(H, H), p.at(-H, H)].map(toC)
    group.add(
      new Cesium.Primitive({
        geometryInstances: new Cesium.GeometryInstance({
          geometry: new Cesium.PolygonGeometry({
            polygonHierarchy: new Cesium.PolygonHierarchy(corners),
            perPositionHeight: true,
            arcType: ArcType.NONE,
            vertexFormat: Cesium.PerInstanceColorAppearance.FLAT_VERTEX_FORMAT,
          }),
          attributes: { color: Cesium.ColorGeometryInstanceAttribute.fromColor(Color.fromCssColorString(p.color).withAlpha(p.alpha)) },
        }),
        appearance: new Cesium.PerInstanceColorAppearance({ flat: true, translucent: true, closed: false }),
        allowPicking: false,
        asynchronous: false,
      }),
    )
    const inner = mat(p.color, 0.35)
    const edge = mat(p.color, 0.9)
    for (let k = -H; k <= H; k += GRID_STEP_KM) {
      if (k === 0) continue
      const rim = Math.abs(k) === H
      lines.add({ positions: [toC(p.at(k, -H)), toC(p.at(k, H))], width: rim ? 1.5 : 1, material: rim ? edge : inner })
      lines.add({ positions: [toC(p.at(-H, k)), toC(p.at(H, k))], width: rim ? 1.5 : 1, material: rim ? edge : inner })
    }
  }

  for (const a of AXES) {
    lines.add({ positions: [Cartesian3.ZERO, toC(along(a.dir, H + 200))], width: 2.5, material: mat(a.color, 0.95) })
    lines.add({ positions: [Cartesian3.ZERO, toC(along(a.dir, -H))], width: 1.5, material: mat(a.color, 0.4) })
  }

  // Faint equatorial grid that keeps extending outward with the camera.
  const outer = group.add(new PolylineCollection()) as import('cesium').PolylineCollection
  const faint = mat('#1c2430', 1)
  const paint = () => {
    outer.removeAll()
    const E = Math.max(H * 2, (Cartesian3.magnitude(viewer.camera.positionWC) / 1000) * 4)
    const seg = (a: Vec3, b: Vec3) => outer.add({ positions: [toC(a), toC(b)], width: 1, material: faint })
    for (let k = -9000; k <= 9000; k += GRID_STEP_KM * 3) {
      const spans = Math.abs(k) <= H ? [[-E, -H], [H, E]] : [[-E, E]]
      for (const [a, b] of spans) {
        seg({ x: a, y: k, z: 0 }, { x: b, y: k, z: 0 })
        seg({ x: k, y: a, z: 0 }, { x: k, y: b, z: 0 })
      }
    }
  }
  paint()
  viewer.camera.changed.addEventListener(paint)
  viewer.camera.percentageChanged = 0.08
  return group
}

type GridLabel = { text: string; color: string; axis: boolean; at: (cam: Vec3) => Vec3 }
const side = (v: number) => (v < 0 ? -1 : 1)
const GRID_LABELS: GridLabel[] = [
  ...AXES.map((a) => ({ text: `+${a.id}`, color: a.color, axis: true, at: () => along(a.dir, AXIS_LABEL) })),
  ...AXES.map((a) => ({ text: `−${a.id}`, color: a.color, axis: false, at: () => along(a.dir, -PLANE_HALF - 300) })),
  // Plane names sit on the outer corner nearest the viewer.
  { text: PLANES[0].id, color: PLANES[0].color, axis: false, at: (c) => PLANES[0].at(-side(c.x) * 1900, side(c.y) * 2500) },
  { text: PLANES[1].id, color: PLANES[1].color, axis: false, at: (c) => PLANES[1].at(side(c.x) * 2000, side(c.z) * 2600) },
]

function homeView(viewer: import('cesium').Viewer, lon = 10) {
  viewer.camera.lookAtTransform(Matrix4.IDENTITY)
  const canvas = viewer.scene.canvas
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
  viewer.camera.setView({
    destination: Cartesian3.fromDegrees(lon, 24, R * (aspect < 1 ? 8 : 5.6), MOON),
    orientation: { heading: 0, pitch: -CMath.PI_OVER_TWO, roll: 0 },
  })
}

export function MoonGlobeScene({ grid, hazard, simMinutes, clock, pick, showGrid, tracks, onPick }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<import('cesium').Viewer | null>(null)
  const gridRef = useRef<import('cesium').PrimitiveCollection | null>(null)
  const overlay = useRef<HTMLDivElement>(null)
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
        viewFrom: new Cartesian3(0, -250_000, 900_000),
      })
      movers.current.set(m.id, entity)
    }

    // Icons and axis labels are DOM vectors pinned to the scene, so they stay sharp.
    const ray = new Cesium.Ray()
    const visible = (pos: import('cesium').Cartesian3) => {
      const cam = viewer.camera.positionWC
      if (Cartesian3.magnitude(pos) < R + 1000) return Cartesian3.dot(pos, cam) > R * R
      ray.origin = cam
      Cartesian3.normalize(Cartesian3.subtract(pos, cam, ray.direction), ray.direction)
      const hit = IntersectionTests.rayEllipsoid(ray, MOON)
      return !hit || hit.start > Cartesian3.distance(cam, pos)
    }
    const fixed = new Map(SURFACE_CRAFT.map((m) => [m.id, toC(latLonToKm(m.site!.lat, m.site!.lon, 0))]))
    const nodes = Array.from(overlay.current?.children ?? []) as HTMLElement[]
    const dpr = window.devicePixelRatio || 1
    const snap = (v: number) => Math.round(v * dpr) / dpr
    const place = (node: HTMLElement | undefined, pos: import('cesium').Cartesian3 | null, shift = 0) => {
      if (!node) return
      const w = pos && visible(pos) ? Cesium.SceneTransforms.worldToWindowCoordinates(scene, pos) : undefined
      if (!w || w.x < -30 || w.y < -30 || w.x > scene.canvas.clientWidth + 30 || w.y > scene.canvas.clientHeight + 30) {
        if (node.style.visibility !== 'hidden') node.style.visibility = 'hidden'
        return
      }
      node.style.visibility = 'visible'
      node.style.transform = `translate(${snap(w.x + shift)}px, ${snap(w.y)}px) translate(-50%, -50%)`
    }
    const stopOverlay = scene.postRender.addEventListener(() => {
      const cam = toKm(viewer.camera.positionWC)
      GRID_LABELS.forEach((l, i) => place(nodes[i], gridRef.current?.show ? toC(l.at(cam)) : null))
      const t = when()
      ICON_CRAFT.forEach((m, i) => {
        let pos = fixed.get(m.id) ?? null
        if (!pos) {
          const xyz = trackPosition(tracksRef.current.find((tr) => tr.id === m.id), t)
          if (xyz) pos = toC(xyz)
        }
        place(nodes[GRID_LABELS.length + i], pos, ICON_SHIFT.get(m.id))
      })
    })

    homeView(viewer)
    viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(ScreenSpaceEventType.LEFT_DOUBLE_CLICK)

    const handler = new ScreenSpaceEventHandler(scene.canvas)
    handler.setInputAction((e: { position: import('cesium').Cartesian2 }) => {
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
      stopOverlay()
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
      // Keep an oblique view of the axes so X, Y and Z all read clearly.
      const snapped = Math.round((lon - 50 - 40) / 90) * 90 + 40
      homeLon.current = snapped
      homeView(viewer, snapped)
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
    if (pick.kind === 'mover' && pick.mover.site) {
      if (viewer.trackedEntity) viewer.trackedEntity = undefined
      viewer.camera.flyTo({
        destination: Cartesian3.fromDegrees(pick.mover.site.lon, pick.mover.site.lat, R * 0.9, MOON),
        orientation: { heading: 0, pitch: -CMath.PI_OVER_TWO, roll: 0 },
        duration: 1.1,
      })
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
      <div className="moon-overlay" ref={overlay}>
        {GRID_LABELS.map((l) => (
          <span key={l.text} className={`moon-axis-label ${l.axis ? 'axis' : ''}`} style={{ color: l.color }}>
            {l.text}
          </span>
        ))}
        {ICON_CRAFT.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`moon-craft ${m.kind} ${pick?.kind === 'mover' && pick.mover.id === m.id ? 'on' : ''}`}
            data-craft={m.id}
            title={m.name}
            aria-label={m.name}
            onClick={() => onPick({ kind: 'mover', mover: m })}
          >
            <CraftIcon kind={m.kind} size={m.site ? 22 : 28} />
          </button>
        ))}
      </div>
      {error && <div className="moon-globe-error">Cesium globe unavailable: {error}</div>}
    </div>
  )
}
