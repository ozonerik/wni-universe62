import type { EndingId } from '../data/endings'

export type StatKey = 'uang' | 'kesehatan' | 'kewarasan' | 'reputasi' | 'koneksi'
export type Stats = Record<StatKey, number>

export type JobId =
  | 'nganggur'
  | 'mahasiswa'
  | 'ojol'
  | 'karyawan'
  | 'pns'
  | 'kreator'
  | 'pengusaha'
  | 'pejabat'
  | 'pensiun'

/** Semua storyFlag didaftarkan di sini supaya salah ketik langsung ketahuan TypeScript. */
export type StoryFlag =
  | 'sarjana'
  | 'korbanCalo'
  | 'pacaran'
  | 'menikah'
  | 'punyaAnak'
  | 'ktpDipinjam'
  | 'pinjol'
  | 'slot'
  | 'piutangTeman'
  | 'kpr'
  | 'downlineMlm'
  | 'viral'
  | 'nyaleg'
  | 'terimaAmplop'
  | 'bersih'
  | 'kolesterol'
  | 'kucingOren'
  | 'antreHaji'
  | 'bpjsAktif'

export interface Requirement {
  minAge?: number
  maxAge?: number
  /** Semua flag ini harus aktif. */
  flags?: StoryFlag[]
  /** Tidak satu pun flag ini boleh aktif. */
  notFlags?: StoryFlag[]
  jobs?: JobId[]
  notJobs?: JobId[]
  /** Nilai `uang` ditulis dalam harga awal game, lalu ikut inflasi. */
  minStats?: Partial<Stats>
}

export interface Outcome {
  text: string
  /** Nilai `uang` ditulis dalam harga awal game, lalu ikut inflasi. */
  effects: Partial<Stats>
  setFlags?: StoryFlag[]
  clearFlags?: StoryFlag[]
  job?: JobId
  /** Langsung mengakhiri permainan dengan ending ini. */
  ending?: EndingId
}

export interface Gamble {
  /** Peluang dasar 0-1. */
  chance: number
  /** Tambahan peluang saat Orang Dalam = 100. */
  koneksiBonus?: number
  win: Outcome
  lose: Outcome
}

export type Choice = { label: string; requires?: Requirement } & (
  | { outcome: Outcome; gamble?: never }
  | { gamble: Gamble; outcome?: never }
)

export type Category =
  | 'Karier'
  | 'Keluarga'
  | 'Asmara'
  | 'Duit'
  | 'Kesehatan'
  | 'Tetangga'
  | 'Birokrasi'
  | 'Internet'
  | 'Politik'

export interface GameEvent {
  id: string
  title: string
  category: Category
  text: string
  requires?: Requirement
  /** Event berantai: muncul minimal `years` tahun setelah `flag` aktif. */
  after?: { flag: StoryFlag; years: number }
  /** Didahulukan dari event biasa begitu syaratnya terpenuhi. */
  priority?: boolean
  weight?: number
  /** Boleh muncul lagi setelah sekian tahun. Tanpa ini, event hanya muncul sekali. */
  repeatEvery?: number
  choices: Choice[]
}

export interface Origin {
  id: string
  name: string
  blurb: string
  stats: Stats
}

export interface YearReport {
  /** 0.06 berarti 6%. */
  inflation: number
  lines: { label: string; amount: number }[]
}

export interface ResultView {
  choice: string
  text: string
  /** Perubahan nyata setelah dibatasi 0-100. */
  changes: Partial<Stats>
  gamble?: 'win' | 'lose'
}

export interface LogEntry {
  age: number
  title: string
  choice: string
}

export interface GameState {
  version: 1
  name: string
  originId: string
  age: number
  year: number
  stats: Stats
  job: JobId
  /** Flag aktif beserta usia saat flag itu didapat. */
  flags: Partial<Record<StoryFlag, number>>
  /** Usia terakhir tiap event muncul. */
  seen: Record<string, number>
  /** Pengali harga kumulatif, 1 di tahun pertama. */
  priceIndex: number
  /** Pengali gaji. Biasanya kalah cepat dari harga. */
  wageIndex: number
  phase: 'event' | 'result' | 'over'
  eventId: string
  result: ResultView | null
  report: YearReport | null
  log: LogEntry[]
  endingId: EndingId | null
}
