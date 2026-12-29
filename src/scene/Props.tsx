import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, type ReactNode } from 'react'
import type { Group, Mesh, MeshBasicMaterial } from 'three'
import { BOARD } from '../data/board'
import { isToll } from '../game/engine'
import type { Game } from '../game/types'
import type { Fx } from '../lib/fx'
import { PLACES, TOP } from './layout'
import { easeInOut, span } from './motion'

type Vec = [number, number, number]

function Block({ at, size, color, turn }: { at: Vec; size: Vec; color: string; turn?: Vec }) {
  return (
    <mesh position={at} rotation={turn} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  )
}

/** Palang bergaris merah-putih yang memanjang ke arah z. */
export function Barrier({ length = 1.15 }: { length?: number }) {
  const count = 6
  return Array.from({ length: count }, (_, i) => (
    <Block
      key={i}
      at={[0, 0, ((i + 0.5) * length) / count]}
      size={[0.06, 0.08, length / count]}
      color={i % 2 ? '#ffffff' : '#e23b3b'}
    />
  ))
}

/** Detik sejak kejadian ini terakhir terjadi di petak ini. */
function useFxClock(fx: Fx | null, kind: Fx['kind'], tile: number) {
  const start = useRef(-Infinity)
  const id = fx?.kind === kind && fx.tile === tile ? fx.id : 0
  useEffect(() => {
    if (id > 0) start.current = performance.now()
  }, [id])
  return () => (performance.now() - start.current) / 1000
}

/** Benda pada petak. Sumbu z lokal menunjuk ke luar papan. */
function Spot({ tile, children }: { tile: number; children: ReactNode }) {
  const { x, z, inX, inZ } = PLACES[tile]
  return (
    <group position={[x, TOP, z]} rotation-y={Math.atan2(-inX, -inZ)}>
      {children}
    </group>
  )
}

const OPEN = 1.25

function TollGate({ tile, fx }: { tile: number; fx: Fx | null }) {
  const arm = useRef<Group>(null)
  const clock = useFxClock(fx, 'tol', tile)
  useFrame(() => {
    if (!arm.current) return
    const s = clock()
    const closed = s > 2 ? 0 : easeInOut(span(s, 0, 0.22)) - easeInOut(span(s, 0.5, 0.85))
    arm.current.rotation.x = -OPEN * (1 - closed)
  })
  return (
    <Spot tile={tile}>
      <Block at={[-0.3, 0.16, -0.58]} size={[0.2, 0.32, 0.2]} color="#ffb43d" />
      <Block at={[-0.3, 0.34, -0.58]} size={[0.26, 0.05, 0.26]} color="#0c2f3a" />
      <group ref={arm} position={[-0.3, 0.27, -0.46]}><Barrier /></group>
    </Spot>
  )
}

/** Palu hakim di sudut Sidang. Mengetuk dua kali, dengan gelombang di setiap ketukan. */
function Court({ tile, fx }: { tile: number; fx: Fx | null }) {
  const gavel = useRef<Group>(null)
  const rings = useRef<(Mesh | null)[]>([])
  const clock = useFxClock(fx, 'sidang', tile)
  useFrame(() => {
    const s = clock()
    if (gavel.current) {
      const hit = (at: number) => span(s, at - 0.12, at) - easeInOut(span(s, at + 0.03, at + 0.18))
      const lift = s < 1 ? span(s, 0, 0.18) - span(s, 0.8, 1) : 0
      const down = s < 1 ? Math.max(hit(0.3), hit(0.62)) : 0
      gavel.current.rotation.z = 0.12 + lift * 0.95 * (1 - down) - down * 0.12
    }
    rings.current.forEach((ring, i) => {
      if (!ring) return
      const t = span(s, 0.3 + i * 0.32, 0.85 + i * 0.32)
      ring.visible = t > 0 && t < 1
      ring.scale.setScalar(0.3 + t * 1.5)
      ;(ring.material as MeshBasicMaterial).opacity = 0.85 * (1 - t)
    })
  })
  return (
    <Spot tile={tile}>
      <group position={[0, 0, -0.42]}>
        <mesh position-y={0.05} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 0.1, 20]} />
          <meshStandardMaterial color="#6d3f22" />
        </mesh>
        <group ref={gavel} position={[0.62, 0.17, 0]}>
          <mesh position-x={-0.3} rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.03, 0.04, 0.6, 10]} />
            <meshStandardMaterial color="#b9793f" />
          </mesh>
          <mesh position-x={-0.62} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.34, 16]} />
            <meshStandardMaterial color="#8a5128" />
          </mesh>
          {[-0.12, 0.12].map((y) => (
            <mesh key={y} position={[-0.62, y, 0]}>
              <cylinderGeometry args={[0.122, 0.122, 0.035, 16]} />
              <meshStandardMaterial color="#ffd02e" />
            </mesh>
          ))}
        </group>
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => { rings.current[i] = el }} rotation-x={-Math.PI / 2} position-y={0.12} visible={false}>
            <ringGeometry args={[0.8, 0.95, 40]} />
            <meshBasicMaterial color="#ffffff" transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
    </Spot>
  )
}

