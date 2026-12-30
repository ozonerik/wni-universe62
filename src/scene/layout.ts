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

/** Arah jalan di tiap sisi papan, dan arah ke luar papan yang tegak lurus dengannya. */
const AHEAD = [[-1, 0], [0, -1], [1, 0], [0, 1]]
const OUT = [[0, 1], [-1, 0], [0, -1], [1, 0]]

/** Putaran tokoh supaya menghadap petak berikutnya. */
export const heading = (tile: number) => {
  const [x, z] = AHEAD[Math.floor(tile / 10)]
  return Math.atan2(x, z)
}

/**
 * Tempat parkir pion. Sampai tiga pion berjajar di jalurnya sendiri; lebih dari itu
 * dua baris dengan ukuran lebih kecil. Sisi dalam petak dikosongkan untuk rumah.
 */
export function standing(tile: number, index: number, count: number): { x: number; z: number; scale: number } {
  const p = PLACES[tile]
  const side = Math.floor(tile / 10)
  const [ax, az] = AHEAD[side]
  const [ox, oz] = OUT[side]
  const columns = count > 3 ? 2 : 1
  const lanes = Math.ceil(count / columns)
  // Petak sudut lebih luas, jadi jaraknya bisa lebih longgar.
  const corner = tile % 10 === 0
  const gap = lanes === 2 ? 0.52 : corner ? 0.46 : 0.4
  const out = (corner ? 0.2 : 0.17) + (Math.floor(index / columns) - (lanes - 1) / 2) * gap
  const along = columns === 1 ? 0 : (index % 2 ? -1 : 1) * (corner ? 0.33 : 0.25)
  return {
    x: p.x + ox * out + ax * along,
    z: p.z + oz * out + az * along,
    scale: columns === 2 ? (corner ? 0.7 : 0.6) : count === 1 ? 1.08 : count === 2 ? 0.9 : 0.76,
  }
}

/** Letak tumpukan kartu dan dadu di tengah papan. */
export const DECKS = { hoki: [-2.9, 2.1], apes: [2.9, 2.1] } as const
export const DICE_Z = 2.1
