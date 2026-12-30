import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { MathUtils, PerspectiveCamera, Spherical, Vector3, type DirectionalLight, type HemisphereLight, type PointLight } from 'three'
import { CALM, easeInOut, focus, mood } from './motion'

export interface Insets {
  left: number
  right: number
  top: number
  bottom: number
}

const HALF = 6.2
const CORNERS = [-HALF, HALF].flatMap((x) =>
  [-HALF, HALF].flatMap((z) => [new Vector3(x, -0.4, z), new Vector3(x, 0.7, z)]),
)
const CENTER = new Vector3(0, 0, 0)
/** Sejauh ini papan boleh digeser dari tengah. */
const ROAM = 6
const UP = new Vector3(0, 1, 0)
const RESET_MS = 750
const point = new Vector3()

/** Sudut pandang awal: isometrik di layar lebar, lebih dari atas di HP supaya papannya besar. */
export const view = (width: number, height: number) =>
  width > height ? { turn: Math.PI / 4, tilt: 0.78 } : { turn: Math.PI / 9, tilt: 0.62 }

function bounds(camera: PerspectiveCamera, turn: number, tilt: number, distance: number, w: number, h: number) {
  camera.position.setFromSphericalCoords(distance, tilt, turn)
  camera.lookAt(CENTER)
  camera.updateMatrixWorld()
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity]
  for (const corner of CORNERS) {
    point.copy(corner).project(camera)
    const x = ((point.x + 1) / 2) * w
    const y = ((1 - point.y) / 2) * h
    x0 = Math.min(x0, x)
    x1 = Math.max(x1, x)
    y0 = Math.min(y0, y)
    y1 = Math.max(y1, y)
  }
  return { w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }
}

