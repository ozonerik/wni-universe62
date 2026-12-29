import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { CircleGeometry, Matrix4, Quaternion, Vector3, type Group } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { diceMs } from '../lib/fx'
import { DICE_Z } from './layout'
import { CALM, clamp01, easeOut } from './motion'

const EDGE = 0.72
const UP = new Vector3(0, 1, 0)
/** Arah sisi untuk angka 1 sampai 6. Sisi berhadapan selalu berjumlah tujuh. */
const SIDES = [[0, 1, 0], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, -1, 0]].map(
  ([x, y, z]) => new Vector3(x, y, z),
)
const PIPS = [
  [[0, 0]],
  [[-1, -1], [1, 1]],
  [[-1, -1], [0, 0], [1, 1]],
  [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]],
]

const CUBE = new RoundedBoxGeometry(EDGE, EDGE, EDGE, 4, 0.12)
const DOTS = mergeGeometries(
  SIDES.flatMap((side, n) => {
    const face = new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), side))
    return PIPS[n].map(([x, y]) =>
      new CircleGeometry(n === 0 ? 0.1 : 0.068, 18)
        .translate(x * 0.19, y * 0.19, EDGE / 2 + 0.003)
        .applyMatrix4(face),
    )
  }),
)

const FLOOR = EDGE / 2 + 0.03
/** Jatuh, lalu tiga pantulan yang makin rendah: [mulai, selesai, tinggi]. */
const BOUNCES = [[0.4, 0.7, 1], [0.7, 0.9, 0.36], [0.9, 1, 0.09]]

function heightAt(t: number) {
  if (t < 0.4) return 3 * (1 - (t / 0.4) ** 2)
  for (const [a, b, high] of BOUNCES) {
    if (t < b) {
      const k = (t - a) / (b - a)
      return high * 4 * k * (1 - k)
    }
  }
  return 0
}

function Die({ value, roll, side, fast }: { value: number; roll: number; side: -1 | 1; fast: boolean }) {
  const ref = useRef<Group>(null)
  const last = useRef(roll)
  const toss = useRef<{ start: number; ms: number; end: Quaternion; axis: Vector3; turns: number } | null>(null)

  useLayoutEffect(() => {
    const die = ref.current!
    const yaw = side * 0.35 + ((roll * 37) % 10) * 0.07
    const end = new Quaternion()
      .setFromAxisAngle(UP, yaw)
      .multiply(new Quaternion().setFromUnitVectors(SIDES[value - 1], UP))
    if (last.current === roll || CALM) {
      last.current = roll
      if (!toss.current) die.quaternion.copy(end)
      return
    }
    last.current = roll
    toss.current = {
      start: performance.now(),
      ms: diceMs(fast),
      end,
      axis: new Vector3(Math.sin(roll * 5 + side), 0.35, Math.cos(roll * 3 + side)).normalize(),
      turns: 11 + (roll % 4),
    }
    // `fast` hanya dibaca saat dadu dilempar.
  }, [roll, value, side])

  useFrame(() => {
    const die = ref.current
    const throwing = toss.current
    if (!die || !throwing) return
    const t = clamp01((performance.now() - throwing.start) / throwing.ms)
    const left = 1 - easeOut(t)
    die.position.set(side * 0.62 + left * 2.4 * side, FLOOR + heightAt(t), DICE_Z + left * 1.8)
    die.quaternion.setFromAxisAngle(throwing.axis, left * throwing.turns).multiply(throwing.end)
    if (t === 1) toss.current = null
  })

  return (
    <group ref={ref} position={[side * 0.62, FLOOR, DICE_Z]}>
      <mesh geometry={CUBE} castShadow><meshStandardMaterial color="#ffffff" roughness={0.3} /></mesh>
      <mesh geometry={DOTS}><meshStandardMaterial color="#0c2f3a" /></mesh>
    </group>
  )
}

export function Dice3D({ dice, roll, fast }: { dice: [number, number]; roll: number; fast: boolean }) {
  return (
    <>
      <Die value={dice[0]} roll={roll} side={-1} fast={fast} />
      <Die value={dice[1]} roll={roll} side={1} fast={fast} />
    </>
  )
}
