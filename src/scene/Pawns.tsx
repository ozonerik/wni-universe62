import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { CanvasTexture, Object3D, Vector3, type Group, type InstancedMesh, type Mesh } from 'three'
import type { Game, PawnId } from '../game/types'
import { hopMs, type Fx } from '../lib/fx'
import type { Speech } from '../lib/voice'
import { heading, standing, TOP } from './layout'
import { CALM, clamp01, easeInOut, span } from './motion'
import { PAINT } from './parts'
import { rigOf } from './pion'

/** Warna bendera dan atap rumah tiap pemain. */
export const PAWN_COLOR: Record<PawnId, string> = {
  ojol: '#1fae5a',
  emak: '#ee3f7d',
  pakrt: '#24459c',
  oren: '#ff8423',
  anakkos: '#22a9a2',
  sultan: '#e9b51c',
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
        <mesh key={i} position={[Math.sin(i * 0.6283) * 0.56, 0.6, Math.cos(i * 0.6283) * 0.56]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 1.2, 6]} />
          <meshStandardMaterial color="#5d6c75" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {[0.03, 1.2].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2} castShadow>
          <torusGeometry args={[0.56, 0.035, 8, 32]} />
          <meshStandardMaterial color="#44525a" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

const spot = new Vector3()
/**
 * Balon dialog sebagai elemen HTML di atas kanvas. Sengaja tidak memakai `Html` dari drei:
 * root React di dalamnya bisa error saat balonnya hilang bersamaan dengan pembaruan lain.
 */
function Bubble({ text, y }: { text: string; y: number }) {
  const anchor = useRef<Group>(null)
  const box = useRef<HTMLDivElement | null>(null)
  const canvas = useThree((s) => s.gl.domElement)

  useLayoutEffect(() => {
    const el = document.createElement('div')
    el.className = 'balon-wadah'
    el.style.visibility = 'hidden'
    const balloon = document.createElement('p')
    balloon.className = 'balon'
    balloon.textContent = text
    el.append(balloon)
    canvas.parentElement?.append(el)
    box.current = el
    return () => el.remove()
  }, [canvas, text])

  useFrame(({ camera, size }) => {
    if (!anchor.current || !box.current) return
    spot.setFromMatrixPosition(anchor.current.matrixWorld).project(camera)
    // Ditahan di dalam kanvas supaya tidak terpotong di tepi layar HP.
    const left = Math.min(size.width - 112, Math.max(112, ((spot.x + 1) / 2) * size.width))
    const top = Math.max(96, ((1 - spot.y) / 2) * size.height)
    box.current.style.transform = `translate(${left}px, ${top}px)`
    box.current.style.visibility = 'visible'
  })

  return <group ref={anchor} position-y={y} />
}

const TRAIL = 14
const puff = new Object3D()

