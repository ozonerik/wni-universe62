import type { GroupId, LandTile, PawnId, SpecialKind, Tile } from '../game/types'

const jt = 1_000_000

/** Angka-angka utama permainan. Ubah di sini, lalu jalankan `npm test`. */
export const RULES = {
  startCash: 15 * jt,
  salary: 2 * jt,
  bail: 1.5 * jt,
  courtFine: 1.5 * jt,
  courtWin: 1 * jt,
  taxPerLand: 0.5 * jt,
  pungli: 1 * jt,
  tilang: 0.5 * jt,
  toll: 0.5 * jt,
  /** Sewa dan biaya bangun sebagai pecahan harga tanah. */
  rent: [0.25, 0.6, 1.1, 2],
  buildCost: [0.5, 0.5, 0.8],
  /** Punya tanah sebanyak ini di satu pulau membuat sewanya dobel. */
  kingOfIsland: 3,
  /** Negara membeli kembali dengan harga separuh. */
  sellBack: 0.5,
}

export const GROUPS: Record<GroupId, { name: string; color: string }> = {
  sumatera: { name: 'Sumatera', color: '#e8604c' },
  kalimantan: { name: 'Kalimantan', color: '#3fa86b' },
  balinusra: { name: 'Bali & Nusa Tenggara', color: '#ec7fb0' },
  sulawesi: { name: 'Sulawesi', color: '#f0a13a' },
  timur: { name: 'Maluku & Papua', color: '#8a6fdf' },
  jawa: { name: 'Jawa', color: '#3f8fe0' },
}

export const PAWNS: Record<PawnId, { name: string; color: string }> = {
  ojol: { name: 'Abang Ojol', color: '#4fd17a' },
  emak: { name: 'Emak Sein Kiri', color: '#ff8fcb' },
  pakrt: { name: 'Pak RT', color: '#6f9bff' },
  oren: { name: 'Kucing Oren', color: '#ff9a3d' },
  anakkos: { name: 'Anak Kos', color: '#b79bff' },
  sultan: { name: 'Sultan', color: '#f5d565' },
}

const land = (
  name: string,
  code: string,
  group: GroupId,
  price: number,
  blurb: string,
): LandTile => ({ kind: 'tanah', name, code, group, price: price * jt, blurb })

const special = (kind: SpecialKind, name: string, code: string, blurb: string): Tile => ({
  kind,
  name,
  code,
  blurb,
})

const hoki = special('hoki', 'Hoki', 'HOKI', 'Ambil satu kartu Hoki. Bisa hoki beneran, bisa juga zonk.')
const apes = special('apes', 'Apes', 'APES', 'Ambil satu kartu Apes, lalu kocok satu dadu untuk tahu separah apa.')
const tol = (name: string) =>
  special('tol', name, 'TOL', 'Boleh bayar Rp500 rb untuk pindah ke gerbang tol lain. Pindah lewat tol tidak dihitung lewat Start.')

