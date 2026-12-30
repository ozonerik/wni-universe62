import { ball, band, box, curve, dome, limb, merge, ring, sheet, slab, stamp, tube, wheel, type Skin, type Vec } from '../parts'
import { arms, face, handlebar, INK, scooterRear, SKIN, STEEL, WHITE, type Rig } from './bagian'

const GREEN = '#2fa836'
const DEEP = '#1f7f29'
const JEANS = '#2c4a6b'

/** Lambang bulat di helm dan kotak: karangan sendiri, bukan logo perusahaan. */
const badge = (on: Skin, yaw: number, r: number) => [
  curve(on, yaw, 0, r, r * 0.16, WHITE, 0, Math.PI * 2),
  stamp(on, yaw, 0, [r * 0.42, r * 0.42], WHITE),
]

/** Abang Ojol: helm hijau ber-visor, jaket hijau-hitam, dan motor matic dengan kotak makanan. */
export function ojol(): Rig {
  const head: Skin = { at: [0, 0.762, 0.012], r: [0.134, 0.136, 0.14] }
  const helmet: Skin = { at: [0, 0.795, -0.03], r: [0.174, 0.172, 0.182] }
  const crate: Vec = [0, 0.515, -0.35]
  const r = 0.112
  return {
    body: merge(
      // Bodi motor yang runcing ke belakang.
      slab([[0.165, 0.46], [0.215, 0.45], [0.285, 0.27], [0.255, 0.16], [0.2, 0.1], [-0.12, 0.1], [-0.15, 0.14], [0.17, 0.145], [0.215, 0.2], [0.2, 0.3]], 0.2, GREEN, 0, 0.018),
      ball(0.075, GREEN, [0, 0.3, 0.238], [0.85, 1.9, 0.6]),
      ...[-1, 1].map((side) => ball(0.03, '#fff3b8', [side * 0.052, 0.375, 0.262], [0.55, 1.25, 0.5], [0, 0, side * 0.5])),
      slab([[0.45, 0.2], [0.4, 0.26], [0.29, 0.265], [0.22, 0.2], [0.29, 0.232], [0.39, 0.228]], 0.09, GREEN, 0, 0.01),
      box([0.15, 0.01, 0.27], '#3b4247', [0, 0.15, 0.03]),
      slab([[-0.06, 0.3], [-0.05, 0.16], [-0.16, 0.16], [-0.3, 0.23], [-0.47, 0.3], [-0.45, 0.335], [-0.2, 0.34]], 0.2, GREEN, 0, 0.025),
      ball(0.09, GREEN, [0, 0.25, -0.17], [1.2, 0.85, 1.3]),
      slab([[-0.05, 0.325], [-0.06, 0.355], [-0.3, 0.37], [-0.47, 0.35], [-0.47, 0.33], [-0.2, 0.325]], 0.16, INK, 0, 0.012),
      // Mesin, knalpot, dan spatbor belakang.
      box([0.13, 0.065, 0.2], '#6d767c', [0, 0.115, -0.2]),
      ...[-0.27, -0.23, -0.19, -0.15].map((z) => box([0.135, 0.067, 0.008], '#566066', [0, 0.114, z])),
      tube(0.032, 0.036, 0.19, '#596268', [-0.105, 0.115, -0.34], [Math.PI / 2 - 0.12, 0, 0], 10),
      tube(0.022, 0.022, 0.01, STEEL, [-0.105, 0.127, -0.438], [Math.PI / 2 - 0.12, 0, 0], 10),
      slab([[-0.42, 0.3], [-0.5, 0.2], [-0.48, 0.19], [-0.4, 0.27]], 0.08, INK, 0, 0.004),
      ...scooterRear(0.297, -0.475),
      // Jaket, celana jins, dan sepatu cokelat.
      tube(0.09, 0.105, 0.21, GREEN, [0, 0.475, -0.05], [0.05, 0, 0], 18),
      ball(0.1, GREEN, [0, 0.572, -0.045], [1.18, 0.55, 0.95]),
      ball(0.1, JEANS, [0, 0.375, -0.055], [1.2, 0.6, 1.1]),
      box([0.008, 0.19, 0.006], INK, [0, 0.49, 0.053], [0.09, 0, 0]),
      box([0.14, 0.02, 0.006], WHITE, [0, 0.515, 0.046], [0.09, 0, 0]),
      tube(0.066, 0.078, 0.045, INK, [0, 0.618, -0.035]),
      ...[-1, 1].flatMap((side) => [
        limb([side * 0.06, 0.365, -0.02], [side * 0.098, 0.345, 0.12], 0.05, JEANS),
        limb([side * 0.098, 0.345, 0.12], [side * 0.088, 0.21, 0.09], 0.042, JEANS),
        ball(0.046, '#5a3826', [side * 0.086, 0.176, 0.112], [0.85, 0.6, 1.4]),
        // Bahu hijau di atas lengan hitam.
        ball(0.05, GREEN, [side * 0.112, 0.557, -0.035]),
        limb([side * 0.126, 0.53, -0.01], [side * 0.165, 0.468, 0.045], 0.046, GREEN),
      ]),
      ...arms([0.105, 0.55, -0.035], [0.178, 0.45, 0.06], [0.165, 0.475, 0.168], INK, INK, '#33393d', 0.043),
      // Kotak pengantar makanan di rak belakang.
      box([0.17, 0.014, 0.24], INK, [0, 0.366, -0.36]),
      box([0.27, 0.25, 0.28], GREEN, crate),
      box([0.285, 0.05, 0.295], DEEP, [0, 0.645, -0.35]),
      box([0.275, 0.012, 0.285], INK, [0, 0.618, -0.35]),
      ...[-0.075, 0.075].map((z) => box([0.29, 0.3, 0.026], INK, [0, 0.522, crate[2] + z])),
      box([0.05, 0.018, 0.012], INK, [0, 0.6, -0.5]),
      ring(0.05, 0.009, WHITE, [0, 0.505, -0.492]),
      ball(0.022, WHITE, [0, 0.505, -0.491], [1, 1, 0.3]),
      // Kepala di dalam helm.
      ball(1, SKIN, head.at, head.r),
      ...face(head, { low: -0.1 }),
      dome(1, INK, [0, 0.79, -0.034], [-0.24, 0, 0], 0.68, [0.169, 0.167, 0.177]),
      dome(1, GREEN, helmet.at, [-0.3, 0, 0], 0.6, helmet.r),
      band({ at: helmet.at, r: [0.179, 0.178, 0.188] }, 0.35, 3.05, 0.52, WHITE),
      ...badge(helmet, Math.PI / 2, 0.034),
      ...badge(helmet, -Math.PI / 2, 0.034),
      // Visor terangkat di atas dahi.
      sheet({ at: [0, 0.795, -0.03], r: [0.186, 0.184, 0.215] }, 1.15, 0.12, 0.62, '#c3d6d4'),
      ...[-1, 1].map((side) => limb([side * 0.132, 0.72, 0.03], [side * 0.075, 0.64, 0.075], 0.009, INK)),
    ),
    wheels: { geometry: wheel(r, 0.031, '#b9c2c7'), at: [[0, r, 0.335], [0, r, -0.325]] as Vec[], r },
    bar: { geometry: handlebar(GREEN), at: [0, 0.472, 0.19] },
    exhaust: [-0.105, 0.13, -0.47],
    tall: 0.98,
  }
}
