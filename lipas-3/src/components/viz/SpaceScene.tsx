import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, OrbitControls, Line } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useStore, type SatelliteRecord } from '../../state/store'
import { latLonToScene } from '../../adapters/coords'
import { LUNAR_SITES, COMETS } from '../../data/lunarSites'
import type { Selection } from '../../adapters/forecast'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

const EARTH_TEX = 'https://unpkg.com/three-globe@2.45.7/example/img/earth-blue-marble.jpg'
const EARTH_BUMP = 'https://unpkg.com/three-globe@2.45.7/example/img/earth-topology.png'
const MOON_TEX = 'https://threejs.org/examples/textures/planets/moon_1024.jpg'

function useTextureSafe(url: string) {
  const tex = useMemo(() => {
    const loader = new THREE.TextureLoader()
    const t = loader.load(url)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [url])
  return tex
}

function orbitPosition(sat: SatelliteRecord, tSec: number, earthRadius = 1) {
  const n = ((sat.meanMotion ?? 15) * 2 * Math.PI) / 86400 // rad/s approx from rev/day
  const i = ((sat.inclination ?? 51) * Math.PI) / 180
  const raan = ((sat.raan ?? 0) * Math.PI) / 180
  const argp = ((sat.argp ?? 0) * Math.PI) / 180
  const M0 = ((sat.meanAnomaly ?? 0) * Math.PI) / 180
  const e = sat.eccentricity ?? 0.001
  const alt = sat.alt_km ?? 400
  const a = earthRadius * (1 + alt / 6371)
  const M = M0 + n * tSec
  const E = M + e * Math.sin(M)
  const ν = Math.atan2(Math.sqrt(1 - e * e) * Math.sin(E), Math.cos(E) - e)
  const r = a * (1 - e * Math.cos(E))
  const u = argp + ν
  const xorb = r * Math.cos(u)
  const yorb = r * Math.sin(u)
  const cosR = Math.cos(raan)
  const sinR = Math.sin(raan)
  const cosI = Math.cos(i)
  const sinI = Math.sin(i)
  const x = cosR * xorb - sinR * cosI * yorb
  const y = sinI * yorb
  const z = sinR * xorb + cosR * cosI * yorb
  return new THREE.Vector3(x, y, z)
}

function Earth({ onSelect }: { onSelect: () => void }) {
  const map = useTextureSafe(EARTH_TEX)
  const bump = useTextureSafe(EARTH_BUMP)
  return (
    <mesh
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
    >
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.05} roughness={0.7} metalness={0.1} />
    </mesh>
  )
}

function MoonBody({
  position,
  onSelect,
  sites,
  onSite,
}: {
  position: [number, number, number]
  onSelect: () => void
  sites: typeof LUNAR_SITES
  onSite: (id: string) => void
}) {
  const map = useTextureSafe(MOON_TEX)
  const moonR = 0.27
  return (
    <group position={position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          onSelect()
        }}
      >
        <sphereGeometry args={[moonR, 48, 48]} />
        <meshStandardMaterial
          map={map}
          color="#c9c4b8"
          roughness={0.92}
          metalness={0.04}
          emissive="#1a1814"
          emissiveIntensity={0.08}
        />
      </mesh>
      {sites.map((s) => {
        const p = latLonToScene(s.lat, s.lon, 5, moonR, 1737)
        return (
          <mesh
            key={s.id}
            position={[p.x, p.y, p.z]}
            onClick={(e) => {
              e.stopPropagation()
              onSite(s.id)
            }}
          >
            <sphereGeometry args={[0.012, 12, 12]} />
            <meshBasicMaterial color="#f2efe8" transparent opacity={0.9} />
          </mesh>
        )
      })}
    </group>
  )
}

/** Soft frosted glass lattice instead of neon blue grid. */
function SpatialGrid() {
  const lines = useMemo(() => {
    const pts: THREE.Vector3[][] = []
    const extent = 10
    const step = 2
    for (let i = -extent; i <= extent; i += step) {
      pts.push([new THREE.Vector3(-extent, 0, i), new THREE.Vector3(extent, 0, i)])
      pts.push([new THREE.Vector3(i, 0, -extent), new THREE.Vector3(i, 0, extent)])
    }
    return pts
  }, [])
  return (
    <group>
      {lines.map((p, i) => (
        <Line key={i} points={p} color="#d8dee8" transparent opacity={0.045} lineWidth={0.4} />
      ))}
    </group>
  )
}