function Stall({ tile }: { tile: number }) {
  return (
    <Spot tile={tile}>
      <group position={[0, 0, -0.42]}>
        <Block at={[0, 0.13, 0]} size={[0.8, 0.26, 0.3]} color="#a8693a" />
        <Block at={[0, 0.27, 0.02]} size={[0.88, 0.035, 0.38]} color="#e9cfa6" />
        {[-0.38, 0.38].map((x) => <Block key={x} at={[x, 0.42, -0.12]} size={[0.04, 0.84, 0.04]} color="#6d3f22" />)}
        {[-0.36, -0.18, 0, 0.18, 0.36].map((x, i) => (
          <Block key={x} at={[x, 0.82, 0.02]} size={[0.18, 0.03, 0.52]} color={i % 2 ? '#fffaf0' : '#e8604c'} turn={[0.28, 0, 0]} />
        ))}
        <mesh position={[0.12, 0.34, 0.06]} castShadow>
          <cylinderGeometry args={[0.07, 0.05, 0.11, 14]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.12, 0.397, 0.06]}>
          <cylinderGeometry args={[0.058, 0.058, 0.004, 14]} />
          <meshStandardMaterial color="#4a2a15" />
        </mesh>
      </group>
    </Spot>
  )
}

function CoinPile({ tile }: { tile: number }) {
  const piles = [[-0.3, 5], [0, 8], [0.3, 4]]
  return (
    <Spot tile={tile}>
      {piles.map(([x, count]) => (
        <group key={x} position={[x, 0, -0.45 + Math.abs(x) * 0.3]}>
          {Array.from({ length: count }, (_, i) => (
            <mesh key={i} position={[((i * 7) % 3) * 0.012, 0.025 + i * 0.047, ((i * 5) % 3) * 0.012]} castShadow>
              <cylinderGeometry args={[0.13, 0.13, 0.042, 18]} />
              <meshStandardMaterial color={i % 2 ? '#ffd75a' : '#f4b929'} metalness={0.25} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}
    </Spot>
  )
}

function SpeedCamera({ tile }: { tile: number }) {
  return (
    <Spot tile={tile}>
      <Block at={[0.32, 0.4, -0.6]} size={[0.05, 0.8, 0.05]} color="#5d6c75" />
      <Block at={[0.24, 0.8, -0.56]} size={[0.26, 0.15, 0.17]} color="#eef4f5" />
      <mesh position={[0.2, 0.8, -0.46]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.05, 0.05, 0.06, 14]} />
        <meshStandardMaterial color="#0c2f3a" />
      </mesh>
    </Spot>
  )
}

/** Benda kecil yang selalu ada di petak istimewa. */
export function Props({ game, fx }: { game: Game; fx: Fx | null }) {
  return BOARD.map(({ kind }, i) => {
    if (isToll(game, i)) return <TollGate key={i} tile={i} fx={fx} />
    if (kind === 'pengadilan') return <Court key={i} tile={i} fx={fx} />
    if (kind === 'warkop') return <Stall key={i} tile={i} />
    if (kind === 'start') return <CoinPile key={i} tile={i} />
    if (kind === 'tilang') return <SpeedCamera key={i} tile={i} />
    return null
  })
}
