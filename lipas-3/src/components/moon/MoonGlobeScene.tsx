import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, Line, Stars } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { latLonToScene } from '../../adapters/coords'
import type { Selection } from '../../adapters/forecast'
import { LUNAR_SITES } from '../../data/lunarSites'
import { LUNAR_ORBITERS, LUNAR_ROVERS, type LunarOrbiter, type LunarRover } from '../../data/lunarMovers'
import { buildContourSegments, buildHazardCanvas, contourLevels, hazardScalar, layerUnit } from '../../lib/moonHazardField'
import { useStore, type HazardLayerId } from '../../state/store'

const MOON_TEX = 'https://threejs.org/examples/textures/planets/moon_1024.jpg'
const MOON_R = 1
const MOON_KM = 1737.4

function useTextureSafe(url: string) {
  return useMemo(() => {
    const loader = new THREE.TextureLoader()
    const t = loader.load(url)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [url])
}

function lunarOrbitPosition(orb: LunarOrbiter, tHours: number, moonR = MOON_R) {
  const n = (2 * Math.PI) / (orb.periodMin * 60)
  const ang = orb.phase0 + n * tHours * 3600
  const r = moonR * (1 + orb.altKm / MOON_KM)
  const i = (orb.inclinationDeg * Math.PI) / 180
  const raan = (orb.raanDeg * Math.PI) / 180
  const xo = r * Math.cos(ang)
  const yo = r * Math.sin(ang)
  const cosR = Math.cos(raan)
  const sinR = Math.sin(raan)
  const cosI = Math.cos(i)
  const sinI = Math.sin(i)
  const x = cosR * xo - sinR * cosI * yo
  const y = sinI * yo
  const z = sinR * xo + cosR * cosI * yo
  return new THREE.Vector3(x, y, z)
}

function roverPosition(rover: LunarRover, tHours: number) {
  const pts = rover.waypoints
  if (pts.length < 2) return pts[0] ?? { lat: 0, lon: 0 }
  const progress = ((tHours % 48) / 48) * (pts.length - 1)
  const i0 = Math.floor(progress)
  const i1 = Math.min(pts.length - 1, i0 + 1)
  const f = progress - i0
  return {
    lat: pts[i0].lat + (pts[i1].lat - pts[i0].lat) * f,
    lon: pts[i0].lon + (pts[i1].lon - pts[i0].lon) * f,
  }
}

function LunarSpaceGrid() {
  const lines = useMemo(() => {
    const pts: THREE.Vector3[][] = []
    const extent = 3.8
    const step = 0.35
    for (let x = -extent; x <= extent; x += step) {
      for (let z = -extent; z <= extent; z += step) {
        pts.push([new THREE.Vector3(x, -extent, z), new THREE.Vector3(x, extent, z)])
        pts.push([new THREE.Vector3(x, z, -extent), new THREE.Vector3(x, z, extent)])
        pts.push([new THREE.Vector3(-extent, x, z), new THREE.Vector3(extent, x, z)])
      }
    }
    return pts
  }, [])
  return (
    <group>
      {lines.map((p, i) => (
        <Line key={i} points={p} color="#d4dee8" transparent opacity={0.06} lineWidth={0.35} />
      ))}
    </group>
  )
}

function HazardOverlay({ simHour, layers }: { simHour: number; layers: Record<HazardLayerId, boolean> }) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null)
  const texRef = useRef<THREE.CanvasTexture | null>(null)

  useEffect(() => {
    const { canvas, textureKey } = buildHazardCanvas(layers, simHour)
    if (!texRef.current) texRef.current = new THREE.CanvasTexture(canvas)
    else {
      texRef.current.image = canvas
      texRef.current.needsUpdate = true
    }
    texRef.current.wrapS = THREE.RepeatWrapping
    texRef.current.wrapT = THREE.ClampToEdgeWrapping
    if (matRef.current) {
      matRef.current.map = texRef.current
      matRef.current.needsUpdate = true
    }
    return () => {
      void textureKey
    }
  }, [layers, simHour])

  return (
    <mesh scale={1.0015}>
      <sphereGeometry args={[MOON_R, 128, 128]} />
      <meshBasicMaterial ref={matRef} transparent opacity={0.94} depthWrite={false} />
    </mesh>
  )
}

function SurfaceContourLabels({ simHour, layers }: { simHour: number; layers: Record<HazardLayerId, boolean> }) {
  const anchors = useMemo(
    () => [
      { lat: 5, lon: 24, layer: 'radiation' as const },
      { lat: 26, lon: 3.6, layer: 'radiation' as const },
      { lat: -8, lon: 15.5, layer: 'radiation' as const },
      { lat: 12, lon: 62, layer: 'solar_storms' as const },
      { lat: -43.3, lon: -11.4, layer: 'micrometeorites' as const },
    ],
    [],
  )

  return (
    <group>
      {anchors.map((a) => {
        if (!layers[a.layer]) return null
        const levels = contourLevels(a.layer)
        const v = hazardScalar(a.layer, a.lat, a.lon, simHour)
        const level = levels.find((l) => Math.abs(v - l) < 0.03) ?? levels[1] ?? levels[0]
        if (level == null) return null
        const unit = layerUnit(a.layer)
        const label = unit.includes('mSv') ? `${level.toFixed(2)} mSv/h` : `${level} ${unit}`
        const p = latLonToScene(a.lat, a.lon, 8, MOON_R * 1.004, MOON_KM)
        return (
          <Html key={`${a.lat}-${a.lon}`} position={[p.x, p.y, p.z]} center distanceFactor={7.5} zIndexRange={[40, 0]}>
            <span className="contour-tag">{label}</span>
          </Html>
        )
      })}
    </group>
  )
}

