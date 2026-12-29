import type { JobId, Origin, StoryFlag } from '../game/types'

const jt = 1_000_000

/** Semua angka di file ini memakai harga tahun pertama; engine yang mengalikan inflasi. */
export const JOBS: Record<JobId, { name: string; income: number; swing: number }> = {
  nganggur: { name: 'Pencari Kerja Profesional', income: 14 * jt, swing: 0.2 },
  mahasiswa: { name: 'Mahasiswa Abadi (Semoga Tidak)', income: 22 * jt, swing: 0 },
  ojol: { name: 'Mitra Ojol Bintang 4,9', income: 44 * jt, swing: 0.15 },
  karyawan: { name: 'Budak Korporat', income: 68 * jt, swing: 0 },
  pns: { name: 'Abdi Negara', income: 72 * jt, swing: 0 },
  kreator: { name: 'Konten Kreator', income: 70 * jt, swing: 0.6 },
  pengusaha: { name: 'Pengusaha (Kadang Untung)', income: 90 * jt, swing: 0.7 },
  pejabat: { name: 'Wakil Rakyat Terhormat', income: 260 * jt, swing: 0 },
  pensiun: { name: 'Pensiunan Penuh Waktu', income: 34 * jt, swing: 0 },
}

export const LIVING_COST = { muda: 20 * jt, dewasa: 36 * jt, lansia: 26 * jt }

/** Beban tetap tahunan selama flag aktif, atau sampai `years` tahun kalau diisi. */
export const FLAG_COSTS: Partial<Record<StoryFlag, { label: string; amount: number; years?: number }>> = {
  menikah: { label: 'Rumah tangga', amount: 8 * jt },
  punyaAnak: { label: 'Susu, SPP, jajan', amount: 12 * jt, years: 22 },
  kpr: { label: 'Cicilan KPR', amount: 18 * jt },
  pinjol: { label: 'Cicilan pinjol', amount: 15 * jt },
  slot: { label: 'Setoran ke bandar slot', amount: 24 * jt },
  kucingOren: { label: 'Upeti kucing oren', amount: 2 * jt },
}

export const DEBT_INTEREST = 0.1
/** Utang sebesar ini (harga awal) mengakhiri permainan. */
export const BANKRUPT_AT = -300 * jt

export const ORIGINS: Origin[] = [
  {
    id: 'kos',
    name: 'Anak Kos',
    blurb: 'Merantau modal rice cooker dan doa ibu.',
    stats: { uang: 5 * jt, kesehatan: 75, kewarasan: 75, reputasi: 50, koneksi: 10 },
  },
  {
    id: 'sandwich',
    name: 'Generasi Sandwich',
    blurb: 'Tulang punggung keluarga sejak kartu keluarga dicetak.',
    stats: { uang: 2 * jt, kesehatan: 85, kewarasan: 60, reputasi: 65, koneksi: 20 },
  },
  {
    id: 'pakrt',
    name: 'Anak Pak RT',
    blurb: 'Stempel ada di laci, gosip ada di ruang tamu.',
    stats: { uang: 10 * jt, kesehatan: 75, kewarasan: 70, reputasi: 65, koneksi: 45 },
  },
  {
    id: 'sultan',
    name: 'Anak Sultan',
    blurb: 'Mulai dari nol, kata yang nolnya ada sembilan.',
    stats: { uang: 250 * jt, kesehatan: 70, kewarasan: 60, reputasi: 30, koneksi: 60 },
  },
]
