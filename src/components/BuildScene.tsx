import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import * as THREE from 'three'

/* ─────────── helpers ─────────── */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t: number) => 1 - Math.pow(1 - t, 3)
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const seg = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)))
const lerp = THREE.MathUtils.lerp

const STAGES = [
  { at: 0.0, k: 'Satellite view', t: 'It starts as a vacant waterfront lot.', d: 'This is the real satellite image of 826 Magnolia Court on Marco Island, before we built. Lots, waterfront lots, and houses like this are what we buy every week.' },
  { at: 0.16, k: 'Survey & plan', t: 'Lot lines, setbacks, permits.', d: 'We clear and fill the site, stake the boundaries, and line up engineering and approvals.' },
  { at: 0.3, k: 'Foundation', t: 'Elevated concrete, built to last.', d: 'Stem walls and slab go in, along with the seawall, the dock, and the pool shell.' },
  { at: 0.44, k: 'Framing', t: 'The structure takes shape.', d: 'Two stories of concrete block and framing rise on the slab.' },
  { at: 0.6, k: 'Enclosure', t: 'Walls, glass, and roof.', d: 'Impact windows, a metal roof, and a coastal white finish.' },
  { at: 0.76, k: 'Finished home', t: 'Lights on. Pool filled. Home.', d: 'Landscaping, palms, and a resort-style lanai complete the property.' },
]

/* Real-world scale: 1 unit = 1 metre. Origin = centre of the 826 Magnolia Ct lot.
   Esri World Imagery tiles; north = -z, canal side. */
const LOT = { x0: -11.4, x1: 12.8, z0: -19.4, z1: 19.4 }
const LCX = (LOT.x0 + LOT.x1) / 2
const LW = LOT.x1 - LOT.x0
const LD = LOT.z1 - LOT.z0

const C = {
  concrete: '#c4c6c8',
  wood: '#c79a5d',
  wall: '#f3f1ec',
  roof: '#5f6873',
  glass: '#1b2a3a',
  trim: '#2c3642',
}

type PR = React.MutableRefObject<number>

function useP(p: MotionValue<number>) {
  const ref = useRef(0)
  useFrame(() => {
    ref.current = lerp(ref.current, p.get(), 0.1)
  })
  return ref
}

/** 0 = straight-down satellite view, 1 = low 3D orbit */
const descent = (p: number) => easeIO(clamp((p - 0.05) / 0.3))

function CameraRig({ pr }: { pr: PR }) {
  const { camera, size } = useThree()
  const top = useMemo(() => new THREE.Vector3(), [])
  const orbit = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const p = pr.current
    const mobile = size.width < 900
    const t = descent(p)
    const ang = lerp(-0.95, 0.45, clamp(p / 0.95))
    const r = lerp(66, 46, seg(p, 0.3, 0.8)) + (mobile ? 18 : 0)
    const h = lerp(36, 17, seg(p, 0.3, 0.8))
    orbit.set(LCX + Math.sin(ang) * r, h, Math.cos(ang) * r)
    top.set(LCX + 0.01, mobile ? 380 : 260, 0.6)
    camera.position.lerpVectors(top, orbit, t)
    // swing in a little arc on the way down
    camera.position.x += Math.sin(t * Math.PI) * -40
    camera.lookAt(LCX, lerp(0, 3.5, seg(p, 0.35, 0.85)), 0)
    const cam = camera as THREE.PerspectiveCamera
    if (!mobile) cam.setViewOffset(size.width, size.height, -size.width * 0.2, 0, size.width, size.height)
    else cam.setViewOffset(size.width, size.height, 0, size.height * 0.24, size.width, size.height)
  })
  return null
}

