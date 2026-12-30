import type { BufferGeometry } from 'three'
import { ball, box, curve, limb, merge, ring, stamp, tube, type Skin, type Vec } from '../parts'

/**
 * Bagian yang dipakai bersama oleh para pion. Semua tokoh menghadap +z, jadi sisi kirinya di +x.
 * Ukurannya diambil dari lembar referensi: kepala besar, badan pendek, titik terendah di y = 0.
 */
export const SKIN = '#f3bd92'
export const INK = '#1d2226'
export const WHITE = '#fbfbf7'
export const STEEL = '#aab4ba'
const LIP = '#8a3a2c'

export interface Wheels {
  geometry: BufferGeometry
  at: Vec[]
  r: number
}

/** Kendaraan yang berdiri di samping tokohnya. */
export interface Ride {
  body: BufferGeometry
  wheels?: Wheels
  at: Vec
  /** Letak tokohnya selama perjalanan. */
  seat: Vec
}

export interface Rig {
  body: BufferGeometry
  /** Letak `body` kalau tidak di tengah, untuk tokoh yang punya kendaraan di samping. */
  at?: Vec
  wheels?: Wheels
  /** Setang yang bisa digoyang. */
  bar?: { geometry: BufferGeometry; at: Vec }
  /** Kaki yang mengayuh. */
  pedal?: { hip: Vec; hub: Vec; r: number; thigh: number; shin: number; upper: BufferGeometry; lower: BufferGeometry; crank: BufferGeometry }
  /** Lampu sein yang berkedip, lengkap dengan pendarnya. */
  signal?: Vec
  /** Pose duduk saat diam. `body` dipakai saat berjalan. */
  rest?: BufferGeometry
  /** Kaki hewan yang mengayun saat berjalan. */
  legs?: { geometry: BufferGeometry; at: Vec[] }
  tail?: { geometry: BufferGeometry; at: Vec; rest: { at: Vec; turn: Vec } }
  ride?: Ride
  /** Titik keluarnya asap atau jejak. Ikut `ride` kalau ada. */
  exhaust?: Vec
  /** Tinggi puncak kepala, tempat balon dialog. */
  tall: number
}

/** Mata bulat dengan kilau, alis, hidung, dan senyum kecil. */
export function face(on: Skin, { brow = INK, smile = 0.03, wide = 0.34, low = -0.05 } = {}) {
  return [
    ...[-1, 1].flatMap((side) => [
      stamp(on, side * wide, low, [0.0235, 0.0305], WHITE),
      stamp(on, side * wide * 0.97, low, [0.018, 0.026], '#3a2219', 0, 0.003),
      stamp(on, side * wide * 0.97 + 0.045, low + 0.07, [0.0065, 0.0075], WHITE, 0, 0.0085),
      curve(on, side * wide, low + 0.2, 0.03, 0.0055, brow, 0, 1.5),
      stamp(on, side * (wide + 0.17), low - 0.25, [0.022, 0.014], '#f0a285'),
    ]),
    stamp(on, 0, low - 0.13, [0.011, 0.009], '#dd9a70', 0, 0.004),
    curve(on, 0, low - 0.24, smile, 0.0045, LIP, Math.PI, 1.9),
  ]
}

export const ears = ({ at, r }: Skin) =>
  [-1, 1].map((side) => ball(0.034, SKIN, [at[0] + side * r[0] * 0.98, at[1] - r[1] * 0.12, at[2] - 0.01], [0.6, 1.1, 0.85]))

/** Kedua lengan dari bahu ke tangan. Titik diberikan untuk sisi kiri dan dicerminkan. */
export const arms = (shoulder: Vec, elbow: Vec, hand: Vec, upper: string, lower: string, glove = SKIN, r = 0.04) =>
  [-1, 1].flatMap((side) => {
    const flip = ([x, y, z]: Vec): Vec => [x * side, y, z]
    return [limb(flip(shoulder), flip(elbow), r, upper), limb(flip(elbow), flip(hand), r * 0.86, lower), ball(0.034, glove, flip(hand))]
  })

/** Setang motor dengan lampu depan bulat dan dua spion. Titik nolnya di poros setang. */
export const handlebar = (paint: string) =>
  merge(
    tube(0.013, 0.013, 0.34, INK, [0, 0.01, 0], [0, 0, Math.PI / 2], 8),
    ball(0.062, paint, [0, 0.015, 0.025], [1.35, 0.85, 0.95]),
    ring(0.04, 0.008, STEEL, [0, 0.02, 0.083]),
    ball(0.039, '#fff3b8', [0, 0.02, 0.078], [1, 1, 0.45]),
    ...[-1, 1].flatMap((side) => [
      tube(0.018, 0.018, 0.075, INK, [side * 0.165, 0.01, 0], [0, 0, Math.PI / 2], 8),
      limb([side * 0.12, 0.015, 0.01], [side * 0.185, 0.1, 0.005], 0.006, STEEL),
      ball(0.034, STEEL, [side * 0.195, 0.115, 0.005], [1.05, 0.9, 0.35]),
      ball(0.028, '#d8e6ec', [side * 0.195, 0.115, -0.004], [1.05, 0.9, 0.35]),
      limb([side * 0.09, 0.0, 0.028], [side * 0.165, 0.0, 0.034], 0.005, STEEL),
    ]),
  )

/** Lampu belakang, pelat nomor, dan bagian bawah motor. */
export const scooterRear = (y: number, z: number) => [
  ball(0.034, '#e2362f', [0, y, z], [1.25, 0.8, 0.5]),
  box([0.1, 0.062, 0.008], WHITE, [0, y - 0.085, z - 0.005], [0.12, 0, 0]),
]
