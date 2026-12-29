import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { DoubleSide, Vector3, type Group } from 'three'
import type { Game, PawnId } from '../game/types'
import { hopMs, type Fx } from '../lib/fx'
import { standing, TOP } from './layout'
import { CALM, clamp01, easeInOut, span } from './motion'

/** Lebih pekat dari warna panel supaya pion menonjol di atas petak. */
export const PAWN_COLOR: Record<PawnId, string> = {
  ojol: '#1fae5a',
  emak: '#ee3f7d',
  pakrt: '#24459c',
  oren: '#ff8423',
  anakkos: '#8059dd',
  sultan: '#e9b51c',
}

const SKIN = '#e9b48a'
const INK = '#0c2f3a'

type Vec = [number, number, number]

function Ball({ at, r, color, scale }: { at: Vec; r: number; color: string; scale?: Vec }) {
  return (
    <mesh position={at} scale={scale} castShadow>
      <sphereGeometry args={[r, 20, 14]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  )
}

function Box({ at, size, color, turn }: { at: Vec; size: Vec; color: string; turn?: Vec }) {
  return (
    <mesh position={at} rotation={turn} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  )
}

const Eyes = ({ y = 0.68, z = 0.165 }) => (
  <>
    <Ball at={[-0.065, y, z]} r={0.024} color={INK} />
    <Ball at={[0.065, y, z]} r={0.024} color={INK} />
  </>
)

/** Topi setengah bola. */
function Dome({ y, r, color }: { y: number; r: number; color: string }) {
  return (
    <mesh position-y={y} castShadow>
      <sphereGeometry args={[r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color={color} roughness={0.35} side={DoubleSide} />
    </mesh>
  )
}

function Head({ id }: { id: PawnId }) {
  const color = PAWN_COLOR[id]
  switch (id) {
    case 'ojol':
      return (
        <>
          <Ball at={[0, 0.66, 0]} r={0.18} color={SKIN} />
          <Eyes />
          <Dome y={0.69} r={0.215} color="#17914a" />
          <Box at={[0, 0.7, 0.2]} size={[0.26, 0.03, 0.12]} color="#0f6d36" />
          <Box at={[0, 0.86, 0.02]} size={[0.05, 0.1, 0.24]} color="#ffffff" />
        </>
      )
    case 'emak':
      return (
        <>
          <Ball at={[0, 0.66, -0.02]} r={0.215} color={color} />
          <mesh position={[0, 0.46, 0]} castShadow>
            <coneGeometry args={[0.24, 0.26, 20]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <Ball at={[0, 0.66, 0.075]} r={0.15} color={SKIN} />
          <Box at={[-0.07, 0.69, 0.215]} size={[0.1, 0.07, 0.03]} color={INK} />
          <Box at={[0.07, 0.69, 0.215]} size={[0.1, 0.07, 0.03]} color={INK} />
        </>
      )
    case 'pakrt':
      return (
        <>
          <Ball at={[0, 0.66, 0]} r={0.18} color={SKIN} />
          <Eyes />
          <Box at={[0, 0.605, 0.175]} size={[0.13, 0.03, 0.03]} color={INK} />
          <mesh position-y={0.81} castShadow>
            <cylinderGeometry args={[0.15, 0.175, 0.15, 20]} />
            <meshStandardMaterial color="#171c26" roughness={0.9} />
          </mesh>
        </>
      )
    case 'oren':
      return (
        <>
          <Ball at={[0, 0.66, 0]} r={0.2} color={color} scale={[1.08, 0.95, 1]} />
          <Eyes y={0.69} z={0.185} />
          <Ball at={[0, 0.63, 0.19]} r={0.035} color="#ffd9c2" />
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.125, 0.85, 0]} rotation-z={side * -0.25} castShadow>
              <coneGeometry args={[0.075, 0.16, 4]} />
              <meshStandardMaterial color={color} flatShading />
            </mesh>
          ))}
          <Box at={[0, 0.84, 0.06]} size={[0.03, 0.03, 0.14]} color="#b85a10" />
          <mesh position={[0, 0.24, -0.22]} rotation-x={-0.7} castShadow>
            <cylinderGeometry args={[0.03, 0.04, 0.34, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </>
      )
    case 'anakkos':
      return (
        <>
          <Ball at={[0, 0.66, 0]} r={0.18} color={SKIN} />
          <Eyes />
          <Dome y={0.7} r={0.2} color="#4a2f1b" />
          {[[-0.1, 0.86, 0.06], [0.06, 0.9, 0.03], [0.13, 0.82, -0.05]].map((at, i) => (
            <Ball key={i} at={at as Vec} r={0.075} color="#4a2f1b" />
          ))}
        </>
      )
    case 'sultan':
      return (
        <>
          <Ball at={[0, 0.66, 0]} r={0.18} color={SKIN} />
          <Box at={[0, 0.69, 0.175]} size={[0.24, 0.06, 0.03]} color={INK} />
          <mesh position-y={0.84} castShadow>
            <cylinderGeometry args={[0.17, 0.15, 0.1, 8, 1, true]} />
            <meshStandardMaterial color="#ffd02e" metalness={0.2} roughness={0.3} side={DoubleSide} />
          </mesh>
          {Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[Math.sin(i * 1.257) * 0.16, 0.92, Math.cos(i * 1.257) * 0.16]}>
              <coneGeometry args={[0.04, 0.1, 6]} />
              <meshStandardMaterial color="#ffd02e" roughness={0.3} />
            </mesh>
          ))}
        </>
      )
  }
}

