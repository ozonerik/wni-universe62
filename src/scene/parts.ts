import {
  BoxGeometry,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
} from 'three'
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type Vec = [number, number, number]

/** Satu bahan untuk semua tokoh: warnanya menempel di titik geometri, jadi satu tokoh cukup beberapa kali gambar. */
export const PAINT = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })

function part(geometry: BufferGeometry, color: string, matrix: Matrix4) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry
  flat.deleteAttribute('uv')
  flat.applyMatrix4(matrix)
  const { r, g, b } = new Color(color)
  const count = flat.getAttribute('position').count
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3)
  flat.setAttribute('color', new Float32BufferAttribute(colors, 3))
  return flat
}

const placed = (at: Vec, turn: Vec = [0, 0, 0], scale: Vec = [1, 1, 1]) =>
  new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(...scale))

export const box = (size: Vec, color: string, at: Vec, turn?: Vec) => part(new BoxGeometry(...size), color, placed(at, turn))
/** Bola kecil cukup beberapa sisi, supaya ringan di HP. */
const sphere = (size: number) => (size < 0.035 ? new SphereGeometry(1, 8, 6) : size < 0.08 ? new SphereGeometry(1, 12, 9) : new SphereGeometry(1, 20, 14))
export const ball = (r: number, color: string, at: Vec, scale?: Vec, turn?: Vec) =>
  part(sphere(r * Math.max(...(scale ?? [1]))), color, new Matrix4().multiplyMatrices(placed(at, turn, scale), new Matrix4().makeScale(r, r, r)))
/** Setengah bola bagian atas, untuk helm dan rambut. */
export const dome = (r: number, color: string, at: Vec, turn?: Vec, reach = 0.5, scale?: Vec) =>
  part(new SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI * reach), color, placed(at, turn, scale))
export const tube = (top: number, bottom: number, high: number, color: string, at: Vec, turn?: Vec, sides = 14, scale?: Vec) =>
  part(new CylinderGeometry(top, bottom, high, sides), color, placed(at, turn, scale))
export const cone = (r: number, high: number, color: string, at: Vec, turn?: Vec, sides = 14) =>
  part(new ConeGeometry(r, high, sides), color, placed(at, turn))
export const ring = (r: number, thick: number, color: string, at: Vec, turn?: Vec, arc = Math.PI * 2) =>
  part(new TorusGeometry(r, thick, 7, 18, arc), color, placed(at, turn))

const UP = new Vector3(0, 1, 0)
/** Lengan, kaki, atau pipa dari satu titik ke titik lain. */
export function limb(from: Vec, to: Vec, r: number, color: string) {
  const a = new Vector3(...from)
  const b = new Vector3(...to)
  const along = b.clone().sub(a)
  const turn = new Quaternion().setFromUnitVectors(UP, along.clone().normalize())
  const middle = a.add(b).multiplyScalar(0.5)
  return part(new CapsuleGeometry(r, along.length(), 4, 8), color, new Matrix4().compose(middle, turn, new Vector3(1, 1, 1)))
}

/** Titik yang sama dipakai bersama, jadi datanya jauh lebih kecil. */
export const merge = (...parts: BufferGeometry[]) => mergeVertices(mergeGeometries(parts))