function SurfaceContourLines({ simHour, layers }: { simHour: number; layers: Record<HazardLayerId, boolean> }) {
  const segments = useMemo(() => buildContourSegments(layers, simHour), [layers, simHour])
  const colors: Record<string, string> = {
    radiation: '#ffe2dc',
    solar_storms: '#ffd4b8',
    micrometeorites: '#fff0b0',
    dust: '#e8d4a8',
    temperature: '#b8dcff',
    moonquakes: '#dcc8ff',
  }

  return (
    <group>
      {segments.map((seg, i) => {
        const linePts = seg.points.map((p) => {
          const v = latLonToScene(p.lat, p.lon, 4, MOON_R * 1.002, MOON_KM)
          return new THREE.Vector3(v.x, v.y, v.z)
        })
        if (linePts.length < 2) return null
        return (
          <group key={`${seg.layer}-${seg.level}-${i}`}>
            <Line points={linePts} color={colors[seg.layer] ?? '#ffe8dc'} lineWidth={1.2} transparent opacity={0.92} />
          </group>
        )
      })}
    </group>
  )
}

function MoonPickShell({
  onPick,
}: {
  onPick: (lat: number, lon: number, altKm: number, point: THREE.Vector3) => void
}) {
  const shellR = MOON_R * 3.2
  return (
    <mesh
      onClick={(e) => {
        e.stopPropagation()
        const p = e.point.clone().normalize().multiplyScalar(shellR)
        const lat = 90 - (Math.acos(THREE.MathUtils.clamp(p.y / shellR, -1, 1)) * 180) / Math.PI
        const lon = (Math.atan2(p.z, p.x) * 180) / Math.PI
        const altKm = p.length() - MOON_R * MOON_KM
        onPick(lat, lon, Math.max(0, altKm), p)
      }}
    >
      <sphereGeometry args={[shellR, 32, 32]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.BackSide} />
    </mesh>
  )
}

function MoversLayer({
  simHour,
  selectedId,
  onSelect,
}: {
  simHour: number
  selectedId?: string
  onSelect: (sel: Selection) => void
}) {
  return (
    <group>
      {LUNAR_ORBITERS.map((orb) => {
        const p = lunarOrbitPosition(orb, simHour)
        const selected = selectedId === orb.id
        return (
          <mesh
            key={orb.id}
            position={p}
            onClick={(e) => {
              e.stopPropagation()
              onSelect({
                id: orb.id,
                kind: 'satellite',
                name: orb.name,
                altKm: orb.altKm,
                body: 'moon',
                meta: { period_min: orb.periodMin, inclination: orb.inclinationDeg, source: 'Lunar orbiter demo' },
              })
            }}
          >
            <sphereGeometry args={[selected ? 0.045 : 0.022, 12, 12]} />
            <meshBasicMaterial color={selected ? '#e4c27a' : '#f2efe8'} />
          </mesh>
        )
      })}
      {LUNAR_ROVERS.map((rv) => {
        const w = roverPosition(rv, simHour)
        const local = latLonToScene(w.lat, w.lon, 10, MOON_R * 1.006, MOON_KM)
        const selected = selectedId === rv.id
        return (
          <mesh
            key={rv.id}
            position={[local.x, local.y, local.z]}
            onClick={(e) => {
              e.stopPropagation()
              onSelect({
                id: rv.id,
                kind: 'lunar-site',
                name: rv.name,
                lat: w.lat,
                lon: w.lon,
                altKm: 0,
                body: 'moon',
                meta: { terrain: 'mare', note: 'Rover traverse demo' },
              })
            }}
          >
            <boxGeometry args={[selected ? 0.05 : 0.028, 0.018, 0.032]} />
            <meshBasicMaterial color={selected ? '#e4c27a' : '#d8dde6'} />
          </mesh>
        )
      })}
    </group>
  )
}

