import type { BufferGeometry } from 'three'
import { ball, cone, curve, limb, merge, stamp, type Skin, type Vec } from '../parts'
import type { Rig } from './bagian'

const FUR = '#f7a03c'
const STRIPE = '#d9741c'
const CREAM = '#fff0da'
const BLUSH = '#f59a94'
const DARK = '#4a2413'

/** Kepala bulat besar: telinga runcing, belang di dahi, mata terpejam riang, dan mulut terbuka. */
function head(at: Vec): BufferGeometry[] {
  const skull: Skin = { at, r: [0.232, 0.19, 0.195] }
  const [, y, z] = at
  const muzzle: Skin = { at: [0, y - 0.075, z + 0.115], r: [0.1, 0.072, 0.092] }
  return [
    ball(1, FUR, skull.at, skull.r),
    ball(1, CREAM, [0, y - 0.075, z + 0.04], [0.172, 0.112, 0.145]),
    ball(1, CREAM, muzzle.at, muzzle.r),
    ...[-1, 1].flatMap((side) => [
      cone(0.082, 0.16, FUR, [side * 0.142, y + 0.185, z - 0.01], [0, side * 0.3, side * -0.32], 12),
      cone(0.052, 0.115, BLUSH, [side * 0.141, y + 0.177, z + 0.026], [0.08, side * 0.3, side * -0.32], 10),
      curve(skull, side * 0.48, 0.1, 0.036, 0.0085, DARK, 0, 2.7, 0.002),
      stamp(skull, side * 0.42, 0.52, [0.02, 0.012], CREAM),
      stamp(skull, side * 0.8, -0.12, [0.03, 0.017], BLUSH),
      // Belang pipi dan kumis.
      ...[0.12, -0.12].map((pitch) => stamp(skull, side * 1.32, pitch, [0.042, 0.011], STRIPE, side * 0.12)),
      ...[0.02, -0.035].map((dy) => limb([side * 0.09, y - 0.07 + dy * 0.5, z + 0.17], [side * 0.29, y - 0.065 + dy * 1.6, z + 0.115], 0.0035, DARK)),
      curve(muzzle, side * 0.24, 0.12, 0.026, 0.005, DARK, Math.PI, 2.6, 0.002),
    ]),
    // Belang di dahi sampai ke belakang kepala.
    ...[-0.24, 0, 0.24].flatMap((yaw) => [
      stamp(skull, yaw, 0.82 - Math.abs(yaw) * 0.3, [0.014, 0.05], STRIPE, -yaw * 0.6),
      stamp(skull, Math.PI + yaw * 1.6, 0.75 - Math.abs(yaw) * 0.3, [0.014, 0.055], STRIPE, yaw * 0.6),
    ]),
    stamp(muzzle, 0, 0.45, [0.019, 0.013], '#ee7f85', 0, 0.004),
    stamp(muzzle, 0, -0.32, [0.038, 0.036], '#8c2b2b', 0, 0.001),
    stamp(muzzle, 0, -0.52, [0.024, 0.016], '#f08a8a', 0, 0.007),
  ]
}

/** Belang melintang di punggung. */
const bands = (body: Skin, where: number[]) =>
  where.flatMap((along) => {
    const k = Math.sqrt(1 - along * along) * 0.985
    return Array.from({ length: 9 }, (_, i) => {
      const a = ((i - 4) / 4) * 1.25
      return ball(0.021, STRIPE, [Math.sin(a) * body.r[0] * k, body.at[1] + Math.cos(a) * body.r[1] * k, body.at[2] + along * body.r[2]], [2.3, 0.4, 0.9], [0, 0, -a])
    })
  })