/** 40 petak searah jarum jam, mulai dari Start di pojok kanan bawah. */
export const BOARD: Tile[] = [
  special('start', 'Gajian', 'GAJIAN', 'Setiap lewat sini kamu gajian Rp2 jt. Hanya saat gajian kamu boleh membangun rumah.'),
  land('Banda Aceh', 'BNA', 'sumatera', 1, 'Kopinya kuat, warungnya buka sampai subuh.'),
  hoki,
  land('Padang', 'PDG', 'sumatera', 1.2, 'Semua lauk disajikan, dompet yang menentukan.'),
  land('Palembang', 'PLM', 'sumatera', 1.4, 'Sarapan pempek, makan siang pempek.'),
  tol('Tol Sumatera'),
  land('Medan', 'MDN', 'sumatera', 1.6, 'Durian jam dua pagi itu hal yang wajar.'),
  apes,
  land('Pontianak', 'PTK', 'kalimantan', 1.6, 'Siang bolong, bayanganmu izin pulang duluan.'),
  land('Banjarmasin', 'BJM', 'kalimantan', 1.8, 'Pasarnya terapung, cicilannya ikut mengambang.'),
  special('lapas', 'Lapas', 'LAPAS', 'Mendarat di sini cuma kunjungan. Kalau dikirim ke sini, keluar dengan dadu kembar, bayar Rp1,5 jt, atau tunggu tiga giliran. Selama di dalam, uang sewamu disita negara.'),
  land('Samarinda', 'SMR', 'kalimantan', 2, 'Sungainya lebar, truknya lebih lebar.'),
  special('tilang', 'Tilang', 'TILANG', 'Kamera melihat segalanya. Bayar Rp500 rb ke negara.'),
  land('Nusantara', 'IKN', 'kalimantan', 2.2, 'Investasi masa depan. Masa depannya kapan, nanti dikabari.'),
  land('Kupang', 'KOE', 'balinusra', 2.2, 'Se\'i-nya habis sebelum fotonya terunggah.'),
  apes,
  land('Lombok', 'LOP', 'balinusra', 2.4, 'Pantainya sepi, sampai masuk konten.'),
  hoki,
  land('Labuan Bajo', 'LBJ', 'balinusra', 2.6, 'Komodonya santai, harga hotelnya tidak.'),
  land('Bali', 'DPS', 'balinusra', 2.8, 'Healing dua hari, cicilan dua belas bulan.'),
  special('warkop', 'Warkop', 'WARKOP', 'Istirahat gratis. Pesan kopi satu, duduk enam jam.'),
  land('Kendari', 'KDI', 'sulawesi', 2.8, 'Teluknya tenang, grup keluarganya tidak.'),
  apes,
  land('Toraja', 'TRJ', 'sulawesi', 3, 'Kopinya mendunia, jalannya menanjak.'),
  land('Manado', 'MDC', 'sulawesi', 3.2, 'Level pedasnya tidak untuk dinegosiasikan.'),
  tol('Tol Sulawesi'),
  land('Makassar', 'UPG', 'sulawesi', 3.4, 'Makan coto dulu, baru bahas bisnis.'),
  special('pungli', 'Pungli', 'PUNGLI', 'Bayar Rp1 jt "seikhlasnya". Gratis kalau kamu punya tanah di Bekasi, karena kenal orang sana.'),
  land('Ambon', 'AMQ', 'timur', 3.4, 'Satu angkot, enam vokalis.'),
  land('Ternate', 'TTE', 'timur', 3.6, 'Pemandangannya dulu dicetak di uang kertas.'),
  special('pengadilan', 'Sidang', 'SIDANG', 'Kocok satu dadu. 5-6 bebas dan dapat ganti rugi, 3-4 kena denda dan masuk Lapas, 1-2 masuk Lapas dan setengah uangmu disita.'),
  land('Raja Ampat', 'RJA', 'timur', 3.8, 'Dosen pembimbingmu sedang memancing di sini.'),
  land('Jayapura', 'DJJ', 'timur', 4, 'Matahari terbit duluan, sinyal menyusul.'),
  hoki,
  land('Bekasi', 'BKS', 'jawa', 4, 'Konon butuh paspor. Mataharinya memang ada dua.'),
  tol('Tol Jawa'),
  land('Surabaya', 'SBY', 'jawa', 4.4, 'Panasnya jujur, orangnya juga.'),
  land('Bandung', 'BDG', 'jawa', 4.6, 'Dekat dari Jakarta, kata yang belum lewat hari Jumat.'),
  special('pajak', 'Pajak', 'PAJAK', 'Pajak tahunan: Rp500 rb untuk setiap tanah yang kamu miliki.'),
  land('Jakarta', 'JKT', 'jawa', 5, 'Macetnya gratis. Sisanya bayar.'),
]

export const LAPAS = BOARD.findIndex((t) => t.kind === 'lapas')
export const BEKASI = BOARD.findIndex((t) => t.name === 'Bekasi')