type Flat = [number, number]
const shapeOf = (points: Flat[]) => new Shape(points.map(([a, b]) => new Vector2(a, b)))
const extruded = (points: Flat[], deep: number, bevel: number) => {
  const geometry = new ExtrudeGeometry(shapeOf(points), {
    depth: Math.max(0.001, deep - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
  })
  geometry.translate(0, 0, -Math.max(0.001, deep - bevel * 2) / 2)
  return toCreasedNormals(geometry, 0.7)
}
/** Siluet samping: titik [z, y] ditebalkan ke kiri dan kanan. */
export const slab = (points: Flat[], wide: number, color: string, x = 0, bevel = 0.012) =>
  part(extruded(points.map(([z, y]) => [-z, y]), wide, bevel), color, placed([x, 0, 0], [0, Math.PI / 2, 0]))
/** Siluet dari atas: titik [x, z] ditebalkan ke atas dan bawah. */
export const plate = (points: Flat[], thick: number, color: string, y: number, bevel = 0.005) =>
  part(extruded(points.map(([x, z]) => [x, -z]), thick, bevel), color, placed([0, y, 0], [-Math.PI / 2, 0, 0]))

/** Bola lonjong tempat menempelkan mata, mulut, bunga, dan belang. */
export interface Skin {
  at: Vec
  r: Vec
}
/** Titik di permukaan `on`, menghadap ke luar. `yaw` 0 berarti depan, positif ke kiri tokoh. */
function surface({ at, r }: Skin, yaw: number, pitch: number, roll: number, scale: Vec, out: number) {
  const n = new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
  const normal = new Vector3(n.x / r[0], n.y / r[1], n.z / r[2]).normalize()
  const point = new Vector3(at[0] + n.x * r[0], at[1] + n.y * r[1], at[2] + n.z * r[2]).addScaledVector(normal, out)
  const face = new Euler(-Math.asin(normal.y), Math.atan2(normal.x, normal.z), roll, 'YXZ')
  return new Matrix4().compose(point, new Quaternion().setFromEuler(face), new Vector3(...scale))
}
/** Pita selebar `wide` radian dari depan ke belakang lewat puncak kepala, mulai dari `from` di atas garis mata. */
export const band = ({ at, r }: Skin, from: number, sweep: number, wide: number, color: string) =>
  part(new SphereGeometry(1, 22, 3, from + Math.PI * 1.5, sweep, Math.PI / 2 - wide / 2, wide).rotateZ(Math.PI / 2).rotateX(Math.PI), color, placed(at, undefined, r))
/** Lembar lengkung di depan, misalnya visor helm. */
export const sheet = ({ at, r }: Skin, wide: number, low: number, high: number, color: string) =>
  part(new SphereGeometry(1, 16, 5, Math.PI / 2 - wide, wide * 2, Math.PI / 2 - high, high - low), color, placed(at, undefined, r))
/** Bulatan pipih di permukaan: mata, pipi, kancing. */
export const stamp = (on: Skin, yaw: number, pitch: number, [w, h]: Flat, color: string, roll = 0, out = 0, thick = 0.008) =>
  part(new SphereGeometry(1, 14, 4, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), color, surface(on, yaw, pitch, roll, [w, h, thick], out))
/** Garis lengkung di permukaan. Melengkung ke atas; putar setengah lingkaran untuk senyum. */
export const curve = (on: Skin, yaw: number, pitch: number, r: number, thick: number, color: string, roll = 0, sweep = Math.PI, out = 0) =>
  part(new TorusGeometry(r, thick, 5, 12, sweep), color, surface(on, yaw, pitch, roll + (Math.PI - sweep) / 2, [1, 1, 1], out))
/** Motif bunga tipis, seperti gambar pada kain. */
export function flower(on: Skin, yaw: number, pitch: number, r: number, color: string, petals = 5) {
  const geometry = new CircleGeometry(1, petals * 4)
  const at = geometry.getAttribute('position')
  for (let i = 1; i < at.count; i++) {
    const reach = 0.72 + 0.28 * Math.cos(petals * Math.atan2(at.getY(i), at.getX(i)))
    at.setXY(i, at.getX(i) * reach, at.getY(i) * reach)
  }
  return part(geometry, color, surface(on, yaw, pitch, yaw * 3, [r, r, 1], 0.004))
}

/** Roda menghadap samping, berputar pada sumbu x. Velg penuh untuk motor, jari-jari untuk sepeda. */
export function wheel(r: number, thick: number, hub: string, spokes = 0) {
  const side: Vec = [0, Math.PI / 2, 0]
  const flat: Vec = [0, 0, Math.PI / 2]
  const tyre = ring(r - thick, thick, '#24282b', [0, 0, 0], side)
  if (spokes) {
    return merge(
      tyre,
      ring(r - thick * 2.1, thick * 0.35, hub, [0, 0, 0], side),
      tube(r * 0.13, r * 0.13, thick * 2.6, hub, [0, 0, 0], flat, 8),
      ...Array.from({ length: spokes }, (_, i) => {
        const angle = (i / spokes) * Math.PI
        return box([0.004, (r - thick * 1.6) * 2, 0.004], hub, [0, 0, 0], [angle, 0, 0])
      }),
    )
  }
  return merge(
    tyre,
    tube(r * 0.66, r * 0.66, thick * 1.1, hub, [0, 0, 0], flat),
    tube(r * 0.24, r * 0.24, thick * 1.7, '#5b646a', [0, 0, 0], flat, 10),
    ...Array.from({ length: 5 }, (_, i) => {
      const angle = (i / 5) * Math.PI * 2
      return tube(r * 0.1, r * 0.1, thick * 1.25, '#5b646a', [0, Math.cos(angle) * r * 0.45, Math.sin(angle) * r * 0.45], flat, 6)
    }),
  )
}