function Sky({ pr }: { pr: PR }) {
  const { scene } = useThree()
  const day = useMemo(() => new THREE.Color('#b9d3ea'), [])
  const dusk = useMemo(() => new THREE.Color('#1d2f5c'), [])
  const tmp = useMemo(() => new THREE.Color(), [])
  useFrame(() => {
    const p = pr.current
    const k = seg(p, 0.8, 0.95)
    tmp.copy(day).lerp(dusk, k)
    scene.background = tmp
    const f = scene.fog as THREE.Fog | null
    if (f) {
      const t = descent(p)
      f.color.copy(tmp)
      f.near = lerp(4000, 180, t)
      f.far = lerp(5000, 1100, t)
    }
  })
  return <fog attach="fog" args={['#b9d3ea', 4000, 5000]} />
}

function Lights({ pr }: { pr: PR }) {
  const sun = useRef<THREE.DirectionalLight>(null)
  const amb = useRef<THREE.AmbientLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  useFrame(() => {
    const k = seg(pr.current, 0.8, 0.95)
    if (sun.current) {
      sun.current.intensity = lerp(1.9, 0.6, k)
      sun.current.color.set(k > 0.5 ? '#ffb27a' : '#fff6e6')
    }
    if (amb.current) amb.current.intensity = lerp(0.3, 0.2, k)
    if (hemi.current) hemi.current.intensity = lerp(0.55, 0.35, k)
  })
  return (
    <>
      <ambientLight ref={amb} intensity={0.9} />
      <hemisphereLight ref={hemi} args={['#dcecff', '#6b7a55', 0.7]} />
      <directionalLight
        ref={sun}
        position={[LCX + 22, 34, 18]}
        target-position={[LCX, 0, 0]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-far={120}
        shadow-bias={-0.0004}
      />
    </>
  )
}

/** Three nested layers of real satellite imagery: 2.2 km context, 550 m, 206 m detail. */
const LAYERS = [
  { src: './sat/z16.jpg', size: 1024 * 2.14757, x: -122 * 2.14757, z: -212.25 * 2.14757, order: -3, transparent: false },
  { src: './sat/z19.webp', size: 2048 * 0.268446, x: -208 * 0.268446, z: -162 * 0.268446, order: -2, transparent: true },
  { src: './sat/z20.webp', size: 1536 * 0.134223, x: -160 * 0.134223, z: -68 * 0.134223, order: -1, transparent: true },
]

function Satellite({ pr }: { pr: PR }) {
  const maps = useLoader(THREE.TextureLoader, LAYERS.map((l) => l.src))
  const { gl } = useThree()
  useMemo(() => {
    maps.forEach((m) => {
      m.colorSpace = THREE.SRGBColorSpace
      m.anisotropy = gl.capabilities.getMaxAnisotropy()
    })
  }, [maps, gl])
  const mats = useRef<THREE.MeshBasicMaterial[]>([])
  const white = useMemo(() => new THREE.Color('#ffffff'), [])
  const night = useMemo(() => new THREE.Color('#56638a'), [])
  useFrame(() => {
    const k = seg(pr.current, 0.8, 0.95)
    mats.current.forEach((m) => m && m.color.copy(white).lerp(night, k))
  })
  return (
    <group>
      {LAYERS.map((l, i) => (
        <mesh key={l.src} rotation-x={-Math.PI / 2} position={[l.x, 0, l.z]} renderOrder={l.order} receiveShadow>
          <planeGeometry args={[l.size, l.size]} />
          <meshBasicMaterial
            ref={(m) => { if (m) mats.current[i] = m }}
            map={maps[i]}
            toneMapped={false}
            transparent={l.transparent}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Procedural ground textures (fill sand, sod) so the lot changes as it is worked */
function useNoiseTex(base: [number, number, number], spread: number, seed: number) {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    const img = g.createImageData(256, 256)
    let s = seed
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    for (let i = 0; i < 256 * 256; i++) {
      const n = (r() - 0.5) * spread
      img.data[i * 4] = base[0] + n
      img.data[i * 4 + 1] = base[1] + n
      img.data[i * 4 + 2] = base[2] + n * 0.8
      img.data[i * 4 + 3] = 255
    }
    g.putImageData(img, 0, 0)
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(4, 6)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [base, spread, seed])
}

const SAND: [number, number, number] = [196, 178, 140]
const SOD: [number, number, number] = [74, 112, 52]

function LotSurface({ pr }: { pr: PR }) {
  const sandTex = useNoiseTex(SAND, 26, 7)
  const sodTex = useNoiseTex(SOD, 34, 11)
  const sand = useRef<THREE.MeshBasicMaterial>(null)
  const sod = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    const p = pr.current
    if (sand.current) sand.current.opacity = seg(p, 0.16, 0.26) * (1 - seg(p, 0.78, 0.86))
    if (sod.current) sod.current.opacity = seg(p, 0.76, 0.86)
  })
  return (
    <group position={[LCX, 0, 0]}>
      <mesh rotation-x={-Math.PI / 2} renderOrder={0} receiveShadow>
        <planeGeometry args={[LW - 0.4, LD - 0.4]} />
        <meshBasicMaterial ref={sand} map={sandTex} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} renderOrder={1} receiveShadow>
        <planeGeometry args={[LW - 0.4, LD - 0.4]} />
        <meshBasicMaterial ref={sod} map={sodTex} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Glowing parcel outline, visible from orbit; it thins as the camera comes down */
function LotLines({ pr }: { pr: PR }) {
  const g = useRef<THREE.Group>(null)
  const fill = useRef<THREE.MeshBasicMaterial>(null)
  const mats = useRef<THREE.MeshBasicMaterial[]>([])
  const segs: [number, number, number, number][] = [
    [LCX, LOT.z0, LW, 1],
    [LCX, LOT.z1, LW, 1],
    [LOT.x0, 0, 1, LD],
    [LOT.x1, 0, 1, LD],
  ]
  useFrame(({ clock }) => {
    const p = pr.current
    const t = descent(p)
    const w = lerp(1.3, 0.16, t)
    const k = (1 - seg(p, 0.82, 0.9)) * (0.85 + Math.sin(clock.elapsedTime * 2.4) * 0.15 * (1 - t))
    if (g.current) g.current.children.forEach((c, i) => {
      if (i < 2) c.scale.set(1, w, 1)
      else c.scale.set(w, 1, 1)
    })
    mats.current.forEach((m) => m && (m.opacity = k))
    if (fill.current) fill.current.opacity = (1 - t) * (0.22 + Math.sin(clock.elapsedTime * 2.4) * 0.08)
  })
  return (
    <group>
      <group ref={g}>
        {segs.map(([x, z, w, d], i) => (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.06, z]} renderOrder={2}>
            <planeGeometry args={[w, d]} />
            <meshBasicMaterial ref={(m) => { if (m) mats.current[i] = m }} color="#fff6dc" transparent opacity={0} depthWrite={false} fog={false} />
          </mesh>
        ))}
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[LCX, 0.05, 0]} renderOrder={2}>
        <planeGeometry args={[LW, LD]} />
        <meshBasicMaterial ref={fill} color="#fff6dc" transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Survey stakes at the four corners */
function Survey({ pr }: { pr: PR }) {
  const g = useRef<THREE.Group>(null)
  const corners: [number, number][] = [[LOT.x0, LOT.z0], [LOT.x1, LOT.z0], [LOT.x1, LOT.z1], [LOT.x0, LOT.z1]]
  useFrame(() => {
    const k = seg(pr.current, 0.16, 0.26)
    const out = 1 - seg(pr.current, 0.8, 0.9)
    if (g.current) g.current.children.forEach((c, i) => {
      const kk = clamp(k * 4 - i * 0.6) * out
      c.scale.setScalar(Math.max(0.001, kk))
      c.visible = kk > 0.01
    })
  })
  return (
    <group ref={g}>
      {corners.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <boxGeometry args={[0.12, 1.2, 0.12]} />
            <meshStandardMaterial color={C.wood} />
          </mesh>
          <mesh position={[0.22, 1.1, 0]}>
            <boxGeometry args={[0.45, 0.25, 0.02]} />
            <meshStandardMaterial color="#ff5a36" emissive="#ff5a36" emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** New cap on the seawall plus a dock into the canal */
function Seawall({ pr }: { pr: PR }) {
  const g = useRef<THREE.Group>(null)
  const dock = useRef<THREE.Group>(null)
  useFrame(() => {
    const k = seg(pr.current, 0.3, 0.4)
    if (g.current) { g.current.scale.y = Math.max(0.001, k); g.current.visible = k > 0.01 }
    const d = seg(pr.current, 0.36, 0.46)
    if (dock.current) { dock.current.scale.z = Math.max(0.001, d); dock.current.visible = d > 0.01 }
  })
  return (
    <group>
      <group ref={g} position={[LCX, 0, LOT.z0]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[LW, 0.9, 0.5]} />
          <meshStandardMaterial color="#d9dad8" roughness={0.9} />
        </mesh>
      </group>
      <group ref={dock} position={[LCX + 3, 0, LOT.z0 - 0.25]}>
        <mesh position={[0, 0.45, -1.6]} castShadow receiveShadow>
          <boxGeometry args={[9, 0.18, 3.2]} />
          <meshStandardMaterial color="#b7895a" roughness={0.85} />
        </mesh>
        {[-4.2, 0, 4.2].map((x) => (
          <mesh key={x} position={[x, 0.2, -3.1]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 1.4, 8]} />
            <meshStandardMaterial color="#8a6a48" />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* The house: foundation → frame → walls → roof → finish */
function House({ pr }: { pr: PR }) {
  const slab = useRef<THREE.Mesh>(null)
  const frame1 = useRef<THREE.Group>(null)
  const deck2 = useRef<THREE.Mesh>(null)
  const frame2 = useRef<THREE.Group>(null)
  const walls1 = useRef<THREE.Group>(null)
  const walls2 = useRef<THREE.Group>(null)
  const garage = useRef<THREE.Group>(null)
  const roofs = useRef<THREE.Group>(null)
  const glow = useRef<THREE.MeshStandardMaterial[]>([])
  const pool = useRef<THREE.Mesh>(null)
  const poolShell = useRef<THREE.Mesh>(null)
  const lanai = useRef<THREE.Group>(null)

  // footprint
  const F1 = { w: 13, d: 9, h: 3.4 }
  const F2 = { w: 10, d: 7.5, h: 3.1 }
  const base = 1.0 // elevated slab height

  const studs = useMemo(() => {
    const pts: [number, number][] = []
    for (let x = -F1.w / 2; x <= F1.w / 2 + 0.01; x += 1.3) { pts.push([x, -F1.d / 2]); pts.push([x, F1.d / 2]) }
    for (let z = -F1.d / 2 + 1.3; z < F1.d / 2; z += 1.3) { pts.push([-F1.w / 2, z]); pts.push([F1.w / 2, z]) }
    return pts
  }, [F1.w, F1.d])
  const studs2 = useMemo(() => {
    const pts: [number, number][] = []
    for (let x = -F2.w / 2; x <= F2.w / 2 + 0.01; x += 1.25) { pts.push([x, -F2.d / 2]); pts.push([x, F2.d / 2]) }
    for (let z = -F2.d / 2 + 1.25; z < F2.d / 2; z += 1.25) { pts.push([-F2.w / 2, z]); pts.push([F2.w / 2, z]) }
    return pts
  }, [F2.w, F2.d])

  useFrame(() => {
    const p = pr.current
    const kSlab = seg(p, 0.28, 0.38)
    if (slab.current) { slab.current.scale.y = Math.max(0.001, kSlab); slab.current.position.y = (base * kSlab) / 2; slab.current.visible = kSlab > 0.01 }
    if (poolShell.current) { const k = seg(p, 0.32, 0.4); poolShell.current.scale.set(1, Math.max(0.001, k), 1); poolShell.current.visible = k > 0.01 }

    const kF1 = seg(p, 0.42, 0.5)
    if (frame1.current) frame1.current.children.forEach((c, i) => { const kk = clamp(kF1 * 1.6 - (i / frame1.current!.children.length) * 0.6); c.scale.y = Math.max(0.001, kk); c.visible = kk > 0.01 })
    const kD2 = seg(p, 0.49, 0.53)
    if (deck2.current) { deck2.current.scale.set(Math.max(0.001, kD2), 1, Math.max(0.001, kD2)); deck2.current.visible = kD2 > 0.01 }
    const kF2 = seg(p, 0.52, 0.58)
    if (frame2.current) frame2.current.children.forEach((c, i) => { const kk = clamp(kF2 * 1.6 - (i / frame2.current!.children.length) * 0.6); c.scale.y = Math.max(0.001, kk); c.visible = kk > 0.01 })

    const kW1 = seg(p, 0.58, 0.66)
    if (walls1.current) walls1.current.children.forEach((c, i) => { const kk = clamp(kW1 * 1.8 - i * 0.12); c.scale.y = Math.max(0.001, kk); c.visible = kk > 0.01 })
    if (garage.current) { const k = seg(p, 0.6, 0.68); garage.current.scale.y = Math.max(0.001, k); garage.current.visible = k > 0.01 }
    const kW2 = seg(p, 0.64, 0.72)
    if (walls2.current) walls2.current.children.forEach((c, i) => { const kk = clamp(kW2 * 1.8 - i * 0.12); c.scale.y = Math.max(0.001, kk); c.visible = kk > 0.01 })

    const kR = seg(p, 0.7, 0.78)
    if (roofs.current) roofs.current.children.forEach((c, i) => {
      const kk = clamp(kR * 1.5 - i * 0.25)
      c.visible = kk > 0.01
      c.position.y = (c.userData.y as number) + (1 - kk) * 6
      ;(c as THREE.Mesh).scale.setScalar(Math.max(0.001, lerp(0.85, 1, kk)))
    })
    if (frame1.current) frame1.current.visible = kW1 < 0.99
    if (frame2.current) frame2.current.visible = kW2 < 0.99

    const kL = seg(p, 0.8, 0.92)
    glow.current.forEach((m) => { if (m) { m.emissiveIntensity = kL * 1.1; m.color.set(C.glass) } })
    if (pool.current) { const k = seg(p, 0.76, 0.84); pool.current.scale.set(1, 1, 1); pool.current.position.y = lerp(-0.6, base - 0.12, k); pool.current.visible = k > 0.01 }
    if (lanai.current) { const k = seg(p, 0.74, 0.82); lanai.current.scale.setScalar(Math.max(0.001, k)); lanai.current.visible = k > 0.01 }
  })

  const win = (key: string, pos: [number, number, number], size: [number, number, number]) => (
    <mesh key={key} position={pos}>
      <boxGeometry args={size} />
      <meshStandardMaterial ref={(m) => { if (m && !glow.current.includes(m)) glow.current.push(m) }} color={C.glass} emissive="#ffb45c" emissiveIntensity={0} roughness={0.1} metalness={0.4} />
    </mesh>
  )

  // hip roof: 4-sided pyramid stretched to the footprint
  const hip = (w: number, d: number, h: number, y: number, x = 0, z = 0) => <HipRoof key={`${x}-${z}-${y}`} w={w} d={d} h={h} y={y} x={x} z={z} />

  return (
    <group>
      {/* elevated slab */}
      <mesh ref={slab} castShadow receiveShadow position={[0, base / 2, 0]}>
        <boxGeometry args={[F1.w + 7, base, F1.d + 4]} />
        <meshStandardMaterial color={C.concrete} roughness={0.95} />
      </mesh>
      {/* pool shell + water (behind house, toward canal) */}
      <mesh ref={poolShell} position={[1.5, base / 2 + 0.02, -8.2]} receiveShadow>
        <boxGeometry args={[9, base, 3.2]} />
        <meshStandardMaterial color="#e9edf0" />
      </mesh>
      <mesh ref={pool} position={[1.5, base - 0.12, -8.2]}>
        <boxGeometry args={[8.4, 0.08, 2.6]} />
        <meshStandardMaterial color="#38c6e8" emissive="#1aa6d6" emissiveIntensity={0.55} roughness={0.05} metalness={0.2} />
      </mesh>

      {/* framing floor 1 */}
      <group ref={frame1} position={[0, base, 0]}>
        {studs.map(([x, z], i) => (
          <mesh key={i} position={[x, F1.h / 2, z]} castShadow>
            <boxGeometry args={[0.18, F1.h, 0.18]} />
            <meshStandardMaterial color={C.wood} />
          </mesh>
        ))}
      </group>
      {/* floor 2 deck */}
      <mesh ref={deck2} position={[0, base + F1.h + 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[F1.w + 0.3, 0.25, F1.d + 0.3]} />
        <meshStandardMaterial color={C.concrete} />
      </mesh>
      {/* framing floor 2 */}
      <group ref={frame2} position={[0.8, base + F1.h + 0.25, -0.4]}>
        {studs2.map(([x, z], i) => (
          <mesh key={i} position={[x, F2.h / 2, z]} castShadow>
            <boxGeometry args={[0.16, F2.h, 0.16]} />
            <meshStandardMaterial color={C.wood} />
          </mesh>
        ))}
      </group>

      {/* walls floor 1 */}
      <group ref={walls1} position={[0, base, 0]}>
        <mesh position={[0, F1.h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[F1.w, F1.h, F1.d]} />
          <meshStandardMaterial color={C.wall} roughness={0.8} />
        </mesh>
        {/* front windows + door */}
        {win('f1', [-3.6, 1.7, F1.d / 2 + 0.03], [1.6, 2.2, 0.06])}
        {win('f2', [3.8, 1.7, F1.d / 2 + 0.03], [2.4, 2.2, 0.06])}
        <mesh position={[0.4, 1.35, F1.d / 2 + 0.05]}>
          <boxGeometry args={[1.5, 2.7, 0.08]} />
          <meshStandardMaterial color="#6b4a2f" roughness={0.6} />
        </mesh>
        {/* back glass wall to the water */}
        {win('b1', [0, 1.6, -F1.d / 2 - 0.03], [F1.w - 1.6, 2.6, 0.06])}
        {win('s1', [F1.w / 2 + 0.03, 1.7, 0], [0.06, 2.2, 3])}
        {win('s2', [-F1.w / 2 - 0.03, 1.7, -1.5], [0.06, 2.2, 2.5])}
      </group>
      {/* garage wing */}
      <group ref={garage} position={[-F1.w / 2 - 2.6, base, 1.5]}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 3, 6]} />
          <meshStandardMaterial color={C.wall} />
        </mesh>
        <mesh position={[0, 1.2, 3.03]}>
          <boxGeometry args={[4.2, 2.3, 0.06]} />
          <meshStandardMaterial color="#7a5434" roughness={0.5} />
        </mesh>
      </group>
      {/* walls floor 2 */}
      <group ref={walls2} position={[0.8, base + F1.h + 0.25, -0.4]}>
        <mesh position={[0, F2.h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[F2.w, F2.h, F2.d]} />
          <meshStandardMaterial color={C.wall} roughness={0.8} />
        </mesh>
        {win('u1', [-3, 1.6, F2.d / 2 + 0.03], [1.2, 1.8, 0.06])}
        {win('u2', [-0.8, 1.6, F2.d / 2 + 0.03], [1.2, 1.8, 0.06])}
        {win('u3', [2.6, 1.6, F2.d / 2 + 0.03], [2.4, 1.8, 0.06])}
        {win('u4', [0, 1.5, -F2.d / 2 - 0.03], [F2.w - 2, 2, 0.06])}
        {win('u5', [F2.w / 2 + 0.03, 1.6, 0], [0.06, 1.8, 2.4])}
        {/* balcony rail */}
        <mesh position={[0, 0.5, -F2.d / 2 - 0.9]}>
          <boxGeometry args={[F2.w - 1, 0.08, 0.08]} />
          <meshStandardMaterial color={C.trim} />
        </mesh>
      </group>

      {/* roofs */}
      <group ref={roofs}>
        {hip(F1.w + 1.4, F1.d + 1.4, 1.6, base + F1.h + 0.9)}
        {hip(5.9, 6.8, 1.4, base + 3 + 0.7, -F1.w / 2 - 2.6, 1.5)}
        {hip(F2.w + 1.2, F2.d + 1.2, 1.9, base + F1.h + 0.25 + F2.h + 0.95, 0.8, -0.4)}
      </group>

      {/* lanai furniture + driveway + palms */}
      <group ref={lanai}>
        <mesh position={[-F1.w / 2 - 2.6, 0.04, 11]} rotation-x={-Math.PI / 2} receiveShadow renderOrder={3}>
          <planeGeometry args={[4.6, 13]} />
          <meshStandardMaterial color="#cfc6b6" />
        </mesh>
        <mesh position={[0.4, 0.04, 9.5]} rotation-x={-Math.PI / 2} receiveShadow renderOrder={3}>
          <planeGeometry args={[1.6, 10]} />
          <meshStandardMaterial color="#cfc6b6" />
        </mesh>
        {[-3, -1.3].map((x) => (
          <RoundedBox key={x} args={[1.2, 0.25, 0.6]} radius={0.08} position={[x + 1.5, base + 0.2, -6]} castShadow>
            <meshStandardMaterial color="#ffffff" />
          </RoundedBox>
        ))}
        {(
          [
            [-10.5, 14, 1.1], [9.5, 14.5, 1], [10.5, 6, 0.9], [-10.5, -12, 1.2], [10.5, -14, 1.05], [-6.5, 16, 0.8], [5, 16, 0.85], [-2, -19, 0.95],
          ] as [number, number, number][]
        ).map(([x, z, s], i) => (
          <Palm key={i} position={[x, 0, z]} scale={s} seed={i} />
        ))}
        {/* hedges */}
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[-4 + i * 1.6, 0.4, 7.2]} castShadow>
            <sphereGeometry args={[0.55, 10, 8]} />
            <meshStandardMaterial color="#3f7a35" roughness={1} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function HipRoof({ w, d, h, x, y, z }: { w: number; d: number; h: number; x: number; y: number; z: number }) {
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(Math.SQRT2 / 2, h, 4, 1)
    g.rotateY(Math.PI / 4)
    g.scale(w, 1, d)
    return g
  }, [w, d, h])
  return (
    <mesh geometry={geo} position={[x, y, z]} userData={{ y }} castShadow>
      <meshStandardMaterial color={C.roof} metalness={0.55} roughness={0.35} />
    </mesh>
  )
}

function Palm({ position, scale = 1, seed = 0 }: { position: [number, number, number]; scale?: number; seed?: number }) {
  const lean = ((seed % 3) - 1) * 0.12
  return (
    <group position={position} scale={scale} rotation-z={lean}>
      <mesh position={[0, 2.6, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.2, 5.2, 7]} />
        <meshStandardMaterial color="#8a7356" roughness={1} />
      </mesh>
      {Array.from({ length: 11 }).map((_, i) => {
        const a = (i / 11) * Math.PI * 2 + seed
        return (
          <group key={i} position={[0, 5.1, 0]} rotation={[0, -a, 0]}>
            <mesh position={[1.1, -0.35, 0]} rotation={[0, 0, -Math.PI / 2 - 0.45]} castShadow>
              <coneGeometry args={[0.32, 2.8, 4, 1]} />
              <meshStandardMaterial color={i % 2 ? '#3f7a38' : '#4e8c44'} roughness={0.9} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function Scene({ p }: { p: MotionValue<number> }) {
  const pr = useP(p)
  return (
    <>
      <Sky pr={pr} />
      <Lights pr={pr} />
      <Environment resolution={128}>
        <Lightformer intensity={2} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[40, 40, 1]} />
        <Lightformer intensity={1.2} color="#cfe4ff" position={[-20, 5, 10]} scale={[30, 10, 1]} />
        <Lightformer intensity={0.8} color="#ffe2b8" position={[20, 4, -10]} scale={[30, 8, 1]} />
      </Environment>
      <CameraRig pr={pr} />
      <Satellite pr={pr} />
      <LotSurface pr={pr} />
      <LotLines pr={pr} />
      <Survey pr={pr} />
      <Seawall pr={pr} />
      <group position={[LCX, 0, 2]}>
        <House pr={pr} />
      </group>
      <ContactShadows position={[LCX, 0.03, 3]} opacity={0.4} scale={34} blur={2.4} far={12} />
    </>
  )
}

/* ─────────── section ─────────── */
export function BuildScene() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useTransform(scrollYProgress, [0, 0.92], [0, 1], { clamp: true })
  const [active, setActive] = useState(0)
  useMotionValueEvent(p, 'change', (v) => {
    let i = 0
    STAGES.forEach((s, k) => { if (v >= s.at) i = k })
    setActive(i)
  })
  const bar = useTransform(p, [0, 1], ['0%', '100%'])
  const photo = useTransform(scrollYProgress, [0.9, 1], [0, 1])
  const photoScale = useTransform(scrollYProgress, [0.9, 1], [1.08, 1])
  const capOpacity = useTransform(scrollYProgress, [0.88, 0.93], [1, 0])

  return (
    <section ref={ref} id="build" className="relative h-[200vh] bg-ink md:h-[380vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <Canvas shadows dpr={[1, 1.5]} camera={{ fov: 38, position: [0, 260, 1], near: 0.5, far: 6000 }} gl={{ antialias: true }}>
          <Scene p={p} />
        </Canvas>

        {/* gradient for legibility */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(5,15,38,.85)_0%,rgba(5,15,38,.55)_32%,transparent_60%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-ink via-ink/85 to-transparent md:hidden" />

        {/* captions */}
        <motion.div style={{ opacity: capOpacity }} className="pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-5 pb-20 sm:px-8 md:justify-center md:pb-0">
          <div className="max-w-md">
            <span className="font-serif text-xl text-sage italic">From land to home</span>
            <div className="relative mt-4 h-[220px] sm:h-[240px]">
              {STAGES.map((s, i) => (
                <motion.div
                  key={s.k}
                  className="absolute inset-0"
                  initial={false}
                  animate={{ opacity: active === i ? 1 : 0, y: active === i ? 0 : active > i ? -24 : 24, filter: active === i ? 'blur(0px)' : 'blur(8px)' }}
                  transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
                >
                  <div className="font-display text-[13px] font-semibold tracking-[0.18em] text-white/70 uppercase">
                    {String(i + 1).padStart(2, '0')} · {s.k}
                  </div>
                  <h2 className="mt-3 font-display text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-white sm:text-5xl">{s.t}</h2>
                  <p className="mt-4 text-[17px] leading-relaxed text-mist">{s.d}</p>
                </motion.div>
              ))}
            </div>
            <div className="mt-6 flex gap-1.5">
              {STAGES.map((s, i) => (
                <div key={s.k} className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                  <motion.div className="h-full bg-white" animate={{ width: active >= i ? '100%' : '0%' }} transition={{ duration: 0.4 }} />
                </div>
              ))}
            </div>
            <motion.div className="mt-3 h-px bg-white/0" style={{ width: bar }} />
          </div>
        </motion.div>

        {/* reveal: the real house */}
        <motion.div style={{ opacity: photo }} className="pointer-events-none absolute inset-0">
          <motion.img style={{ scale: photoScale }} src="./projects/magnolia-55.webp" alt="826 Magnolia Court, completed, at twilight" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-16 sm:px-8">
            <div className="font-serif text-xl text-sage italic">The real thing</div>
            <div className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-white sm:text-6xl">826 Magnolia Court</div>
            <div className="mt-2 text-lg text-mist">Marco Island, Florida</div>
          </div>
        </motion.div>

        <motion.div style={{ opacity: useTransform(scrollYProgress, [0, 0.04], [1, 0]) }} className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-[13px] text-white/70">
          Scroll to build
        </motion.div>
      </div>
    </section>
  )
}