function Figure({ id }: { id: PawnId }) {
  const color = PAWN_COLOR[id]
  return (
    <>
      <mesh position-y={0.05} castShadow>
        <cylinderGeometry args={[0.22, 0.25, 0.1, 24]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position-y={0.3} castShadow>
        <cylinderGeometry args={[0.11, 0.19, 0.42, 20]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position-y={0.115}>
        <torusGeometry args={[0.2, 0.018, 8, 24]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <Head id={id} />
    </>
  )
}

/** Jeruji Lapas: jatuh dari atas saat masuk, naik lagi saat bebas. */
function Cage({ closed }: { closed: boolean }) {
  const ref = useRef<Group>(null)
  const height = useRef(closed ? 0 : 4.5)
  const speed = useRef(0)
  const since = useRef(0)
  useLayoutEffect(() => {
    since.current = performance.now()
  }, [closed])
  useFrame((_, delta) => {
    const cage = ref.current
    if (!cage) return
    const dt = Math.min(delta, 0.05)
    if (CALM) height.current = closed ? 0 : 4.5
    else if (closed) {
      // Tunggu pionnya mendarat dulu di Lapas.
      if (height.current > 4 && performance.now() - since.current < 280) return
      speed.current += 38 * dt
      height.current -= speed.current * dt
      if (height.current <= 0) {
        height.current = 0
        speed.current = speed.current > 2 ? -speed.current * 0.25 : 0
      }
    } else {
      speed.current = 0
      height.current = Math.min(4.5, height.current + 6 * dt)
    }
    cage.position.y = height.current
    cage.visible = height.current < 4.4
  })
  return (
    <group ref={ref} visible={false}>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[Math.sin(i * 0.6283) * 0.31, 0.53, Math.cos(i * 0.6283) * 0.31]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 1.06, 6]} />
          <meshStandardMaterial color="#5d6c75" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {[0.03, 1.06].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2} castShadow>
          <torusGeometry args={[0.31, 0.035, 8, 24]} />
          <meshStandardMaterial color="#44525a" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

function Pawn({ id, x, z, jailed, active, ms, joy, facing }: {
  id: PawnId
  x: number
  z: number
  jailed: boolean
  active: boolean
  ms: number
  /** Nomor kejadian gajian terakhir pion ini, atau 0. */
  joy: number
  facing: number
}) {
  const root = useRef<Group>(null)
  const figure = useRef<Group>(null)
  const trip = useRef<{ from: Vector3; start: number; ms: number; high: number } | null>(null)
  const cheer = useRef(0)

  useLayoutEffect(() => {
    const at = root.current!.position
    if (at.lengthSq() === 0 || CALM) {
      at.set(x, TOP, z)
      return
    }
    const far = Math.hypot(at.x - x, at.z - z)
    // Bergeser memberi tempat, melompat ke petak sebelah, atau melayang jauh lewat tol dan Lapas.
    trip.current = {
      from: at.clone(),
      start: performance.now(),
      ms: far < 0.7 ? 160 : far < 2.4 ? ms * 0.94 : jailed ? 420 : 620,
      high: far < 0.7 ? 0 : far < 2.4 ? 0.55 : 2.2,
    }
  }, [x, z, ms, jailed])

  useLayoutEffect(() => {
    if (joy > 0) cheer.current = performance.now()
  }, [joy])

  useFrame(() => {
    const now = performance.now()
    const at = root.current
    const body = figure.current
    if (!at || !body) return
    let squash = 1
    if (trip.current) {
      const { from, start, ms: length, high } = trip.current
      const t = clamp01((now - start) / length)
      const k = easeInOut(t)
      at.position.set(from.x + (x - from.x) * k, TOP + high * 4 * t * (1 - t), from.z + (z - from.z) * k)
      if (high > 0) squash = 1 + Math.sin(t * Math.PI) * 0.12
      if (t === 1) trip.current = null
    }
    const party = CALM ? 1 : span(now - cheer.current, 0, 900)
    const jump = party < 1 ? Math.abs(Math.sin(party * Math.PI * 2)) * 0.6 * (1 - party * 0.5) : 0
    const idle = active && !CALM && !trip.current && !jailed ? Math.abs(Math.sin(now / 420)) * 0.05 : 0
    body.position.y = jump + idle
    body.rotation.y = facing + (party < 1 ? party * Math.PI * 2 : 0)
    body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash)).multiplyScalar(1.15)
  })

  return (
    <group ref={root}>
      {active && (
        <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
          <ringGeometry args={[0.28, 0.35, 32]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      )}
      <group ref={figure} scale={1.15}><Figure id={id} /></group>
      <Cage closed={jailed} />
    </group>
  )
}

export function Pawns({ game, fx, fast, facing }: { game: Game; fx: Fx | null; fast: boolean; facing: number }) {
  const alive = game.players.map((p, i) => ({ ...p, i })).filter((p) => p.alive)
  return alive.map((p) => {
    const mates = alive.filter((o) => o.pos === p.pos)
    const [x, z] = standing(p.pos, mates.findIndex((o) => o.i === p.i), mates.length)
    return (
      <Pawn
        key={p.i}
        id={p.pawn}
        x={x}
        z={z}
        jailed={p.jail > 0}
        active={p.i === game.turn && game.phase.name !== 'over'}
        ms={hopMs(fast)}
        joy={fx?.kind === 'gajian' && fx.player === p.i ? fx.id : 0}
        facing={facing}
      />
    )
  })
}
