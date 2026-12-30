import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { BoxGeometry, ConeGeometry, type Group } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { BOARD } from '../data/board'
import type { Game } from '../game/types'
import { GAP, PLACES, TOP } from './layout'
import { CALM, clamp01, pop } from './motion'
import { PAWN_COLOR } from './Pawns'
import { drawTile, tileKey, type Icons } from './textures'

const BODIES = new Map<string, RoundedBoxGeometry>()
function body(w: number, d: number) {
  const key = `${w}x${d}`
  if (!BODIES.has(key)) BODIES.set(key, new RoundedBoxGeometry(w - GAP, TOP, d - GAP, 3, 0.07))
  return BODIES.get(key)!
}

const WALL = new BoxGeometry(0.26, 0.2, 0.24)
const ROOF = new ConeGeometry(0.24, 0.17, 4)
const HALL = new BoxGeometry(0.62, 0.3, 0.3)
const PILLAR = new BoxGeometry(0.05, 0.24, 0.05)

/** Muncul dari nol, lewat sedikit, lalu diam. */
export function Pop({ children, ...props }: { children: ReactNode; position?: [number, number, number]; 'rotation-y'?: number }) {
  const ref = useRef<Group>(null)
  const start = useRef<number | null>(null)
  useFrame(() => {
    if (!ref.current || start.current === -1) return
    start.current ??= performance.now()
    const t = CALM ? 1 : clamp01((performance.now() - start.current) / 520)
    ref.current.scale.setScalar(Math.max(0.001, pop(t)))
    if (t === 1) start.current = -1
  })
  return <group ref={ref} scale={0.001} {...props}>{children}</group>
}

function House({ color }: { color: string }) {
  return (
    <>
      <mesh geometry={WALL} position-y={0.1} castShadow><meshStandardMaterial color="#fffaf0" /></mesh>
      <mesh geometry={ROOF} position-y={0.285} rotation-y={Math.PI / 4} castShadow><meshStandardMaterial color={color} flatShading /></mesh>
      <mesh position={[0, 0.06, 0.122]}><planeGeometry args={[0.07, 0.12]} /><meshStandardMaterial color="#7a4a2b" /></mesh>
    </>
  )
}

function Mansion({ color }: { color: string }) {
  return (
    <>
      <mesh geometry={HALL} position-y={0.15} castShadow><meshStandardMaterial color="#fffaf0" /></mesh>
      <mesh position-y={0.39} rotation-y={Math.PI / 4} scale={[1.25, 1, 1.25]} castShadow>
        <coneGeometry args={[0.34, 0.24, 4]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      {[-0.21, -0.07, 0.07, 0.21].map((x) => (
        <mesh key={x} geometry={PILLAR} position={[x, 0.12, 0.19]}><meshStandardMaterial color="#f2d28a" /></mesh>
      ))}
      <mesh position-y={0.56}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#ffd02e" /></mesh>
    </>
  )
}

/** Gubuk penanda tanah yang sudah dibeli tetapi belum dibangun. */
function Hut({ color }: { color: string }) {
  return (
    <>
      <mesh geometry={WALL} position-y={0.07} scale={[0.75, 0.7, 0.75]} castShadow><meshStandardMaterial color="#c89a5b" /></mesh>
      <mesh geometry={ROOF} position-y={0.2} rotation-y={Math.PI / 4} scale={[0.9, 0.75, 0.9]} castShadow><meshStandardMaterial color="#8a6136" flatShading /></mesh>
      <mesh position={[0, 0.05, 0.092]}><planeGeometry args={[0.06, 0.09]} /><meshStandardMaterial color={color} /></mesh>
    </>
  )
}

/** Bendera pemilik dan gubuk muncul saat tanah dibeli. Rumah menggantikan gubuknya saat dibangun. */
function Estate({ level, color, facing }: { level: number; color: string; facing: number }) {
  return (
    <group rotation-y={facing} position-y={TOP}>
      <Pop position={[0.42, 0, -0.68]}>
        <mesh position-y={0.24} castShadow><cylinderGeometry args={[0.018, 0.018, 0.48, 6]} /><meshStandardMaterial color="#fffaf0" /></mesh>
        <mesh position={[-0.12, 0.39, 0]} castShadow><boxGeometry args={[0.23, 0.16, 0.02]} /><meshStandardMaterial color={color} /></mesh>
      </Pop>
      {level === 0 && <Pop key="gubuk" position={[0, 0, -0.55]}><Hut color={color} /></Pop>}
      {level === 3 ? (
        <Pop key="gedong" position={[0, 0, -0.55]}><Mansion color={color} /></Pop>
      ) : (
        Array.from({ length: level }, (_, i) => (
          <Pop key={i} position={[level === 1 ? 0 : i ? 0.22 : -0.22, 0, -0.55]}><House color={color} /></Pop>
        ))
      )}
    </group>
  )
}

function Tile({ game, index, icons, small, hovered, fonts, onOpen, onHover }: {
  game: Game
  index: number
  icons: Icons
  small: boolean
  fonts: number
  hovered: boolean
  onOpen: (tile: number) => void
  onHover: (tile: number | null) => void
}) {
  const { x, z, w, d, inX, inZ, corner } = PLACES[index]
  const key = tileKey(game, index)
  const texture = useMemo(() => drawTile(game, index, icons, small), [key, index, icons, small, fonts])
  useEffect(() => () => texture.dispose(), [texture])

  const land = game.lands[index]
  const owner = land && !land.tol && typeof land.owner === 'number' ? game.players[land.owner] : null
  const here = game.players[game.turn].pos === index && game.phase.name !== 'over'

  return (
    <group position={[x, hovered ? 0.07 : 0, z]}>
      {here && (
        <mesh position-y={0.05} geometry={body(w + 0.13, d + 0.13)}>
          <meshBasicMaterial color="#ff8a75" />
        </mesh>
      )}
      <mesh
        geometry={body(w, d)}
        position-y={TOP / 2}
        castShadow
        receiveShadow
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation()
          if (e.delta < 8) onOpen(index)
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          if (e.pointerType === 'mouse') onHover(index)
        }}
        onPointerOut={() => onHover(null)}
      >
        <meshStandardMaterial color="#fff6e6" roughness={0.8} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={TOP + 0.004} receiveShadow raycast={() => null}>
        <planeGeometry args={[w - GAP - 0.02, d - GAP - 0.02]} />
        <meshStandardMaterial map={texture} alphaTest={0.5} roughness={0.85} />
      </mesh>
      {owner && !corner && (
        <Estate key={owner.pawn} level={land.level} color={PAWN_COLOR[owner.pawn]} facing={Math.atan2(-inX, -inZ)} />
      )}
    </group>
  )
}

export function Tiles(props: {
  game: Game
  icons: Icons
  small: boolean
  fonts: number
  hover: number | null
  onOpen: (tile: number) => void
  onHover: (tile: number | null) => void
}) {
  const { hover, ...rest } = props
  return BOARD.map((_, i) => <Tile key={i} index={i} hovered={hover === i} {...rest} />)
}
