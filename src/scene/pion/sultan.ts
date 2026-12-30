import { ball, box, cone, curve, limb, merge, plate, ring, sheet, slab, stamp, tube, type Skin, type Vec } from '../parts'
import { ears, INK, SKIN, STEEL, WHITE, type Rig } from './bagian'

const GOLD = '#e8b52e'
const SHINE = '#f6d25c'
const DEEP = '#b98718'
const SUIT = '#25262b'
const HAIR = '#2b211d'

/** Jet pribadi emas dengan sayap menyapu ke belakang, dua mesin, dan roda pendarat. */
function jet() {
  const hull: Skin = { at: [0, 0.135, 0.02], r: [0.098, 0.09, 0.265] }
  const wing = (side: number): [number, number][] => [[side * 0.05, 0.09], [side * 0.29, -0.08], [side * 0.29, -0.145], [side * 0.05, -0.05]]
  const small = (side: number): [number, number][] => [[side * 0.02, -0.2], [side * 0.13, -0.29], [side * 0.13, -0.33], [side * 0.02, -0.29]]
  return merge(
    ball(1, GOLD, hull.at, hull.r),
    cone(0.076, 0.26, GOLD, [0, 0.15, -0.21], [-Math.PI / 2 - 0.08, 0, 0], 16),
    tube(0.024, 0.03, 0.03, INK, [0, 0.16, -0.325], [Math.PI / 2, 0, 0], 10),
    ...[-1, 1].flatMap((side) => {
      const edge = side < 0 ? (points: [number, number][]) => [...points].reverse() : (points: [number, number][]) => points
      return [
        plate(edge(wing(side)), 0.016, SHINE, 0.112),
        plate(edge(small(side)), 0.013, SHINE, 0.175),
        // Mesin di bawah sayap.
        tube(0.03, 0.026, 0.11, GOLD, [side * 0.165, 0.09, -0.02], [Math.PI / 2, 0, 0], 12),
        tube(0.022, 0.022, 0.008, INK, [side * 0.165, 0.09, 0.034], [Math.PI / 2, 0, 0], 10),
        ring(0.026, 0.005, SHINE, [side * 0.165, 0.09, 0.034]),
        ...[0.35, 0.05, -0.25, -0.52].map((lean) => stamp(hull, side * (Math.PI / 2 - lean), 0.3, [0.014, 0.016], '#2a3138')),
        limb([side * 0.045, 0.08, -0.05], [side * 0.055, 0.03, -0.05], 0.006, STEEL),
        tube(0.022, 0.022, 0.02, INK, [side * 0.058, 0.022, -0.05], [0, 0, Math.PI / 2], 10),
      ]
    }),
    sheet({ at: hull.at, r: [0.1, 0.092, 0.268] }, 0.95, 0.42, 0.85, '#2a3138'),
    slab([[-0.17, 0.19], [-0.29, 0.335], [-0.345, 0.335], [-0.3, 0.17]], 0.016, SHINE, 0, 0.004),
    limb([0, 0.08, 0.17], [0, 0.025, 0.17], 0.006, STEEL),
    tube(0.018, 0.018, 0.016, INK, [0, 0.018, 0.17], [0, 0, Math.PI / 2], 10),
  )
}