function OrbitRings() {
  const rings = useMemo(
    () => [
      { r: 1.06, opacity: 0.2 },
      { r: 1.14, opacity: 0.14 },
      { r: 1.4, opacity: 0.1 },
      { r: 3.4, opacity: 0.08 },
      { r: 6.6, opacity: 0.07 },
    ],
    [],
  )
  return (
    <>
      {rings.map((ring) => {
        const pts = Array.from({ length: 128 }, (_, i) => {
          const a = (i / 127) * Math.PI * 2
          return new THREE.Vector3(Math.cos(a) * ring.r, 0, Math.sin(a) * ring.r)
        })
        return <Line key={ring.r} points={pts} color="#e8eef6" transparent opacity={ring.opacity} />
      })}
    </>
  )
}

function SatellitesLayer({
  sats,
  selectedId,
  onSelect,
  tSec,
  follow,
}: {
  sats: SatelliteRecord[]
  selectedId?: string
  onSelect: (s: SatelliteRecord, pos: THREE.Vector3) => void
  tSec: number
  follow: boolean
}) {
  const group = useRef<THREE.Group>(null)
  const positions = useMemo(() => sats.map((s) => orbitPosition(s, tSec)), [sats, tSec])

  useFrame(() => {
    if (!follow || !selectedId || !group.current) return
  })

  return (
    <group ref={group}>
      {sats.map((s, i) => {
        const p = positions[i]
        const selected = s.id === selectedId
        return (
          <mesh
            key={s.id}
            position={p}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(s, p)
            }}
          >
            <sphereGeometry args={[selected ? 0.028 : 0.011, 10, 10]} />
            <meshBasicMaterial color={selected ? '#e4c27a' : '#f4f1ea'} transparent opacity={selected ? 1 : 0.85} />
          </mesh>
        )
      })}
    </group>
  )
}

function CometLayer({ t }: { t: number }) {
  return (
    <group>
      {COMETS.map((c, i) => {
        const a = 4.5 + i * 0.55
        const e = 0.55 + (i % 3) * 0.08
        const ang = t * 0.05 * (0.2 + i * 0.03) + i
        const r = (a * (1 - e * e)) / (1 + e * Math.cos(ang))
        const x = r * Math.cos(ang)
        const z = r * Math.sin(ang) * 0.7
        const y = Math.sin(ang * 0.5) * 0.4
        const tail = Array.from({ length: 12 }, (_, k) => {
          const f = k / 11
          return new THREE.Vector3(x + f * 0.8, y + f * 0.05, z + f * 0.3)
        })
        return (
          <group key={c.id}>
            <mesh position={[x, y, z]}>
              <sphereGeometry args={[0.04, 12, 12]} />
              <meshStandardMaterial color="#f2efe8" emissive="#c9d4e2" emissiveIntensity={0.35} transparent opacity={0.9} />
            </mesh>
            <Line points={tail} color="#e8eef6" transparent opacity={0.35} />
          </group>
        )
      })}
    </group>
  )
}

