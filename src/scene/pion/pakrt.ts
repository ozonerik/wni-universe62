import { ball, box, curve, dome, flower, limb, merge, ring, slab, stamp, tube, wheel, type Skin, type Vec } from '../parts'
import { arms, ears, INK, SKIN, STEEL, WHITE, type Rig } from './bagian'

const BATIK = '#2f62ae'
const MOTIF = '#cfe0f2'
const PANTS = '#2d323c'
const HAIR = '#55585a'
const FRAME = '#1f2326'
const RATTAN = '#a8703a'
const RIM = '#7d4f26'

/** Pak RT: peci hitam, kacamata bulat, kumis, batik biru, dan sepeda ontel berkeranjang. */
export function pakrt(): Rig {
  const head: Skin = { at: [0, 0.73, -0.01], r: [0.148, 0.142, 0.15] }
  const chest: Skin = { at: [0, 0.5, -0.1], r: [0.122, 0.17, 0.112] }
  const r = 0.158
  const hub: Vec = [0, 0.165, -0.045]
  const front: Vec = [0, r, 0.3]
  const back: Vec = [0, r, -0.3]
  const seat: Vec = [0, 0.33, -0.12]
  const neck: Vec = [0, 0.4, 0.185]
  const thigh = 0.15
  const shin = 0.165
  return {
    body: merge(
      // Rangka ontel: dua pipa menurun, garpu, dan penutup rantai.
      limb(neck, hub, 0.013, FRAME),
      limb([0, 0.35, 0.2], [0, 0.23, -0.07], 0.011, FRAME),
      limb(seat, hub, 0.012, FRAME),
      ...[-1, 1].flatMap((side) => [
        limb([side * 0.024, r, -0.3], [side * 0.012, hub[1], hub[2]], 0.008, FRAME),
        limb([side * 0.024, r, -0.3], [side * 0.01, 0.31, -0.115], 0.007, FRAME),
        limb([side * 0.024, r, 0.3], [side * 0.018, 0.33, 0.215], 0.009, STEEL),
        // Rak belakang.
        limb([side * 0.045, 0.335, -0.17], [side * 0.045, 0.335, -0.45], 0.006, STEEL),
        limb([side * 0.045, 0.335, -0.42], [side * 0.026, r, -0.3], 0.005, STEEL),
      ]),
      limb([0, 0.33, 0.215], [0, 0.46, 0.165], 0.014, STEEL),
      ...[-0.19, -0.26, -0.33, -0.4, -0.45].map((z) => box([0.095, 0.008, 0.01], STEEL, [0, 0.337, z])),
      slab([[-0.02, 0.2], [0.0, 0.165], [-0.02, 0.13], [-0.27, 0.142], [-0.31, 0.16], [-0.27, 0.178]], 0.016, FRAME, 0.032, 0.004),
      ring(r + 0.012, 0.009, RIM, front, [0, Math.PI / 2, 0], 2),
      ring(r + 0.012, 0.009, RIM, back, [0, Math.PI / 2, 0], 2.6),
      ball(0.026, '#e2362f', [0, 0.3, -0.462], [0.8, 1, 0.6]),
      ball(0.06, '#6b4326', [0, 0.345, -0.13], [1, 0.4, 1.5]),
      // Setang lebar melengkung ke arah pengendara, lampu, dan bel.
      limb([-0.07, 0.475, 0.175], [0.07, 0.475, 0.175], 0.01, STEEL),
      ...[-1, 1].flatMap((side) => [
        limb([side * 0.07, 0.475, 0.175], [side * 0.165, 0.468, 0.14], 0.01, STEEL),
        limb([side * 0.165, 0.468, 0.15], [side * 0.18, 0.46, 0.08], 0.015, INK),
      ]),
      ball(0.034, STEEL, [0, 0.455, 0.205], [1, 1, 0.8]),
      ball(0.03, '#fff3b8', [0, 0.455, 0.222], [1, 1, 0.6]),
      ball(0.018, '#e8c24a', [0.06, 0.495, 0.17]),
      // Keranjang rotan berisi dokumen.
      slab([[0.235, 0.422], [0.405, 0.422], [0.385, 0.302], [0.255, 0.302]], 0.185, RATTAN, 0, 0.022),
      ...[0.325, 0.35, 0.375, 0.4].map((y) => box([0.187, 0.006, 0.137 + (y - 0.3) * 0.3], RIM, [0, y, 0.32])),
      ...[-0.06, -0.02, 0.02, 0.06].map((x) => box([0.006, 0.09, 0.158], RIM, [x, 0.36, 0.32])),
      box([0.2, 0.018, 0.185], RIM, [0, 0.42, 0.32]),
      box([0.165, 0.004, 0.15], '#4a2f18', [0, 0.43, 0.32]),
      box([0.115, 0.15, 0.012], '#8a5a2e', [0, 0.458, 0.318], [-1.05, 0, 0]),
      box([0.1, 0.13, 0.012], WHITE, [0, 0.468, 0.321], [-1.05, 0, 0]),
      box([0.045, 0.016, 0.016], STEEL, [0, 0.5, 0.268], [-1.05, 0, 0]),
      ...[-0.02, 0.005, 0.03].map((d) => box([0.066, 0.006, 0.004], '#8b979d', [0, 0.4745 - d * 0.5, 0.325 + d * 0.87], [-1.05, 0, 0])),
      // Kemeja batik biru bermotif bunga putih.
      tube(0.092, 0.115, 0.24, BATIK, [0, 0.49, -0.105], [0.1, 0, 0], 18),
      ball(0.1, BATIK, [0, 0.592, -0.09], [1.15, 0.55, 0.92]),
      ball(0.1, PANTS, [0, 0.375, -0.115], [1.12, 0.52, 1.1]),
      box([0.006, 0.2, 0.006], '#24508f', [0, 0.49, 0.005], [0.1, 0, 0]),
      box([0.055, 0.05, 0.01], SKIN, [0, 0.594, 0.002], [0.5, 0, Math.PI / 4]),
      ...[-1, 1].map((side) => box([0.06, 0.028, 0.012], '#3f74c2', [side * 0.045, 0.607, 0.002], [0.3, 0, side * 0.7])),
      ...arms([0.1, 0.59, -0.085], [0.178, 0.5, -0.02], [0.176, 0.478, 0.095], BATIK, BATIK, SKIN, 0.042),
      ...[[0.4, 0.35], [-0.45, 0.2], [0.5, -0.25], [-0.5, -0.4], [1.1, 0.1], [-1.15, -0.1], [2.1, 0.4], [-2.1, 0.4], [2.6, 0.1], [-2.6, 0.05], [Math.PI, 0.35], [2.2, -0.25], [-2.2, -0.3], [Math.PI, -0.3]].map(([yaw, pitch]) =>
        flower(chest, yaw, pitch, 0.032, MOTIF, 4),
      ),
      ...[-1, 1].flatMap((side) => {
        const sleeve: Skin = { at: [side * 0.14, 0.545, -0.052], r: [0.045, 0.07, 0.055] }
        return [flower(sleeve, side * 1.4, 0.2, 0.02, MOTIF, 4), flower(sleeve, side * 2.7, -0.1, 0.02, MOTIF, 4), flower(sleeve, side * 0.6, -0.2, 0.017, MOTIF, 4)]
      }),
      // Kepala: rambut keabu-abuan, kacamata bulat, kumis, dan peci.
      tube(0.05, 0.055, 0.05, SKIN, [0, 0.61, -0.06]),
      ball(1, SKIN, head.at, head.r),
      ...ears(head),
      ball(1, HAIR, [0, 0.742, -0.042], [0.15, 0.135, 0.142]),
      ...[-1, 1].flatMap((side) => [
        stamp(head, side * 0.36, 0, [0.028, 0.031], WHITE),
        stamp(head, side * 0.33, 0, [0.014, 0.017], '#2c1b14', 0, 0.004),
        curve(head, side * 0.36, 0, 0.041, 0.006, INK, 0, Math.PI * 2, 0.008),
        curve(head, side * 0.36, 0.36, 0.03, 0.008, INK, side * -0.12, 1.5),
        limb([side * 0.092, 0.735, 0.11], [side * 0.147, 0.74, 0.0], 0.005, INK),
      ]),
      box([0.022, 0.006, 0.006], INK, [0, 0.732, 0.149]),
      ball(0.02, '#e9a77c', [0, 0.7, 0.143], [1, 0.85, 0.8]),
      stamp(head, 0, -0.5, [0.03, 0.013], '#7a2a24'),
      stamp(head, 0, -0.44, [0.025, 0.006], WHITE, 0, 0.004),
      ...[-1, 1].map((side) => stamp(head, side * 0.15, -0.32, [0.03, 0.011], INK, side * -0.28, 0.004)),
      tube(0.156, 0.15, 0.145, '#23262a', [0, 0.878, -0.025], [-0.05, 0, 0], 22, [0.98, 1, 1.04]),
      dome(0.156, '#2c3034', [0, 0.949, -0.029], [-0.05, 0, 0], 0.5, [0.98, 0.14, 1.04]),
    ),
    wheels: { geometry: wheel(r, 0.012, '#c9d2d6', 7), at: [front, back], r },
    pedal: {
      hip: [0.062, 0.37, -0.085],
      hub,
      r: 0.045,
      thigh,
      shin,
      upper: limb([0, 0, 0], [0, -thigh, 0], 0.046, PANTS),
      lower: merge(limb([0, 0, 0], [0, -shin + 0.02, 0], 0.037, PANTS), ball(0.042, '#6b3f22', [0, -shin + 0.004, 0.028], [0.85, 0.55, 1.5])),
      crank: merge(ring(0.036, 0.006, STEEL, [0.026, 0, 0], [0, Math.PI / 2, 0]), box([0.012, 0.055, 0.014], STEEL, [0.045, 0.022, 0]), box([0.012, 0.055, 0.014], STEEL, [-0.045, -0.022, 0]), box([0.05, 0.012, 0.045], INK, [0.07, 0.045, 0]), box([0.05, 0.012, 0.045], INK, [-0.07, -0.045, 0])),
    },
    tall: 0.98,
  }
}
