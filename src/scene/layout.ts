/** Ukuran papan dalam satuan 3D: petak biasa 1 x 1,5 dan sudut 1,5 x 1,5, total 12. */
export const SIZE = 12
export const GAP = 0.07
/** Tinggi permukaan atas petak. */
export const TOP = 0.2

const track = (n: number) => (n === 1 ? 0.75 : n === 11 ? 11.25 : n) - SIZE / 2

export interface Place {
  x: number
  z: number
  /** Lebar searah x dan dalam searah z. */
  w: number
  d: number
  /** Arah ke tengah papan. Sudut menunjuk ke dalam secara diagonal. */
  inX: number
  inZ: number
  corner: boolean
}

function place(i: number): Place {
  const n = i % 10
  const side = Math.floor(i / 10)
  const col = [11 - n, 1, 1 + n, 11][side]
  const row = [11, 11 - n, 1, 1 + n][side]
  const x = track(col)
  const z = track(row)
  const corner = n === 0
  const vertical = side % 2 === 1
  return {
    x,
    z,
    corner,
    w: corner || vertical ? 1.5 : 1,
    d: corner || !vertical ? 1.5 : 1,
    inX: corner ? -Math.sign(x) : [0, 1, 0, -1][side],
    inZ: corner ? -Math.sign(z) : [-1, 0, 1, 0][side],
  }
}

export const PLACES = Array.from({ length: 40 }, (_, i) => place(i))

/** Geseran supaya pion di petak yang sama tidak bertumpuk. */
const OFFSETS = [
  [[0, 0]],
  [[-1, 0], [1, 0]],
  [[-1, -0.7], [1, -0.7], [0, 0.8]],
  [[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]],
  [[-1.1, -1], [1.1, -1], [0, 0], [-1.1, 1], [1.1, 1]],
]

/** Pion berdiri di sisi luar petak supaya nama kota dan rumahnya tetap kelihatan. */
export function standing(tile: number, index: number, count: number): [number, number] {
  const p = PLACES[tile]
  const [dx, dz] = OFFSETS[count - 1][index]
  const out = p.corner ? 0.1 : 0.28
  return [p.x - p.inX * out + dx * 0.24, p.z - p.inZ * out + dz * 0.24]
}

/** Letak tumpukan kartu dan dadu di tengah papan. */
export const DECKS = { hoki: [-2.9, 2.1], apes: [2.9, 2.1] } as const
export const DICE_Z = 2.1
