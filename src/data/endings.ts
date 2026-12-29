import type { GameState } from '../game/types'

export interface Ending {
  id: string
  title: string
  text: string
}

export const ENDINGS = {
  sakit: {
    id: 'sakit',
    title: 'Pulang ke Rahmatullah',
    text: 'Badanmu menyerah duluan. Tahlilan ramai sampai hari ketujuh, sebagian datang karena doa, sebagian karena berkatnya isi rendang.',
  },
  waras: {
    id: 'waras',
    title: 'Resmi Pindah ke Gunung',
    text: 'Kamu membuang SIM card, keluar dari semua grup WhatsApp, lalu hidup di lereng gunung bersama tiga ekor kambing. Mereka tidak pernah bertanya kapan.',
  },
  cancel: {
    id: 'cancel',
    title: 'Di-cancel Se-Indonesia Raya',
    text: 'Video klarifikasimu pakai hoodie hitam ditonton 40 juta orang. Tidak ada yang percaya. Kamu ganti nama dan pindah kabupaten.',
  },
  bangkrut: {
    id: 'bangkrut',
    title: 'Daftar Hitam Semua Bank',
    text: 'Utangmu sudah lebih panjang dari sinetron stripping. Debt collector sekarang hafal ulang tahunmu dan ikut meniup lilin.',
  },
  rompi: {
    id: 'rompi',
    title: 'Rompi Oranye, Senyum Lebar',
    text: 'Kamu keluar gedung memakai rompi oranye sambil melambaikan tangan ke kamera. Katanya ini ujian. Kunci jawabannya ternyata ada di rekening.',
  },
  sultan: {
    id: 'sultan',
    title: 'Sultan Komplek',
    text: 'Di usia 80, hartamu diperebutkan sebelas ahli waris, empat di antaranya baru kamu kenal minggu lalu.',
  },
  sesepuh: {
    id: 'sesepuh',
    title: 'Sesepuh yang Dihormati',
    text: 'Di usia 80, tidak ada hajatan yang berani mulai sebelum kamu datang. Kursi depan selalu kosong untukmu, begitu juga kotak sambutan.',
  },
  ordal: {
    id: 'ordal',
    title: 'Sang Orang Dalam',
    text: 'Di usia 80, kamu tidak lagi butuh orang dalam. Kamulah orang dalamnya. Satu telepon darimu dan antrean pun minggir.',
  },
  biasa: {
    id: 'biasa',
    title: 'WNI Tulen, Tamat Terhormat',
    text: 'Di usia 80, kamu duduk di teras dengan kopi sachet dan radio tua. Tidak kaya, tidak terkenal, tapi lunas. Di negeri ini, itu prestasi.',
  },
} satisfies Record<string, Ending>

export type EndingId = keyof typeof ENDINGS

/** Ending untuk yang berhasil sampai usia 80. */
export function pickOldAgeEnding({ stats, priceIndex }: GameState): EndingId {
  if (stats.uang / priceIndex >= 500_000_000) return 'sultan'
  if (Math.max(stats.koneksi, stats.reputasi) < 75) return 'biasa'
  return stats.koneksi > stats.reputasi ? 'ordal' : 'sesepuh'
}
