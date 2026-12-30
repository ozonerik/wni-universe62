import { ball, box, dome, flower, limb, merge, ring, slab, stamp, tube, wheel, type Skin, type Vec } from '../parts'
import { arms, face, handlebar, INK, scooterRear, SKIN, STEEL, WHITE, type Rig } from './bagian'

const PINK = '#f0669f'
const HIJAB = '#f4689f'
const FOLD = '#d94c86'
const DRESS = '#ea6470'
const BLOOMS = ['#ffd04a', '#ff9d3c', '#8fd0dc', '#ffd04a', '#ffe9a8']

/** Emak Sein Kiri: hijab pink, daster bunga, dan motor matic pink bergaya klasik. */
export function emak(): Rig {
  const head: Skin = { at: [0, 0.752, 0.03], r: [0.138, 0.14, 0.142] }
  const chest: Skin = { at: [0, 0.46, -0.05], r: [0.125, 0.15, 0.108] }
  const lap: Skin = { at: [0, 0.345, 0], r: [0.142, 0.085, 0.165] }
  const r = 0.102
  return {
    body: merge(
      // Tameng depan menyambung ke pijakan kaki.
      slab([[0.168, 0.46], [0.212, 0.46], [0.262, 0.3], [0.268, 0.17], [0.225, 0.092], [-0.13, 0.092], [-0.13, 0.13], [0.18, 0.135], [0.222, 0.2], [0.216, 0.3]], 0.235, PINK, 0, 0.018),
      ball(0.07, PINK, [0, 0.3, 0.238], [0.55, 2.2, 0.55]),
      box([0.05, 0.016, 0.01], '#ffd9e6', [0, 0.335, 0.274]),
      flower({ at: [0, 0.27, 0.2], r: [0.12, 0.1, 0.075] }, 0.75, 0.1, 0.02, '#ffd04a'),
      flower({ at: [0, 0.27, 0.2], r: [0.12, 0.1, 0.075] }, -0.75, 0.1, 0.02, '#ffd04a'),
      ball(0.1, PINK, [0, 0.155, 0.33], [0.62, 0.85, 1.12]),
      box([0.17, 0.008, 0.26], '#8b3a5e', [0, 0.136, 0.05]),
      // Badan belakang yang gembung di kedua sisi.
      ball(0.1, PINK, [0, 0.232, -0.235], [1.15, 1.02, 1.85]),
      ...[-1, 1].flatMap((side) => [
        ball(0.1, PINK, [side * 0.075, 0.205, -0.255], [0.62, 0.86, 1.5]),
        box([0.004, 0.006, 0.09], '#ffc3da', [side * 0.137, 0.222, -0.27]),
        box([0.004, 0.006, 0.09], '#ffc3da', [side * 0.137, 0.204, -0.27]),
        ball(0.02, '#ffb42e', [side * 0.088, 0.262, -0.392], [0.9, 0.9, 0.8]),
      ]),
      // Mesin dan knalpot.
      box([0.14, 0.05, 0.17], '#6d767c', [0, 0.1, -0.2]),
      ...[-0.05, -0.02, 0.01].map((z) => box([0.145, 0.052, 0.008], '#566066', [0, 0.099, z - 0.18])),
      tube(0.024, 0.028, 0.17, STEEL, [-0.105, 0.088, -0.29], [Math.PI / 2, 0, 0], 10),
      ball(0.09, INK, [0, 0.338, -0.225], [0.95, 0.38, 1.6]),
      ...scooterRear(0.275, -0.418),
      // Daster: badan, pangkuan, dan kaki sampai mata kaki.
      tube(0.082, 0.122, 0.22, DRESS, [0, 0.455, -0.05], [0.06, 0, 0], 18),
      ball(0.1, DRESS, [0, 0.55, -0.045], [1.12, 0.6, 0.92]),
      ball(0.1, DRESS, [0, 0.365, -0.05], [1.35, 0.72, 1.2]),
      ...[-1, 1].flatMap((side) => [
        limb([side * 0.058, 0.352, -0.02], [side * 0.082, 0.33, 0.115], 0.056, DRESS),
        tube(0.055, 0.068, 0.15, DRESS, [side * 0.085, 0.25, 0.105], [0.16, 0, 0]),
        ball(0.045, INK, [side * 0.082, 0.157, 0.115], [0.8, 0.55, 1.35]),
      ]),
      ...arms([0.095, 0.55, -0.04], [0.172, 0.445, 0.05], [0.168, 0.478, 0.17], DRESS, DRESS),
      ...[[0.25, 0.35], [-0.35, 0.1], [0.6, -0.15], [-0.8, 0.45], [1.2, 0.3], [-1.35, 0.05], [2.1, 0.35], [-2.2, 0.1], [2.75, 0], [-2.8, 0.45], [3.1, -0.35], [1.7, -0.2]].map(([yaw, pitch], i) =>
        flower(chest, yaw, pitch, 0.034, BLOOMS[i % 5]),
      ),
      ...[[0.45, 0.55], [-0.45, 0.6], [0.9, 0.25], [-0.95, 0.3], [1.5, 0.3], [-1.55, 0.25], [2.4, 0.1], [-2.4, 0.15]].map(([yaw, pitch], i) =>
        flower(lap, yaw, pitch, 0.032, BLOOMS[(i + 2) % 5]),
      ),
      ...[-1, 1].flatMap((side) => {
        const shin: Skin = { at: [side * 0.085, 0.25, 0.108], r: [0.064, 0.08, 0.064] }
        const sleeve: Skin = { at: [side * 0.138, 0.5, 0.005], r: [0.044, 0.07, 0.05] }
        return [
          flower(shin, side * 1.2, -0.1, 0.021, BLOOMS[1]),
          flower(shin, side * 0.2, 0.2, 0.02, BLOOMS[2]),
          flower(sleeve, side * 1.3, 0.1, 0.021, BLOOMS[0]),
          flower(sleeve, side * 2.6, -0.1, 0.018, BLOOMS[2]),
        ]
      }),
      // Hijab dengan ciput putih, lilitan di leher, dan ujung kain di belakang.
      dome(0.182, HIJAB, [0, 0.76, -0.032], [-Math.PI / 2, 0, 0], 0.76, [0.97, 1, 1.02]),
      ring(0.123, 0.011, HIJAB, [0, 0.76, 0.098]),
      dome(0.17, WHITE, [0, 0.76, -0.028], [-Math.PI / 2, 0, 0], 0.795),
      ring(0.109, 0.008, WHITE, [0, 0.758, 0.107]),
      ball(1, SKIN, head.at, head.r),
      ball(0.1, HIJAB, [0, 0.6, -0.012], [1.25, 0.62, 1.22]),
      ball(0.1, HIJAB, [0.012, 0.548, 0.04], [0.85, 0.66, 0.5]),
      ball(0.1, HIJAB, [0.015, 0.585, -0.165], [0.72, 0.95, 0.42], [0.45, 0, 0.15]),
      ball(0.07, FOLD, [0.045, 0.52, -0.2], [0.55, 0.75, 0.35], [0.5, 0, 0.35]),
      ...face(head, { brow: '#4a2a20' }),
      stamp(head, 0, -0.33, [0.017, 0.006], '#d9546a', 0, 0.002),
    ),
    wheels: { geometry: wheel(r, 0.03, '#b9c2c7'), at: [[0, r, 0.33], [0, r, -0.3]] as Vec[], r },
    bar: { geometry: handlebar(PINK), at: [0, 0.472, 0.19] },
    // Mengikuti gambar: di tampak depan, cahayanya ada di kiri gambar.
    signal: [-0.115, 0.49, 0.265],
    tall: 0.97,
  }
}