/** Kucing Oren: gemuk, belang, kaki putih. Duduk saat diam dan berjalan dengan empat kaki. */
export function oren(): Rig {
  const trunk: Skin = { at: [0, 0.265, -0.1], r: [0.185, 0.155, 0.265] }
  const pear: Skin = { at: [0, 0.2, -0.05], r: [0.195, 0.2, 0.185] }
  const tail: Vec[] = [[0, 0, 0], [0, 0.03, -0.055], [0, 0.1, -0.085], [0, 0.18, -0.075], [0, 0.25, -0.085], [0, 0.305, -0.125]]
  return {
    body: merge(
      ball(1, FUR, trunk.at, trunk.r),
      ball(1, FUR, [0, 0.285, -0.25], [0.17, 0.15, 0.15]),
      ball(1, FUR, [0, 0.335, 0.07], [0.14, 0.15, 0.15]),
      ball(1, CREAM, [0, 0.22, -0.08], [0.15, 0.125, 0.24]),
      ball(1, CREAM, [0, 0.29, 0.125], [0.115, 0.13, 0.115]),
      ...bands(trunk, [0.35, 0.05, -0.25, -0.55]),
      ...head([0, 0.505, 0.2]),
    ),
    rest: merge(
      // Duduk: badan buah pir, dada krem, dan dua kaki depan tegak.
      ball(1, FUR, pear.at, pear.r),
      ball(1, FUR, [0, 0.33, -0.01], [0.145, 0.15, 0.14]),
      ball(1, CREAM, [0, 0.26, 0.04], [0.115, 0.17, 0.135]),
      ...[-1, 1].flatMap((side) => [
        limb([side * 0.068, 0.27, 0.1], [side * 0.066, 0.055, 0.135], 0.047, FUR),
        ball(0.055, CREAM, [side * 0.066, 0.036, 0.155], [0.95, 0.66, 1.15]),
        ball(1, FUR, [side * 0.145, 0.115, 0.005], [0.085, 0.115, 0.13]),
        ball(0.055, CREAM, [side * 0.158, 0.033, 0.12], [0.95, 0.6, 1.2]),
        ...[0.1, 0.16].map((y) => ball(0.02, STRIPE, [side * 0.214, y, 0], [0.4, 0.5, 1.9])),
        ...[0.15, 0.2].map((y) => ball(0.02, STRIPE, [side * 0.108, y, 0.123], [0.6, 0.45, 1])),
        ...[-0.013, 0.013].map((x) => ball(0.005, DARK, [side * 0.066 + x, 0.034, 0.215], [0.6, 2, 0.6])),
      ]),
      ...[0.36, 0.27, 0.18].flatMap((y) =>
        Array.from({ length: 5 }, (_, i) => {
          const a = Math.PI + ((i - 2) / 2) * 0.6
          const k = Math.sqrt(Math.max(0, 1 - ((y - pear.at[1]) / pear.r[1]) ** 2))
          const w = y > 0.3 ? 0.142 : pear.r[0] * k
          const d = y > 0.3 ? 0.135 : pear.r[2] * k
          return ball(0.021, STRIPE, [Math.sin(a) * w, y, (y > 0.3 ? -0.01 : pear.at[2]) + Math.cos(a) * d], [2.4, 0.6, 0.45], [0, a, 0])
        }),
      ),
      ...head([0, 0.505, 0.045]),
    ),
    legs: {
      geometry: merge(limb([0, 0, 0], [0, -0.125, 0], 0.057, FUR), ball(0.06, CREAM, [0, -0.144, 0.018], [0.98, 0.6, 1.2]), ball(0.02, BLUSH, [0, -0.176, 0.02], [1, 0.2, 1])),
      at: [[0.1, 0.18, 0.06], [-0.1, 0.18, 0.06], [0.105, 0.18, -0.27], [-0.105, 0.18, -0.27]],
    },
    tail: {
      geometry: merge(
        ...tail.slice(1).map((to, i) => limb(tail[i], to, 0.037, i % 2 ? STRIPE : FUR)),
        ball(0.043, CREAM, [0, 0.325, -0.145], [1, 1.15, 1]),
      ),
      at: [0, 0.34, -0.36],
      rest: { at: [0.13, 0.06, -0.1], turn: [0, -1.35, 0] },
    },
    tall: 0.8,
  }
}