/** Asap knalpot atau jejak awan jet. Gumpalannya tinggal di tempat keluarnya, bukan ikut pion. */
function Trail({ source, moving, jet }: { source: RefObject<Object3D | null>; moving: RefObject<boolean>; jet: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  const puffs = useMemo(() => Array.from({ length: TRAIL }, () => ({ at: new Vector3(), born: -Infinity })), [])
  const next = useRef({ slot: 0, at: 0 })
  const life = jet ? 900 : 620
  useFrame(() => {
    if (!mesh.current || !source.current) return
    const now = performance.now()
    if (moving.current && now > next.current.at) {
      const { slot } = next.current
      source.current.getWorldPosition(puffs[slot].at)
      puffs[slot].born = now
      next.current = { slot: (slot + 1) % TRAIL, at: now + (jet ? 55 : 45) }
    }
    puffs.forEach(({ at, born }, i) => {
      const t = clamp01((now - born) / life)
      puff.position.copy(at)
      puff.position.y += t * (jet ? 0.05 : 0.22)
      puff.scale.setScalar(t >= 1 ? 0 : Math.sin(Math.sqrt(t) * Math.PI) * (jet ? 1.1 : 0.9 + t * 0.6))
      puff.updateMatrix()
      mesh.current!.setMatrixAt(i, puff.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, TRAIL]} frustumCulled={false}>
      <icosahedronGeometry args={[0.085, 1]} />
      <meshBasicMaterial color={jet ? '#fff6d8' : '#ffffff'} transparent opacity={jet ? 0.75 : 0.5} depthWrite={false} />
    </instancedMesh>
  )
}

/** Pendar lampu sein: bulatan terang dengan sinar pendek, digambar sekali. */
let glow: CanvasTexture | null = null
function glowTexture() {
  if (glow) return glow
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const pen = canvas.getContext('2d')!
  const fade = pen.createRadialGradient(32, 32, 2, 32, 32, 32)
  fade.addColorStop(0, 'rgba(255,236,150,1)')
  fade.addColorStop(0.3, 'rgba(255,196,40,0.75)')
  fade.addColorStop(1, 'rgba(255,170,0,0)')
  pen.fillStyle = fade
  pen.fillRect(0, 0, 64, 64)
  pen.translate(32, 32)
  for (let i = 0; i < 8; i++) {
    pen.rotate(Math.PI / 4)
    pen.fillRect(-1.5, 14, 3, 16)
  }
  return (glow = new CanvasTexture(canvas))
}

/** Sudut paha dan betis supaya telapak kaki tepat di pedal, dengan lutut ke depan. */
function bend(dy: number, dz: number, thigh: number, shin: number) {
  const far = Math.min(thigh + shin - 0.001, Math.hypot(dy, dz))
  const aim = Math.atan2(-dz, -dy)
  const hip = aim - Math.acos((thigh * thigh + far * far - shin * shin) / (2 * thigh * far))
  const ky = -Math.cos(hip) * thigh
  const kz = -Math.sin(hip) * thigh
  return { hip, knee: Math.atan2(-(dz - kz), -(dy - ky)) - hip }
}

const quarter = Math.PI / 2
const turnBetween = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from))
/** Dua kali berhenti sebentar di setiap petak, seperti angkot mencari penumpang. */
const stopAndGo = (t: number) => t - Math.sin(t * Math.PI * 4) / (Math.PI * 4)

interface Act {
  kind: 'girang' | 'apes'
  id: number
}

function Pawn({ id, x, z, scale, yaw, jailed, active, moving, ms, act, speech }: {
  id: PawnId
  x: number
  z: number
  scale: number
  /** Arah hadap di petak sekarang. */
  yaw: number
  jailed: boolean
  active: boolean
  /** Masih ada langkah tersisa, jadi jetnya jangan mendarat dulu. */
  moving: boolean
  ms: number
  act: Act | null
  speech: string | null
}) {
  const rig = useMemo(() => rigOf(id), [id])
  const root = useRef<Group>(null)
  const body = useRef<Group>(null)
  const wheels = useRef<(Mesh | null)[]>([])
  const bar = useRef<Mesh>(null)
  const figure = useRef<Mesh>(null)
  const rest = useRef<Mesh>(null)
  const tail = useRef<Mesh>(null)
  const legs = useRef<(Mesh | null)[]>([])
  const thighs = useRef<(Group | null)[]>([])
  const shins = useRef<(Mesh | null)[]>([])
  const crank = useRef<Mesh>(null)
  const ride = useRef<Group>(null)
  const signal = useRef<Group>(null)
  const exhaust = useRef<Group>(null)
  const rolling = useRef(false)
  const trip = useRef<{ from: Vector3; start: number; ms: number; far: number; yaw: number | null } | null>(null)
  const placed = useRef(false)
  const state = useRef({ yaw, lean: 0, high: 0, spin: 0, aboard: 0, scale })
  const show = useRef<{ kind: Act['kind']; start: number } | null>(null)

  useLayoutEffect(() => {
    const at = root.current!.position
    if (!placed.current || CALM) {
      placed.current = true
      at.set(x, TOP, z)
      return
    }
    const far = Math.hypot(at.x - x, at.z - z)
    if (far < 0.001) return
    trip.current = {
      from: at.clone(),
      start: performance.now(),
      ms: far < 0.75 ? 180 : far < 2.4 ? ms : jailed ? 420 : 620,
      far,
      // Selama melangkah, hadapnya lurus searah petak yang dilewati. Di sudut baru berbelok setelah sampai.
      yaw: far < 0.75 || far > 2.4 ? null : Math.round(Math.atan2(x - at.x, z - at.z) / quarter) * quarter,
    }
  }, [x, z, ms, jailed])

  useLayoutEffect(() => {
    // Kartunya terbang dulu, baru pionnya bereaksi.
    if (act && !CALM) show.current = { kind: act.kind, start: performance.now() + (act.kind === 'apes' ? 500 : 250) }
  }, [act?.id, act?.kind])

  useFrame((_, delta) => {
    const at = root.current
    const b = body.current
    if (!at || !b) return
    const now = performance.now()
    const dt = Math.min(delta, 0.1)
    const s = state.current
    const before = { x: at.position.x, z: at.position.z }

    let lift = 0
    let nod = 0
    const aim = trip.current?.yaw ?? yaw
    if (trip.current) {
      const { from, start, ms: length, far } = trip.current
      const t = clamp01((now - start) / length)
      const jump = far > 2.4
      const shuffle = far < 0.75
      const hops = id === 'oren' && !shuffle
      const k = jump || shuffle || hops ? easeInOut(t) : id === 'anakkos' ? stopAndGo(t) : t
      at.position.x = from.x + (x - from.x) * k
      at.position.z = from.z + (z - from.z) * k
      if (jump) lift = 2.2 * 4 * t * (1 - t)
      else if (hops) lift = 0.5 * 4 * t * (1 - t)
      if (id === 'anakkos' && !jump && !shuffle) nod = Math.sin(t * Math.PI * 4) * 0.07
      if (t === 1) trip.current = null
    }
    const going = moving || trip.current !== null
    rolling.current = going && !CALM

    // Belok halus ke arah jalan. Kendaraan roda dua miring ke dalam tikungan.
    const turn = turnBetween(s.yaw, aim) * (CALM ? 1 : 1 - Math.exp(-dt * 11))
    s.yaw += turn
    const tilt = id === 'pakrt' ? 0.012 : id === 'anakkos' ? 0.04 : id === 'sultan' ? 0.13 : 0.1
    s.lean += (Math.max(-0.5, Math.min(0.5, (-turn / Math.max(dt, 0.001)) * tilt)) - s.lean) * (1 - Math.exp(-dt * 14))
    s.scale += (scale - s.scale) * (CALM ? 1 : 1 - Math.exp(-dt * 12))

    // Jet naik selama masih berjalan, lalu mendarat pelan.
    if (id === 'sultan') s.high += ((going && !jailed ? 0.55 : 0) - s.high) * (CALM ? 1 : 1 - Math.exp(-dt * (going ? 7 : 5)))

    const { kind, start } = show.current ?? { kind: null, start: 0 }
    const stage = kind ? (now - start) / (kind === 'apes' ? 1500 : 1000) : 1
    let jump = 0
    let twirl = 0
    let fall = 0
    let shake = 0
    if (kind && stage >= 0 && stage < 1) {
      if (kind === 'girang') {
        jump = Math.abs(Math.sin(stage * Math.PI * 2)) * (stage < 0.5 ? 1.1 : 0.45)
        twirl = easeInOut(clamp01(stage * 2)) * Math.PI * 2
      } else {
        shake = Math.sin(now / 16) * 0.05 * (1 - span(stage, 0.3, 0.45))
        fall = easeInOut(span(stage, 0.25, 0.42)) - easeInOut(span(stage, 0.78, 1))
      }
    } else if (kind && stage >= 1) show.current = null

    const purr = CALM ? 0 : id === 'ojol' || id === 'emak' ? Math.abs(Math.sin(now / 42)) * 0.004 : 0
    const breath = CALM ? 0 : Math.sin(now / 520 + x) * 0.012
    at.rotation.y = s.yaw + twirl
    at.scale.setScalar(s.scale)
    // Jet melayang dengan ayunan pelan.
    const sway = CALM ? 0 : s.high * Math.sin(now / 260) * 0.05
    b.position.set(shake, lift + jump + s.high + sway + purr + fall * 0.12, 0)
    b.rotation.set(nod - (id === 'sultan' && going ? 0.1 : 0), 0, s.lean + shake + fall * 1.35)
    b.scale.set(1, 1 + breath, 1)

    const moved = Math.hypot(at.position.x - before.x, at.position.z - before.z)
    const tyre = rig.wheels ?? rig.ride?.wheels
    if (tyre) s.spin += moved / tyre.r
    wheels.current.forEach((w) => w && (w.rotation.x = s.spin))
    if (rig.ride && rig.at && figure.current && ride.current) {
      // Selama perjalanan, Sultan berdiri di atas jetnya dan Anak Kos muncul dari atap angkot.
      s.aboard += ((going && !jailed ? 1 : 0) - s.aboard) * (CALM ? 1 : 1 - Math.exp(-dt * 10))
      const { seat, at: beside } = rig.ride
      const k = s.aboard
      figure.current.position.set(rig.at[0] + (seat[0] - rig.at[0]) * k, seat[1] * k + Math.sin(k * Math.PI) * 0.12, rig.at[2] + (seat[2] - rig.at[2]) * k)
      ride.current.position.set(beside[0] * (1 - k), 0, beside[2] * (1 - k))
    }
    if (rig.pedal) {
      const { hip, hub, r, thigh, shin } = rig.pedal
      const angle = s.spin * 0.55 + 0.6
      if (crank.current) crank.current.rotation.x = angle
      thighs.current.forEach((leg, i) => {
        const a = angle + i * Math.PI
        const pose = bend(hub[1] + Math.cos(a) * r + 0.012 - hip[1], hub[2] + Math.sin(a) * r - hip[2], thigh, shin)
        if (leg) leg.rotation.x = pose.hip
        const lower = shins.current[i]
        if (lower) lower.rotation.x = pose.knee
      })
    }
    if (rig.rest && figure.current && rest.current) {
      // Berjalan dengan empat kaki, duduk manis saat berhenti.
      figure.current.visible = going
      rest.current.visible = !going
      legs.current.forEach((leg, i) => {
        if (!leg) return
        leg.visible = going
        leg.rotation.x = CALM ? 0 : Math.sin(now / 48) * (i < 2 ? -0.75 : 0.75)
      })
    }
    if (bar.current && !CALM) {
      bar.current.rotation.y = id === 'emak' ? Math.sin(now / (going ? 75 : 700)) * 0.05 - s.lean * 0.4 : -s.lean * 0.4
    }
    if (tail.current && rig.tail) {
      const { at: walk, rest: sit } = rig.tail
      const swing = CALM ? 0 : Math.sin(now / (going ? 70 : 380)) * (going ? 0.6 : 0.35)
      const [px, py, pz] = going ? walk : sit.at
      tail.current.position.set(px, py, pz)
      tail.current.rotation.set(0, going ? 0 : sit.turn[1], swing)
    }
    // Sein Emak menyala terus, ke mana pun beloknya.
    if (signal.current) signal.current.visible = CALM || Math.sin(now / 105) > 0
  })

  return (
    <>
      <group ref={root}>
        {active && (
          <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
            <ringGeometry args={[0.52, 0.58, 40]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        )}
        <group ref={body}>
          <mesh ref={figure} geometry={rig.body} material={PAINT} position={rig.at} castShadow />
          {rig.rest && <mesh ref={rest} geometry={rig.rest} material={PAINT} castShadow />}
          {rig.legs?.at.map((at, i) => (
            <mesh key={i} ref={(el) => { legs.current[i] = el }} visible={false} geometry={rig.legs!.geometry} material={PAINT} position={at} castShadow />
          ))}
          {rig.wheels?.at.map((at, i) => (
            <mesh key={i} ref={(el) => { wheels.current[i] = el }} geometry={rig.wheels!.geometry} material={PAINT} position={at} castShadow />
          ))}
          {rig.bar && <mesh ref={bar} geometry={rig.bar.geometry} material={PAINT} position={rig.bar.at} castShadow />}
          {rig.pedal && (
            <>
              <mesh ref={crank} geometry={rig.pedal.crank} material={PAINT} position={rig.pedal.hub} />
              {[1, -1].map((side, i) => (
                <group key={side} ref={(el) => { thighs.current[i] = el }} position={[rig.pedal!.hip[0] * side, rig.pedal!.hip[1], rig.pedal!.hip[2]]}>
                  <mesh geometry={rig.pedal!.upper} material={PAINT} castShadow />
                  <mesh ref={(el) => { shins.current[i] = el }} geometry={rig.pedal!.lower} material={PAINT} position-y={-rig.pedal!.thigh} castShadow />
                </group>
              ))}
            </>
          )}
          {rig.tail && <mesh ref={tail} geometry={rig.tail.geometry} material={PAINT} position={rig.tail.at} castShadow />}
          {rig.ride && (
            <group ref={ride} position={rig.ride.at}>
              <mesh geometry={rig.ride.body} material={PAINT} castShadow />
              {rig.ride.wheels?.at.map((at, i) => (
                <mesh key={i} ref={(el) => { wheels.current[i] = el }} geometry={rig.ride!.wheels!.geometry} material={PAINT} position={at} />
              ))}
            </group>
          )}
          {rig.signal && (
            <group position={rig.signal}>
              <mesh>
                <sphereGeometry args={[0.024, 12, 8]} />
                <meshBasicMaterial color="#ffb300" />
              </mesh>
              <group ref={signal}>
                <mesh scale={1.15}>
                  <sphereGeometry args={[0.024, 12, 8]} />
                  <meshBasicMaterial color="#ffe98a" toneMapped={false} />
                </mesh>
                <sprite scale={0.3}>
                  <spriteMaterial map={glowTexture()} depthWrite={false} toneMapped={false} />
                </sprite>
              </group>
            </group>
          )}
          {rig.exhaust && <group ref={exhaust} position={rig.exhaust} />}
        </group>
        <Cage closed={jailed} />
        {speech && <Bubble text={speech} y={rig.tall + 0.3} />}
      </group>
      {rig.exhaust && (id === 'ojol' || id === 'sultan') && <Trail source={exhaust} moving={rolling} jet={id === 'sultan'} />}
    </>
  )
}

export function Pawns({ game, fx, fast, speech }: { game: Game; fx: Fx | null; fast: boolean; speech: Speech | null }) {
  const alive = game.players.map((p, i) => ({ ...p, i })).filter((p) => p.alive)
  return alive.map((p) => {
    const mates = alive.filter((o) => o.pos === p.pos)
    const kind = fx?.kind === 'gajian' || fx?.kind === 'hoki' ? 'girang' : fx?.kind === 'apes' ? 'apes' : null
    const turn = p.i === game.turn && game.phase.name !== 'over'
    return (
      <Pawn
        key={p.i}
        id={p.pawn}
        {...standing(p.pos, mates.findIndex((o) => o.i === p.i), mates.length)}
        yaw={heading(p.pos)}
        jailed={p.jail > 0}
        active={turn}
        moving={turn && game.phase.name === 'moving' && !game.phase.first}
        ms={hopMs(fast, p.pawn)}
        act={fx && kind && fx.player === p.i ? { kind, id: fx.id } : null}
        speech={speech?.player === p.i ? speech.text : null}
      />
    )
  })
}
