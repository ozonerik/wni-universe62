import { useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Matrix4, Object3D, Quaternion, Vector3, type Group, type InstancedMesh, type Mesh, type MeshBasicMaterial, type MeshStandardMaterial } from 'three'
import { getCard } from '../game/engine'
import type { DeckId, Game } from '../game/types'
import type { Fx } from '../lib/fx'
import { DECKS, PLACES, standing, TOP } from './layout'
import { easeInOut, easeOut, focus, mood, pop, span, useTimeline } from './motion'
import { Barrier } from './Props'
import { drawDeck, drawFace, type Icons } from './textures'

type Spot = [number, number]

// ───────────── Partikel ─────────────

interface Style {
  shape: 'koin' | 'uang' | 'kilau' | 'asap'
  colors: string[]
  count: number
  /** Letak, ukuran, dan putaran satu partikel pada kemajuan t. `r` adalah empat angka acak 0..1. */
  move: (o: Object3D, t: number, r: number[]) => void
  opacity?: number
}

const spin = (o: Object3D, t: number, r: number[]) => o.rotation.set(t * 9 * r[2], t * 11 * r[3], t * 7 * r[0])
/** Hilang di akhir umur partikel. */
const fade = (t: number) => Math.min(1, t * 8) * (1 - span(t, 0.75, 1))

const STYLES = {
  koinNaik: {
    shape: 'koin',
    colors: ['#ffd02e', '#f4b929'],
    count: 14,
    move(o, t, r) {
      const u = span(t, r[3] * 0.25, 1)
      o.position.set((r[0] - 0.5) * 0.9, 0.3 + u * (1.3 + r[1]), (r[2] - 0.5) * 0.9)
      spin(o, t, r)
      o.scale.setScalar(fade(u))
    },
  },
  uangKeluar: {
    shape: 'uang',
    colors: ['#6fd8ab', '#3fa86b', '#ec7fb0', '#3f8fe0'],
    count: 14,
    move(o, t, r) {
      const u = span(t, 0.1 + r[3] * 0.25, 1)
      const angle = r[0] * Math.PI * 2
      const far = easeOut(u) * (0.7 + r[1] * 0.9)
      o.position.set(Math.cos(angle) * far, 0.55 + 3.4 * u * (1 - u) * (0.6 + r[2]) - u * 0.4, Math.sin(angle) * far)
      spin(o, t, r)
      o.scale.setScalar(fade(u))
    },
  },
  tersedot: {
    shape: 'koin',
    colors: ['#e8483a', '#ff8a75', '#ffd02e'],
    count: 20,
    move(o, t, r) {
      const u = span(t, r[3] * 0.35, 0.65 + r[3] * 0.35)
      const angle = r[0] * 6.28 + u * 5
      const wide = (0.25 + r[1] * 0.45) * (1 - u * u)
      o.position.set(Math.cos(angle) * wide, (1.1 + r[2] * 0.7) * (1 - u * u), Math.sin(angle) * wide)
      spin(o, t, r)
      o.scale.setScalar(u <= 0 || u >= 1 ? 0 : 1 - u * 0.5)
    },
  },
  hujan: {
    shape: 'uang',
    colors: ['#6fd8ab', '#3fa86b', '#2c8f58'],
    count: 20,
    move(o, t, r) {
      const u = span(t, r[3] * 0.4, 0.6 + r[3] * 0.4)
      o.position.set((r[0] - 0.5) * 1.8 + Math.sin(u * 9 + r[1] * 6) * 0.1, 2.7 * (1 - u) + 0.04, (r[2] - 0.5) * 1.8)
      spin(o, t, r)
      o.scale.setScalar(fade(u))
    },
  },
  hujanKoin: {
    shape: 'koin',
    colors: ['#ffd02e', '#f4b929'],
    count: 16,
    move(o, t, r) {
      const u = span(t, r[3] * 0.4, 0.5 + r[3] * 0.4)
      o.position.set((r[0] - 0.5) * 1.6, 2.9 * (1 - u * u) + 0.04, (r[2] - 0.5) * 1.6)
      spin(o, t, r)
      o.scale.setScalar(fade(u))
    },
  },
  uap: {
    shape: 'asap',
    colors: ['#ffffff'],
    count: 12,
    opacity: 0.5,
    move(o, t, r) {
      const u = span(t, r[3] * 0.45, 0.55 + r[3] * 0.45)
      o.position.set(Math.sin(u * 5 + r[0] * 6) * 0.09, u * 1.1, (r[2] - 0.5) * 0.1)
      o.scale.setScalar(Math.sin(u * Math.PI) * (0.5 + u * 0.9))
    },
  },
  kilau: {
    shape: 'kilau',
    colors: ['#6fd8ab', '#ffd02e', '#ffffff', '#ffe58a'],
    count: 30,
    move(o, t, r) {
      const u = span(t, 0.25 + r[3] * 0.3, 0.7 + r[3] * 0.3)
      const angle = r[0] * 6.28
      const far = 0.7 + easeOut(u) * (0.7 + r[1] * 0.9)
      o.position.set(Math.cos(angle) * far, Math.sin(angle) * far * 1.15, (r[2] - 0.5) * 0.7)
      o.rotation.set(0, t * 8, r[2] * 3)
      o.scale.setScalar(Math.sin(u * Math.PI) * (0.6 + r[2]))
    },
  },
  asap: {
    shape: 'asap',
    colors: ['#5a3d8c', '#3c2a5e', '#7b62a8'],
    count: 20,
    opacity: 0.42,
    move(o, t, r) {
      const u = span(t, 0.15 + r[3] * 0.3, 0.65 + r[3] * 0.35)
      const angle = r[0] * 6.28
      o.position.set(Math.cos(angle) * (0.6 + r[1] * 0.5), Math.sin(angle) * 0.9 + u * 0.6, -0.25 - r[2] * 0.4)
      o.scale.setScalar(Math.sin(u * Math.PI) * (2.4 + r[2] * 2.2))
    },
  },
} satisfies Record<string, Style>

