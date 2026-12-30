export type GroupId = 'sumatera' | 'kalimantan' | 'balinusra' | 'sulawesi' | 'timur' | 'jawa'
export type PawnId = 'ojol' | 'emak' | 'pakrt' | 'oren' | 'anakkos' | 'sultan'
export type DeckId = 'hoki' | 'apes'

export interface LandTile {
  kind: 'tanah'
  name: string
  /** Singkatan untuk papan ukuran HP. */
  code: string
  group: GroupId
  price: number
  blurb: string
}

export type SpecialKind =
  | 'start'
  | 'lapas'
  | 'warkop'
  | 'pengadilan'
  | 'hoki'
  | 'apes'
  | 'tol'
  | 'pajak'
  | 'pungli'
  | 'tilang'

export interface SpecialTile {
  kind: SpecialKind
  name: string
  code: string
  blurb: string
}

export type Tile = LandTile | SpecialTile

/** Akibat kartu. Uang ditulis dalam rupiah; negatif berarti membayar ke negara. */
export interface Effect {
  cash?: number
  /** Bayar sekian untuk setiap tanah / bangunan yang dimiliki. */
  perLand?: number
  perHouse?: number
  /** Terima dari (positif) atau bayar ke (negatif) setiap pemain lain. */
  eachPlayer?: number
  /** Kehilangan setengah uang tunai. */
  halfCash?: boolean
  jail?: boolean
  court?: boolean
  /** Jalan maju ke petak ini; lewat Start tetap gajian. */
  goTo?: number
  /** Maju atau mundur sekian petak. */
  steps?: number
  item?: 'payung' | 'ordal'
  /** Tanah termurah atau termahal disita negara. */
  seize?: 'termurah' | 'termahal'
  /** Satu bangunan roboh. */
  loseHouse?: boolean
  freeHouse?: boolean
  /** Tanah termurah berubah jadi gerbang tol, diganti seharga beli. */
  toll?: boolean
}

export interface Outcome {
  text: string
  effect: Effect
}

interface CardBase {
  id: string
  title: string
  text: string
  /** Celetukan pion saat kartu ini terbuka. Dibacakan dan ditulis di balon dialog. */
  voiceLine: string
  /** Baru dikocok masuk setelah semua pemain menyelesaikan dua putaran papan. */
  late?: boolean
}

export type FateCard = CardBase &
  ({ effect: Effect; even?: never; odd?: never } | { even: Outcome; odd: Outcome; effect?: never })

export interface DisasterCard extends CardBase {
  tipis: Outcome
  lumayan: Outcome
  total: Outcome
}

export interface Player {
  name: string
  pawn: PawnId
  bot: boolean
  cash: number
  pos: number
  /** 0 bebas; 1 sampai 3 adalah giliran ke berapa di Lapas. */
  jail: number
  laps: number
  payung: number
  ordal: number
  alive: boolean
  /** Urutan tersingkir, untuk peringkat akhir. */
  outAt: number | null
}

export type Owner = number | 'negara' | null

export interface Land {
  owner: Owner
  /** 0 kosong, 1-2 rumah subsidi, 3 rumah gedong. */
  level: number
  tol: boolean
}

/** Penerima pembayaran: negara, satu pemain, atau dibagi ke semua pemain lain. */
export type Payee = 'negara' | 'semua' | number

export type Phase =
  | { name: 'roll' }
  | { name: 'lapas' }
  | { name: 'moving'; left: number; dir: 1 | -1; first: boolean }
  | { name: 'build'; maxed: number[] }
  | { name: 'buy' }
  | { name: 'tol' }
  | { name: 'bill'; title: string; text: string; amount: number; to: Payee }
  | { name: 'card'; deck: DeckId; id: string; die: number | null }
  | { name: 'court'; die: number | null }
  | { name: 'debt'; title: string; amount: number; to: Payee }
  | { name: 'end' }
  | { name: 'over' }

export interface LogEntry {
  id: number
  player: number | null
  text: string
}

export interface Game {
  version: 1
  players: Player[]
  turn: number
  round: number
  /** null berarti main sampai tersisa satu pemain. */
  maxRounds: number | null
  lands: Record<number, Land>
  dice: [number, number]
  /** Dadu kembar yang belum ditukar dengan kartu Hoki. */
  doubles: boolean
  payday: boolean
  phase: Phase
  decks: Record<DeckId, string[]>
  lateCards: boolean
  /** Total uang yang masuk ke kas negara. */
  negara: number
  log: LogEntry[]
}

export type Action =
  | { type: 'roll' | 'step' | 'bail' | 'useOrdal' | 'usePayung' | 'doneBuild' | 'buy' | 'skip' }
  | { type: 'cardRoll' | 'cardOk' | 'courtRoll' | 'courtOk' | 'pay' | 'settle' | 'end' }
  | { type: 'build' | 'sell' | 'tol'; tile: number }

export interface Seat {
  name: string
  pawn: PawnId
  bot: boolean
}