/** Frosted glass hazard blobs through near-Earth and cislunar space. */
function HazardVolumes({
  layers,
  pulse,
}: {
  layers: Record<string, boolean>
  pulse: number
}) {
  const blobs = useMemo(
    () => [
      { pos: [0, 0, 0] as [number, number, number], scale: [1.7, 2.3, 1.7] as [number, number, number], layer: 'geomagnetic', warm: false },
      { pos: [0, 0, 0] as [number, number, number], scale: [1.2, 1.2, 1.2] as [number, number, number], layer: 'radiation', warm: true },
      { pos: [2.4, 0.3, -0.8] as [number, number, number], scale: [0.9, 0.7, 0.9] as [number, number, number], layer: 'solar_wind', warm: false },
      { pos: [3.2, 0.4, -1.2] as [number, number, number], scale: [0.55, 0.55, 0.55] as [number, number, number], layer: 'radiation', warm: true },
      { pos: [3.2, 0.4, -1.2] as [number, number, number], scale: [0.7, 0.45, 0.7] as [number, number, number], layer: 'dust', warm: false },
      { pos: [-2.8, 0.6, 1.4] as [number, number, number], scale: [0.8, 0.55, 0.8] as [number, number, number], layer: 'particles', warm: true },
      { pos: [1.1, -0.8, 2.6] as [number, number, number], scale: [0.65, 0.5, 0.65] as [number, number, number], layer: 'solar_wind', warm: false },
      { pos: [5.2, 0.2, 0.4] as [number, number, number], scale: [0.95, 0.6, 0.95] as [number, number, number], layer: 'solar_storms', warm: true },
      { pos: [-1.4, 1.2, -3.1] as [number, number, number], scale: [0.7, 0.7, 0.7] as [number, number, number], layer: 'particles', warm: false },
      { pos: [4.1, -0.5, -2.4] as [number, number, number], scale: [0.55, 0.4, 0.55] as [number, number, number], layer: 'micrometeorites', warm: false },
      { pos: [0.6, 1.8, 4.2] as [number, number, number], scale: [0.85, 0.5, 0.85] as [number, number, number], layer: 'geomagnetic', warm: false },
      { pos: [-3.6, -0.3, -1.8] as [number, number, number], scale: [0.6, 0.6, 0.6] as [number, number, number], layer: 'radiation', warm: true },
    ],
    [],
  )

  return (
    <group>
      {blobs.map((b, i) => {
        const active = !!layers[b.layer]
        const breath = 1 + (active ? 0.05 : 0.02) * Math.sin(pulse * (1.1 + i * 0.07) + i)
        return (
          <mesh
            key={`${b.layer}-${i}`}
            position={b.pos}
            scale={[b.scale[0] * breath, b.scale[1] * breath, b.scale[2] * breath]}
          >
            <sphereGeometry args={[1, 28, 28]} />
            <meshPhysicalMaterial
              color={b.warm ? '#f0d7b0' : '#e8eef8'}
              transparent
              opacity={active ? 0.16 + 0.05 * Math.sin(pulse + i) : 0.07}
              roughness={0.18}
              metalness={0.04}
              transmission={0.62}
              thickness={0.7}
              depthWrite={false}
            />
          </mesh>
        )
      })}
      {(layers.radiation || layers.solar_storms) && (
        <mesh scale={1.2 + 0.03 * Math.sin(pulse * 1.3)}>
          <torusGeometry args={[1.55, 0.14, 16, 64]} />
          <meshPhysicalMaterial
            color="#f0d7b0"
            transparent
            opacity={0.14 + 0.05 * Math.sin(pulse)}
            roughness={0.2}
            transmission={0.4}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}

function CameraRig({
  focus,
  followId,
  followEnabled,
  satellites,
  tSec,
  teleportKey,
  targetPos,
}: {
  focus: 'system' | 'earth' | 'moon'
  followId?: string
  followEnabled: boolean
  satellites: SatelliteRecord[]
  tSec: number
  teleportKey: number
  targetPos: THREE.Vector3 | null
}) {
  const { camera } = useThree()
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const goal = useRef(new THREE.Vector3(1.2, 3.4, 9.5))
  const look = useRef(new THREE.Vector3(1.0, 0.1, -0.3))
  const moonPos = useMemo(() => new THREE.Vector3(3.2, 0.4, -1.2), [])

  useEffect(() => {
    if (targetPos) {
      const offset = targetPos.clone().normalize().multiplyScalar(0.7)
      goal.current.copy(targetPos).add(offset).add(new THREE.Vector3(0.15, 0.3, 0.15))
      look.current.copy(targetPos)
      return
    }
    if (focus === 'earth') {
      goal.current.set(0.2, 0.8, 2.6)
      look.current.set(0, 0, 0)
    } else if (focus === 'moon') {
      goal.current.copy(moonPos).add(new THREE.Vector3(0.35, 0.4, 1.05))
      look.current.copy(moonPos)
    } else {
      // Default: zoomed-out system view
      goal.current.set(1.2, 3.4, 9.5)
      look.current.set(1.0, 0.1, -0.3)
    }
  }, [focus, moonPos, teleportKey, targetPos])

  useFrame((_, dt) => {
    if (followEnabled && followId) {
      const sat = satellites.find((s) => s.id === followId)
      if (sat) {
        const pos = orbitPosition(sat, tSec)
        const desired = pos.clone().add(new THREE.Vector3(0.4, 0.28, 0.5))
        camera.position.lerp(desired, Math.min(1, dt * 2.8))
        if (controls) {
          controls.target.lerp(pos, Math.min(1, dt * 2.8))
          controls.update()
        }
        return
      }
    }
    camera.position.lerp(goal.current, Math.min(1, dt * 1.6))
    if (controls) {
      controls.target.lerp(look.current, Math.min(1, dt * 1.6))
      controls.update()
    }
  })

  return null
}

function SceneInner() {
  const {
    satellites,
    selection,
    setSelection,
    focus,
    setFocus,
    layers,
    simTime,
    followSatellite,
    teleportRequest,
    requestTeleport,
  } = useStore()
  const moonPos: [number, number, number] = [3.2, 0.4, -1.2]
  const tSec = simTime * 3600
  const pulse = simTime
  const [teleportVec, setTeleportVec] = useState<THREE.Vector3 | null>(null)

  const visibleSats = useMemo(() => satellites.slice(0, 450), [satellites])

  useEffect(() => {
    if (!teleportRequest) return
    const t = teleportRequest.target
    let next: THREE.Vector3 | null = null
    if (t.kind === 'lunar-site' && t.lat != null && t.lon != null) {
      const local = latLonToScene(t.lat, t.lon, 20, 0.27, 1737)
      next = new THREE.Vector3(moonPos[0] + local.x, moonPos[1] + local.y, moonPos[2] + local.z)
    } else if (t.kind === 'satellite') {
      const sat = satellites.find((s) => s.id === t.id)
      if (sat) next = orbitPosition(sat, simTime * 3600)
      else {
        const approx = latLonToScene(28, -40, t.altKm ?? 420)
        next = new THREE.Vector3(approx.x, approx.y, approx.z)
      }
    } else if (t.lat != null && t.lon != null) {
      const bodyMoon = t.body === 'moon'
      const p = latLonToScene(t.lat, t.lon, t.altKm ?? (bodyMoon ? 0 : 400), bodyMoon ? 0.27 : 1, bodyMoon ? 1737 : 6371)
      next = bodyMoon
        ? new THREE.Vector3(moonPos[0] + p.x, moonPos[1] + p.y, moonPos[2] + p.z)
        : new THREE.Vector3(p.x, p.y, p.z)
    } else if (t.xyzKm) {
      const s = 1 / 6371
      next = new THREE.Vector3(t.xyzKm.x * s, t.xyzKm.z * s, t.xyzKm.y * s)
    }
    setTeleportVec(next ? next.clone() : null)
    // Only re-aim when a new teleport is requested (not every sim tick).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teleportRequest?.key])

  return (
    <>
      <color attach="background" args={['#03050a']} />
      <ambientLight intensity={0.32} />
      <directionalLight position={[5, 3, 2]} intensity={1.4} color="#fff5e6" />
      <pointLight position={[-4, 2, -3]} intensity={0.28} color="#f0e8d8" />
      <Stars radius={80} depth={40} count={5000} factor={3} saturation={0} fade speed={0.35} />
      <SpatialGrid />
      <OrbitRings />
      <HazardVolumes layers={layers} pulse={pulse} />
      <Earth
        onSelect={() => {
          setFocus('earth')
          setSelection({ id: 'earth', kind: 'earth', name: 'Earth', lat: 0, lon: 0, altKm: 0, body: 'earth' })
        }}
      />
      <MoonBody
        position={moonPos}
        onSelect={() => {
          setFocus('moon')
          setSelection({ id: 'moon', kind: 'moon', name: 'Moon', lat: 0, lon: 0, altKm: 0, body: 'moon' })
        }}
        sites={LUNAR_SITES}
        onSite={(id) => {
          const s = LUNAR_SITES.find((x) => x.id === id)
          if (!s) return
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
      />
      <SatellitesLayer
        sats={visibleSats}
        selectedId={selection?.kind === 'satellite' ? selection.id : undefined}
        tSec={tSec}
        follow={followSatellite}
        onSelect={(s) => {
          const sel: Selection = {
            id: s.id,
            kind: 'satellite',
            name: s.name,
            norad: s.norad,
            altKm: s.alt_km,
            body: 'earth',
            meta: {
              inclination: s.inclination,
              period_min: s.period_min,
              epoch: s.epoch,
              source: s.source,
            },
          }
          requestTeleport(sel, 'earth')
        }}
      />
      <CometLayer t={simTime} />
      <CameraRig
        focus={focus}
        followId={selection?.kind === 'satellite' ? selection.id : undefined}
        followEnabled={followSatellite}
        satellites={satellites}
        tSec={tSec}
        teleportKey={teleportRequest?.key ?? 0}
        targetPos={teleportVec}
      />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={0.4} maxDistance={24} />
    </>
  )
}

export function SpaceScene() {
  return (
    <div className="space-canvas">
      <Canvas camera={{ position: [1.2, 3.4, 9.5], fov: 45, near: 0.05, far: 200 }} dpr={[1, 1.75]}>
        <Suspense fallback={null}>
          <SceneInner />
        </Suspense>
      </Canvas>
    </div>
  )
}