const dummy = new Object3D()

function Burst({ style, ms, at }: { style: keyof typeof STYLES; ms: number; at?: [number, number, number] }) {
  const { shape, colors, count, move, opacity }: Style = STYLES[style]
  const seeds = useMemo(() => Array.from({ length: count }, () => Array.from({ length: 4 }, Math.random)), [count])
  const groups = colors.length
  const meshes = useRef<(InstancedMesh | null)[]>([])

  useTimeline(ms, (t) => {
    seeds.forEach((r, i) => {
      const mesh = meshes.current[i % groups]
      if (!mesh) return
      dummy.position.set(0, 0, 0)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(0)
      move(dummy, t, r)
      dummy.updateMatrix()
      mesh.setMatrixAt(Math.floor(i / groups), dummy.matrix)
      mesh.instanceMatrix.needsUpdate = true
    })
  })

  return (
    <group position={at}>
      {colors.map((color, g) => (
        <instancedMesh
          key={color}
          ref={(el) => {
            meshes.current[g] = el
          }}
          args={[undefined, undefined, Math.ceil((count - g) / groups)]}
          frustumCulled={false}
        >
          {shape === 'koin' && <cylinderGeometry args={[0.12, 0.12, 0.034, 14]} />}
          {shape === 'uang' && <boxGeometry args={[0.3, 0.014, 0.16]} />}
          {shape === 'kilau' && <octahedronGeometry args={[0.1]} />}
          {shape === 'asap' && <icosahedronGeometry args={[0.11, 1]} />}
          {shape === 'koin' || shape === 'uang' ? (
            <meshStandardMaterial color={color} roughness={0.4} />
          ) : (
            <meshBasicMaterial color={color} transparent={opacity !== undefined} opacity={opacity ?? 1} depthWrite={opacity === undefined} />
          )}
        </instancedMesh>
      ))}
    </group>
  )
}

// ───────────── Kartu terbang ─────────────

const card = { flat: new Quaternion(), face: new Quaternion(), look: new Matrix4(), aim: new Vector3(), side: new Vector3() }