/** Sultan: kacamata hitam, mahkota miring, jas hitam bertepi emas, tongkat, dan koper. */
export function sultan(): Rig {
  const head: Skin = { at: [0, 0.6, 0.012], r: [0.142, 0.138, 0.14] }
  const crown: Vec = [0.05, 0.775, -0.02]
  const cane: Vec = [-0.185, 0.255, 0.075]
  return {
    body: merge(
      // Sepatu dan celana.
      ...[-1, 1].flatMap((side) => [
        ball(0.045, '#17181b', [side * 0.05, 0.0225, 0.025], [0.88, 0.5, 1.4]),
        tube(0.046, 0.043, 0.2, SUIT, [side * 0.05, 0.13, 0], undefined, 12),
      ]),
      // Jas dengan kerah, tepi emas, dan kancing.
      tube(0.082, 0.108, 0.2, SUIT, [0, 0.315, 0], undefined, 20, [1.05, 1, 0.86]),
      ball(0.1, SUIT, [0, 0.41, 0], [1.08, 0.55, 0.85]),
      tube(0.111, 0.111, 0.01, GOLD, [0, 0.219, 0], undefined, 20, [1.05, 1, 0.86]),
      box([0.062, 0.13, 0.012], WHITE, [0, 0.385, 0.076], [-0.12, 0, 0]),
      box([0.018, 0.05, 0.012], GOLD, [0, 0.4, 0.085], [-0.12, 0, 0]),
      box([0.026, 0.02, 0.014], GOLD, [0, 0.434, 0.082]),
      box([0.05, 0.09, 0.01], SUIT, [0, 0.315, 0.086], [-0.1, 0, 0]),
      ...[-1, 1].flatMap((side) => [
        box([0.034, 0.13, 0.014], SUIT, [side * 0.041, 0.375, 0.08], [-0.12, side * 0.25, side * -0.24]),
        limb([side * 0.045, 0.444, 0.074], [side * 0.014, 0.31, 0.097], 0.0055, GOLD),
        limb([side * 0.014, 0.31, 0.097], [side * 0.022, 0.222, 0.1], 0.0045, GOLD),
        box([0.045, 0.008, 0.008], GOLD, [side * 0.068, 0.272, 0.082], [0, side * 0.5, 0]),
      ]),
      ...[0.33, 0.29, 0.255].map((y) => ball(0.007, SHINE, [0, y, 0.096])),
      box([0.006, 0.09, 0.004], '#17181b', [0, 0.255, -0.093]),
      // Tangan kanan memegang tongkat, tangan kiri membawa koper.
      limb([-0.1, 0.41, 0], [-0.16, 0.33, 0], 0.037, SUIT),
      limb([-0.16, 0.33, 0], [-0.18, 0.29, 0.055], 0.032, SUIT),
      ball(0.036, GOLD, [-0.18, 0.285, 0.06], [1, 0.45, 1], [0.5, 0, 0]),
      ball(0.032, SKIN, [-0.185, 0.268, 0.075]),
      limb([cane[0], 0.012, 0.085], [cane[0], 0.285, 0.075], 0.009, GOLD),
      ball(0.02, SHINE, [cane[0], 0.298, 0.075]),
      limb([0.1, 0.41, 0], [0.15, 0.32, 0], 0.037, SUIT),
      limb([0.15, 0.32, 0], [0.158, 0.25, 0.012], 0.032, SUIT),
      tube(0.036, 0.036, 0.014, GOLD, [0.158, 0.236, 0.012], undefined, 12),
      ball(0.032, SKIN, [0.158, 0.21, 0.014]),
      box([0.048, 0.125, 0.17], GOLD, [0.158, 0.115, 0.014]),
      box([0.052, 0.012, 0.174], DEEP, [0.158, 0.128, 0.014]),
      ...[-0.045, 0.045].map((z) => box([0.054, 0.022, 0.014], SHINE, [0.158, 0.132, 0.014 + z])),
      limb([0.158, 0.178, -0.022], [0.158, 0.196, -0.018], 0.006, DEEP),
      limb([0.158, 0.178, 0.05], [0.158, 0.196, 0.046], 0.006, DEEP),
      limb([0.158, 0.197, -0.018], [0.158, 0.197, 0.046], 0.006, DEEP),
      // Kepala: rambut klimis berjambul ke samping.
      tube(0.04, 0.045, 0.05, SKIN, [0, 0.455, 0], undefined, 12),
      ball(1, SKIN, head.at, head.r),
      ...ears(head),
      ball(1, HAIR, [0, 0.635, -0.032], [0.151, 0.142, 0.144]),
      ball(1, HAIR, [-0.035, 0.735, 0.05], [0.1, 0.045, 0.082], [0.25, 0, 0.18]),
      ball(1, HAIR, [0.055, 0.725, 0.045], [0.08, 0.042, 0.078], [0.25, 0, -0.35]),
      // Kacamata hitam lebar.
      ...[-1, 1].flatMap((side) => [
        stamp(head, side * 0.37, 0, [0.055, 0.043], INK, side * 0.06, 0.003),
        stamp(head, side * 0.28, 0.06, [0.014, 0.006], '#69757c', 0.4, 0.013),
        curve(head, side * 0.36, 0.33, 0.032, 0.007, HAIR, side * -0.1, 1.3),
        limb([side * 0.09, 0.605, 0.112], [side * 0.141, 0.605, 0], 0.008, INK),
      ]),
      box([0.05, 0.016, 0.01], INK, [0, 0.612, 0.153]),
      ball(0.012, '#e3a077', [0, 0.568, 0.148]),
      curve(head, 0, -0.42, 0.03, 0.0045, '#8a3a2c', Math.PI, 1.6),
      // Mahkota emas kecil, sedikit miring seperti di gambar.
      tube(0.07, 0.06, 0.04, GOLD, crown, [0, 0, -0.16], 18),
      ring(0.062, 0.008, SHINE, [crown[0] - 0.003, crown[1] - 0.018, crown[2]], [Math.PI / 2, -0.16, 0]),
      ...Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2
        const x = Math.sin(a) * 0.063
        return [
          cone(0.028, 0.06, GOLD, [crown[0] + x + 0.007, crown[1] + 0.04 - x * 0.16, crown[2] + Math.cos(a) * 0.063], [0, 0, -0.16], 8),
          ball(0.009, SHINE, [crown[0] + x + 0.012, crown[1] + 0.07 - x * 0.16, crown[2] + Math.cos(a) * 0.063]),
        ]
      }).flat(),
      ball(0.011, '#d8343c', [crown[0], crown[1] - 0.002, crown[2] + 0.066], [1, 1, 0.5]),
    ),
    at: [-0.2, 0, 0.13],
    ride: { body: jet(), at: [0.2, 0, -0.12], seat: [0, 0.2, 0.02] },
    exhaust: [0, 0.16, -0.36],
    tall: 0.9,
  }
}