function CameraRig({
  detailSplit,
  teleportKey,
  targetPos,
}: {
  detailSplit: boolean
  teleportKey: number
  targetPos: THREE.Vector3 | null
}) {
  const { camera } = useThree()
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const goal = useRef(new THREE.Vector3(0, 0.2, detailSplit ? 2.05 : 3.4))
  const look = useRef(new THREE.Vector3(0, 0, 0))

  useEffect(() => {
    if (targetPos) {
      const offset = targetPos.clone().normalize().multiplyScalar(0.55)
      goal.current.copy(targetPos).add(offset)
      look.current.copy(targetPos.lengthSq() < 1e-6 ? new THREE.Vector3(0, 0, 0) : targetPos)
      return
    }
    goal.current.set(0, 0.25, detailSplit ? 2.15 : 3.35)
    look.current.set(0, 0, 0)
  }, [detailSplit, teleportKey, targetPos])

  useEffect(() => {
    if (!controls) return
    controls.target.set(look.current.x, look.current.y, look.current.z)
    camera.updateProjectionMatrix()
    ;(controls as OrbitControlsImpl & { screenSpacePanning: boolean }).screenSpacePanning = true
    if (detailSplit) camera.position.x *= 0.92
  }, [camera, controls, detailSplit])

  useFrame((_, dt) => {
    camera.position.lerp(goal.current, Math.min(1, dt * 1.9))
    if (controls) {
      controls.target.lerp(look.current, Math.min(1, dt * 1.9))
      controls.update()
    }
  })

  return null
}

function SceneInner() {
  const map = useTextureSafe(MOON_TEX)
  const { simTime, layers, selection, requestTeleport, setFocus, detailSplit, teleportRequest } = useStore()
  const [teleportVec, setTeleportVec] = useState<THREE.Vector3 | null>(null)

  useEffect(() => {
    setFocus('moon')
  }, [setFocus])

  useEffect(() => {
    if (!teleportRequest) return
    const t = teleportRequest.target
  if (t.lat != null && t.lon != null) {
      const alt = t.altKm ?? 0
      const scale = alt > 2 ? 1 + alt / MOON_KM : MOON_R * 1.004
      const local = latLonToScene(t.lat, t.lon, 12, scale, MOON_KM)
      setTeleportVec(new THREE.Vector3(local.x, local.y, local.z))
    } else if (t.kind === 'satellite') {
      const orb = LUNAR_ORBITERS.find((o) => o.id === t.id)
      if (orb) setTeleportVec(lunarOrbitPosition(orb, simTime))
      else setTeleportVec(null)
    } else setTeleportVec(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teleportRequest?.key])

  const pick = (lat: number, lon: number, altKm: number, point: THREE.Vector3) => {
    setTeleportVec(point.clone())
    requestTeleport(
      {
        id: `point-${lat.toFixed(2)}-${lon.toFixed(2)}`,
        kind: 'point',
        name: altKm > 5 ? `Cislunar point` : `Surface point`,
        lat,
        lon,
        altKm,
        body: 'moon',
      },
      'moon',
    )
  }

  return (
    <>
      <color attach="background" args={['#03050a']} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 2, 3]} intensity={1.45} color="#fff4e0" />
      <Stars radius={90} depth={45} count={4500} factor={2.8} saturation={0} fade speed={0.2} />
      <LunarSpaceGrid />
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          const n = e.point.clone().normalize()
          const lat = 90 - (Math.acos(THREE.MathUtils.clamp(n.y / MOON_R, -1, 1)) * 180) / Math.PI
          const lon = (Math.atan2(n.z, n.x) * 180) / Math.PI
          pick(lat, lon, 0, e.point)
        }}
      >
        <sphereGeometry args={[MOON_R, 96, 96]} />
        <meshStandardMaterial map={map} color="#cfc9bc" roughness={0.95} metalness={0.03} />
      </mesh>
      <HazardOverlay simHour={simTime} layers={layers} />
      <SurfaceContourLines simHour={simTime} layers={layers} />
      <SurfaceContourLabels simHour={simTime} layers={layers} />
      <MoversLayer
        simHour={simTime}
        selectedId={selection?.id}
        onSelect={(sel) => requestTeleport(sel, 'moon')}
      />
      {LUNAR_SITES.map((s) => {
        const p = latLonToScene(s.lat, s.lon, 10, MOON_R * 1.008, MOON_KM)
        return (
          <mesh
            key={s.id}
            position={[p.x, p.y, p.z]}
            onClick={(e) => {
              e.stopPropagation()
              requestTeleport(
                {
                  id: s.id,
                  kind: 'lunar-site',
                  name: s.name,
                  lat: s.lat,
                  lon: s.lon,
                  altKm: 0,
                  body: 'moon',
                  meta: { terrain: s.terrain, note: s.note },
                },
                'moon',
              )
            }}
          >
            <sphereGeometry args={[selection?.id === s.id ? 0.028 : 0.014, 10, 10]} />
            <meshBasicMaterial color={selection?.id === s.id ? '#e4c27a' : '#f7f3ea'} />
          </mesh>
        )
      })}
      <MoonPickShell onPick={pick} />
      <CameraRig
        detailSplit={detailSplit}
        teleportKey={teleportRequest?.key ?? 0}
        targetPos={teleportVec}
      />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={1.15} maxDistance={12} />
    </>
  )
}

export function MoonGlobeScene() {
  return (
    <div className="moon-globe-canvas">
      <Canvas camera={{ position: [0, 0.2, 3.4], fov: 42, near: 0.02, far: 120 }} dpr={[1, 1.75]}>
        <Suspense fallback={null}>
          <SceneInner />
        </Suspense>
      </Canvas>
    </div>
  )
}