/** Kartu teratas naik dari tumpukannya, berbalik, lalu berhenti di depan kamera. */
function FlyingCard({ deck, id, ms, icons }: { deck: DeckId; id: string; ms: number; icons: Icons }) {
  const camera = useThree((s) => s.camera)
  const group = useRef<Group>(null)
  const back = useMemo(() => drawDeck(deck, icons), [deck, icons])
  const face = useMemo(() => drawFace(deck, getCard(deck, id).title), [deck, id])
  useEffect(() => () => {
    back.dispose()
    face.dispose()
  }, [back, face])
  const [x, z] = DECKS[deck]

  useTimeline(ms, (t) => {
    const g = group.current
    if (!g) return
    const k = easeInOut(span(t, 0, 0.62))
    // Titik di depan kamera, tepat di tengah area papan yang terlihat.
    card.aim.set(focus.x, focus.y, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(8.2).add(camera.position)
    g.position.set(x, 0.5, z).lerp(card.aim, k)
    g.position.y += Math.sin(k * Math.PI) * 0.8
    card.look.lookAt(camera.position, card.aim, camera.up)
    card.face.setFromRotationMatrix(card.look)
    // Di tumpukan sisi depannya menghadap ke bawah, jadi yang terlihat dulu punggung kartunya.
    card.flat.setFromAxisAngle(card.side.set(1, 0, 0), Math.PI / 2)
    g.quaternion.copy(card.flat).slerp(card.face, easeInOut(span(t, 0.08, 0.66)))
    g.visible = t < 1
  })

  return (
    <group ref={group} position={[x, 0.5, z]}>
      <mesh>
        <planeGeometry args={[1.5, 2.05]} />
        <meshBasicMaterial map={face} alphaTest={0.5} />
      </mesh>
      <mesh rotation-y={Math.PI} position-z={-0.012}>
        <planeGeometry args={[1.5, 2.05]} />
        <meshBasicMaterial map={back} alphaTest={0.5} />
      </mesh>
      <Burst style={deck === 'hoki' ? 'kilau' : 'asap'} ms={ms} />
    </group>
  )
}

// ───────────── Efek petak ─────────────

/** Lampu efek diarahkan ke pion, dan dimatikan lagi begitu efeknya hilang. */
function useGlow([x, z]: Spot, y = 1.3) {
  useEffect(() => {
    Object.assign(mood.glow, { x, y, z, power: 0 })
    return () => {
      mood.glow.power = 0
      mood.shake = 0
      mood.dim = 0
    }
  }, [x, y, z])
}

function Pungli({ ms, spot }: { ms: number; spot: Spot }) {
  const gate = useRef<Group>(null)
  useGlow(spot)
  useTimeline(ms, (t, s) => {
    mood.shake = s < 0.45 ? 1 - s / 0.45 : 0
    gate.current?.scale.setScalar(Math.max(0.001, pop(span(t, 0, 0.22)) * (1 - span(t, 0.8, 1))))
  })
  return (
    <group position={[spot[0], TOP, spot[1]]}>
      <group ref={gate} position={[0.42, 0, -0.55]}>
        {[0, 1.1].map((z) => (
          <mesh key={z} position={[0, 0.26, z]} castShadow>
            <boxGeometry args={[0.08, 0.52, 0.08]} />
            <meshStandardMaterial color="#0c2f3a" />
          </mesh>
        ))}
        <group position-y={0.42}><Barrier length={1.1} /></group>
        <group position-y={0.22}><Barrier length={1.1} /></group>
      </group>
      <Burst style="uangKeluar" ms={ms} />
    </group>
  )
}

function Tilang({ ms, spot }: { ms: number; spot: Spot }) {
  const flash = useRef<Mesh>(null)
  const red = useRef<MeshStandardMaterial>(null)
  const blue = useRef<MeshStandardMaterial>(null)
  const siren = useRef<Group>(null)
  useGlow(spot, 1.5)
  useTimeline(ms, (t, s) => {
    // Satu kilat, lalu kedipan pelan: kurang dari tiga per detik supaya aman bagi mata yang sensitif.
    const blink = Math.sin(s * Math.PI * 4) > 0
    const shot = 1 - span(s, 0.03, 0.28)
    if (flash.current) {
      flash.current.visible = shot > 0
      flash.current.scale.setScalar(0.6 + (1 - shot) * 1.6)
      ;(flash.current.material as MeshBasicMaterial).opacity = shot * 0.9
    }
    if (red.current) red.current.emissiveIntensity = blink ? 1.6 : 0.1
    if (blue.current) blue.current.emissiveIntensity = blink ? 0.1 : 1.6
    siren.current?.scale.setScalar(Math.max(0.001, pop(span(t, 0.05, 0.25)) * (1 - span(t, 0.85, 1))))
    mood.glow.color = shot > 0 ? '#ffffff' : blink ? '#ff3b30' : '#3b6bff'
    mood.glow.power = shot > 0 ? shot * 30 : 7 * (1 - span(t, 0.85, 1))
  })
  return (
    <group position={[spot[0], TOP, spot[1]]}>
      <mesh ref={flash} position-y={0.8}>
        <sphereGeometry args={[0.6, 20, 14]} />
        <meshBasicMaterial color="#ffffff" transparent depthWrite={false} />
      </mesh>
      <group ref={siren} position-y={1.2}>
        <mesh position-x={-0.11}><boxGeometry args={[0.2, 0.13, 0.15]} /><meshStandardMaterial ref={red} color="#e23b3b" emissive="#ff2a1f" /></mesh>
        <mesh position-x={0.11}><boxGeometry args={[0.2, 0.13, 0.15]} /><meshStandardMaterial ref={blue} color="#2c5be0" emissive="#1f4dff" /></mesh>
        <mesh position-y={-0.09}><boxGeometry args={[0.46, 0.05, 0.19]} /><meshStandardMaterial color="#0c2f3a" /></mesh>
      </group>
    </group>
  )
}

function Warkop({ ms, spot, tile }: { ms: number; spot: Spot; tile: number }) {
  const aura = useRef<Mesh>(null)
  useGlow(spot, 1)
  useTimeline(ms, (t) => {
    const warm = Math.sin(t * Math.PI)
    mood.glow.color = '#ffb35c'
    mood.glow.power = warm * 9
    if (aura.current) {
      ;(aura.current.material as MeshBasicMaterial).opacity = warm * 0.55
      aura.current.scale.setScalar(0.8 + warm * 0.4)
    }
  })
  const p = PLACES[tile]
  return (
    <>
      <Burst style="uap" ms={ms} at={[p.x + p.inX * 0.3, TOP + 0.42, p.z + p.inZ * 0.3]} />
      <Burst style="uap" ms={ms} at={[p.x + p.inX * 0.36, TOP + 0.85, p.z + p.inZ * 0.36]} />
      <mesh ref={aura} position={[spot[0], TOP + 0.02, spot[1]]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.6, 36]} />
        <meshBasicMaterial color="#ffb35c" transparent depthWrite={false} />
      </mesh>
    </>
  )
}