/** Menempatkan kamera supaya seluruh papan pas di area yang tidak tertutup panel. */
export function Rig({ insets, reset }: { insets: Insets; reset: number }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const gl = useThree((s) => s.gl)
  const events = useThree((s) => s.events)
  const controls = useThree((s) => s.controls) as unknown as OrbitControlsImpl | null
  const flight = useRef<{ start: number; from: Spherical; target: Vector3 } | null>(null)
  const lastReset = useRef(reset)
  const { width, height } = useThree((s) => s.size)
  const [reach, setReach] = useState(30)
  const offset = useRef({ x: 0, y: 0 })
  const shaken = useRef(false)
  const { left, right, top, bottom } = insets
  const { turn, tilt } = view(width, height)

  useEffect(() => {
    const freeW = Math.max(120, width - left - right)
    const freeH = Math.max(120, height - top - bottom)
    camera.clearViewOffset()
    controls?.target.set(0, 0, 0)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    let [near, far] = [10, 110]
    for (let i = 0; i < 24; i++) {
      const mid = (near + far) / 2
      const box = bounds(camera, turn, tilt, mid, width, height)
      if (box.w > freeW || box.h > freeH) near = mid
      else far = mid
    }
    const box = bounds(camera, turn, tilt, far, width, height)
    const cx = left + freeW / 2
    const cy = top + freeH / 2
    offset.current = { x: box.cx - cx, y: box.cy - cy }
    camera.setViewOffset(width, height, offset.current.x, offset.current.y, width, height)
    focus.x = (cx / width) * 2 - 1
    focus.y = 1 - (cy / height) * 2
    setReach(far)
  }, [camera, width, height, left, right, top, bottom, turn, tilt, controls])

  // Dua jari yang dipuntir ikut memutar papan. Cubit dan geser sudah ditangani OrbitControls.
  useEffect(() => {
    const el = (events.connected ?? gl.domElement) as HTMLElement
    el.style.touchAction = 'none'
    if (!controls) return
    const fingers = new Map<number, { x: number; y: number }>()
    let last: number | null = null
    const angle = () => {
      const [a, b] = [...fingers.values()]
      return Math.atan2(b.y - a.y, b.x - a.x)
    }
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      last = fingers.size === 2 ? angle() : null
    }
    const move = (e: PointerEvent) => {
      if (!fingers.has(e.pointerId)) return
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (fingers.size !== 2 || last === null) return
      const now = angle()
      const twist = Math.atan2(Math.sin(now - last), Math.cos(now - last))
      last = now
      camera.position.sub(controls.target).applyAxisAngle(UP, twist).add(controls.target)
    }
    const up = (e: PointerEvent) => {
      fingers.delete(e.pointerId)
      last = null
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [gl, events, controls, camera])

  // Papan tidak bisa digeser sampai hilang dari layar.
  useEffect(() => {
    if (!controls) return
    const keep = () => {
      const { target } = controls
      const far = Math.hypot(target.x, target.z)
      const shift = new Vector3(far > ROAM ? target.x * (ROAM / far - 1) : 0, -target.y, far > ROAM ? target.z * (ROAM / far - 1) : 0)
      if (shift.lengthSq() < 1e-8) return
      target.add(shift)
      camera.position.add(shift)
    }
    const stop = () => {
      flight.current = null
    }
    controls.addEventListener('change', keep)
    controls.addEventListener('start', stop)
    return () => {
      controls.removeEventListener('change', keep)
      controls.removeEventListener('start', stop)
    }
  }, [controls, camera])

  useEffect(() => {
    if (lastReset.current === reset || !controls) return
    lastReset.current = reset
    const from = new Spherical().setFromVector3(camera.position.clone().sub(controls.target))
    // Lewat arah putar yang paling dekat.
    from.theta = turn + MathUtils.euclideanModulo(from.theta - turn + Math.PI, Math.PI * 2) - Math.PI
    flight.current = { start: performance.now(), from, target: controls.target.clone() }
  }, [reset, controls, camera, turn])

  useFrame(() => {
    if (!flight.current || !controls) return
    const { start, from, target } = flight.current
    const t = CALM ? 1 : Math.min(1, (performance.now() - start) / RESET_MS)
    const k = easeInOut(t)
    controls.target.copy(target).multiplyScalar(1 - k)
    camera.position
      .setFromSphericalCoords(
        MathUtils.lerp(from.radius, reach, k),
        MathUtils.lerp(from.phi, tilt, k),
        MathUtils.lerp(from.theta, turn, k),
      )
      .add(controls.target)
    if (t === 1) flight.current = null
  })

  useFrame(() => {
    if (mood.shake <= 0 && !shaken.current) return
    const power = mood.shake * 9
    const now = performance.now()
    shaken.current = mood.shake > 0
    camera.setViewOffset(
      width,
      height,
      offset.current.x + Math.sin(now / 17) * power,
      offset.current.y + Math.cos(now / 13) * power * 0.7,
      width,
      height,
    )
  })

  return (
    <OrbitControls
      makeDefault
      enablePan
      screenSpacePanning={false}
      enableDamping
      dampingFactor={0.09}
      minPolarAngle={0.12}
      maxPolarAngle={1.38}
      minDistance={reach * 0.3}
      maxDistance={reach * 1.4}
    />
  )
}

/** Cahaya papan. Satu lampu efek selalu ada, karena menambah lampu di tengah permainan bikin tersendat. */
export function Lights() {
  const sky = useRef<HemisphereLight>(null)
  const sun = useRef<DirectionalLight>(null)
  const glow = useRef<PointLight>(null)
  useFrame(() => {
    if (sky.current) sky.current.intensity = 2.1 * (1 - mood.dim * 0.45)
    if (sun.current) sun.current.intensity = 1.9 * (1 - mood.dim * 0.55)
    if (glow.current) {
      glow.current.position.set(mood.glow.x, mood.glow.y, mood.glow.z)
      glow.current.color.set(mood.glow.color)
      glow.current.intensity = mood.glow.power
    }
  })
  return (
    <>
      <hemisphereLight ref={sky} args={['#ffffff', '#8fc4c9', 2.1]} />
      <directionalLight
        ref={sun}
        position={[-5, 13, 7]}
        intensity={1.9}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      >
        <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10, 1, 32]} />
      </directionalLight>
      <pointLight ref={glow} intensity={0} distance={6} decay={1.4} />
    </>
  )
}