function Lapas({ ms, spot }: { ms: number; spot: Spot }) {
  const shade = useRef<Mesh>(null)
  const { x, z } = PLACES[10]
  useGlow(spot)
  useTimeline(ms, (t, s) => {
    const dark = easeInOut(span(t, 0, 0.2)) * (1 - easeInOut(span(t, 0.75, 1)))
    mood.dim = dark
    mood.shake = s > 0.75 && s < 1 ? 0.6 * (1 - (s - 0.75) / 0.25) : 0
    if (shade.current) (shade.current.material as MeshBasicMaterial).opacity = dark * 0.45
  })
  return (
    <mesh ref={shade} position={[x, TOP + 0.015, z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[1.42, 1.42]} />
      <meshBasicMaterial color="#04202a" transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

function Effect({ fx, spot, icons }: { fx: Fx; spot: Spot; icons: Icons }) {
  const at: [number, number, number] = [spot[0], TOP, spot[1]]
  switch (fx.kind) {
    case 'hoki':
    case 'apes':
      return <FlyingCard deck={fx.kind} id={fx.card!} ms={fx.ms} icons={icons} />
    case 'tol':
      return <Burst style="koinNaik" ms={fx.ms} at={at} />
    case 'pajak':
      return <Burst style="tersedot" ms={fx.ms} at={at} />
    case 'gajian':
      return (
        <>
          <Burst style="hujan" ms={fx.ms} at={at} />
          <Burst style="hujanKoin" ms={fx.ms} at={at} />
        </>
      )
    case 'pungli':
      return <Pungli ms={fx.ms} spot={spot} />
    case 'tilang':
      return <Tilang ms={fx.ms} spot={spot} />
    case 'warkop':
      return <Warkop ms={fx.ms} spot={spot} tile={fx.tile} />
    case 'lapas':
      return <Lapas ms={fx.ms} spot={spot} />
    case 'sidang':
      // Palunya benda tetap di sudut Sidang, digerakkan di Props.tsx.
      return null
  }
}

/** Efek berjalan sendiri di tempatnya, jadi permainan boleh lanjut sebelum efeknya habis. */
export function Effects({ game, fx, icons }: { game: Game; fx: Fx | null; icons: Icons }) {
  const [running, setRunning] = useState<{ fx: Fx; spot: Spot }[]>([])
  const latest = useRef(game)
  latest.current = game

  useEffect(() => {
    if (!fx) return
    const { players } = latest.current
    const mates = players.map((p, i) => ({ ...p, i })).filter((p) => p.alive && p.pos === fx.tile)
    const index = Math.max(0, mates.findIndex((p) => p.i === fx.player))
    const { x, z } = standing(fx.tile, index, Math.max(1, mates.length))
    const spot: Spot = [x, z]
    setRunning((list) => [...list.slice(-3), { fx, spot }])
    setTimeout(() => setRunning((list) => list.filter((item) => item.fx.id !== fx.id)), fx.ms + 60)
  }, [fx])

  return running.map((item) => <Effect key={item.fx.id} icons={icons} {...item} />)
}
