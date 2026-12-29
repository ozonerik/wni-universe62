import type { DisasterCard, FateCard } from '../game/types'
import { BOARD } from './board'

const jt = 1_000_000
const at = (name: string) => BOARD.findIndex((tile) => tile.name === name)

/** Kartu Takdir: rezeki, sial, barang simpanan, atau untung-untungan genap/ganjil. */
export const TAKDIR: FateCard[] = [
  // Barang simpanan
  { id: 'doa-1', title: 'Doa Ibu', text: 'Dibacakan sehabis subuh, berlaku seumur hidup. Simpan untuk menolak satu kartu Musibah.', effect: { item: 'doa' } },
  { id: 'doa-2', title: 'Doa Ibu', text: 'Ibu menelepon, tidak minta apa-apa, cuma mendoakan. Simpan untuk menolak satu kartu Musibah.', effect: { item: 'doa' } },
  { id: 'doa-3', title: 'Doa Ibu', text: 'Sepaket dengan rendang satu toples. Simpan untuk menolak satu kartu Musibah.', effect: { item: 'doa' } },
  { id: 'ordal-1', title: 'Nomor Orang Dalam', text: '"Bilang saja dari saya." Simpan untuk lolos sidang atau keluar dari Lapas.', effect: { item: 'ordal' } },
  { id: 'ordal-2', title: 'Om Kenal Kepala Dinas', text: 'Kenalnya cuma dari grup badminton, tapi cukup. Simpan untuk lolos sidang atau keluar dari Lapas.', effect: { item: 'ordal' } },

  // Rezeki
  { id: 'thr', title: 'THR Cair Penuh', text: 'Tidak dicicil, tidak diganti parsel sirup. Terima Rp2 jt.', effect: { cash: 2 * jt } },
  { id: 'bansos', title: 'Bansos Salah Alamat', text: 'Namamu ada di daftar, lengkap dengan nama almarhum kakekmu. Terima Rp1 jt.', effect: { cash: 1 * jt } },
  { id: 'utang-balik', title: 'Teman Melunasi Utang', text: 'Peristiwa ini lebih langka dari gerhana. Terima Rp1,5 jt.', effect: { cash: 1.5 * jt } },
  { id: 'celana', title: 'Uang di Saku Celana Lama', text: 'Sudah ikut dicuci tiga kali, untung nomor serinya masih kelihatan. Terima Rp500 rb.', effect: { cash: 0.5 * jt } },
  { id: 'kondangan', title: 'Kamu Menggelar Hajatan', text: 'Prasmanan sederhana, kotak amplop tiga buah. Terima Rp500 rb dari setiap pemain.', effect: { eachPlayer: 0.5 * jt } },
  { id: 'arisan', title: 'Menang Arisan', text: 'Kocokannya dipegang iparmu sendiri. Terima Rp300 rb dari setiap pemain.', effect: { eachPlayer: 0.3 * jt } },
  { id: 'bedah', title: 'Program Bedah Rumah', text: 'Kamu menangis di depan kamera, sesuai arahan. Dapat satu rumah gratis di tanahmu.', effect: { freeHouse: true } },
  { id: 'pulkam', title: 'Dijemput Travel Gelap', text: 'Isi tujuh orang di mobil lima kursi, tapi sampai. Langsung maju ke Gajian.', effect: { goTo: 0 } },

  // Sial
  { id: 'traktir', title: 'Baru Gajian, Ya?', text: 'Kalimat pembuka dari seluruh kantor. Bayar Rp300 rb ke setiap pemain.', effect: { eachPlayer: -0.3 * jt } },
  { id: 'fotokopi', title: 'Fotokopi KTP Rangkap Lima', text: 'Padahal KTP-nya elektronik. Plus materai dan map warna khusus: bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
  { id: 'iuran', title: 'Iuran Sukarela', text: 'Sukarela, tapi daftar yang belum bayar ditempel di pos ronda. Bayar Rp200 rb per tanah.', effect: { perLand: 0.2 * jt } },
  { id: 'balik', title: 'Berkas Kurang Satu', text: '"Loketnya yang di sebelah sana, Kak." Mundur tiga petak.', effect: { steps: -3 } },
  { id: 'bali', title: 'Wacana Liburan Terwujud', text: 'Grup "Bali Gaskeun" berumur empat tahun akhirnya berangkat. Maju ke Bali.', effect: { goTo: at('Bali') } },
  { id: 'bekasi', title: 'Dinas Luar Planet', text: 'Kantor mengirimmu ke Bekasi. Uang makan ditanggung sendiri.', effect: { goTo: at('Bekasi') } },
  { id: 'saksi', title: 'Dipanggil Sebagai Saksi', text: 'Kamu cuma numpang Wi-Fi di sana. Langsung disidang.', effect: { court: true } },

  // Genap / ganjil
  {
    id: 'viral', title: 'Videomu Viral', text: 'Kamu terpeleset di minimarket dan ditonton 12 juta orang.',
    even: { text: 'Merek sandal menawarkan kontrak. Terima Rp2,5 jt.', effect: { cash: 2.5 * jt } },
    odd: { text: 'Kamu harus klarifikasi pakai hoodie hitam. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
  },
  {
    id: 'kripto', title: 'Koin Rekomendasi Sepupu', text: 'Logonya gambar ikan lele. "Ini baru awal," katanya.',
    even: { text: 'Lelenya terbang ke bulan. Terima Rp3 jt.', effect: { cash: 3 * jt } },
    odd: { text: 'Pendirinya sekarang buka vila di luar negeri. Bayar Rp1,5 jt.', effect: { cash: -1.5 * jt } },
  },
  {
    id: 'cod', title: 'Paket COD Misterius', text: 'Kurir sudah di depan pagar, dan tidak ada yang mengaku memesan.',
    even: { text: 'Isinya HP, salah kirim, penjualnya mengikhlaskan. Terima Rp1 jt.', effect: { cash: 1 * jt } },
    odd: { text: 'Isinya sabun batang dibungkus koran. Bayar Rp500 rb.', effect: { cash: -0.5 * jt } },
  },
  {
    id: 'cpns', title: 'Tes CPNS', text: 'Soalnya 110, pesaingnya 4 juta.',
    even: { text: 'Lulus! Syukurannya sekampung. Terima Rp2 jt.', effect: { cash: 2 * jt } },
    odd: { text: 'Kalah 0,3 poin dari yang tidur di ruang ujian. Bayar bimbel Rp500 rb.', effect: { cash: -0.5 * jt } },
  },
  {
    id: 'caleg', title: 'Tawaran Nyaleg', text: 'Nomor urut 9, balihonya sudah telanjur dicetak.', late: true,
    even: { text: 'Terpilih! Rapat pertama, kamu sudah pandai tidur. Terima Rp4 jt.', effect: { cash: 4 * jt } },
    odd: { text: 'Suaramu tiga. Keluargamu tujuh orang. Bayar Rp3 jt.', effect: { cash: -3 * jt } },
  },
  { id: 'tol', title: 'Pembebasan Lahan', text: 'Patok kuning muncul di ruang tamumu. Tanah termurahmu jadi gerbang tol, diganti seharga beli.', late: true, effect: { toll: true } },
  { id: 'warisan', title: 'Warisan Sepetak Tanah', text: 'Pembaginya sebelas orang, tapi kamu yang memegang map-nya. Terima Rp3 jt.', late: true, effect: { cash: 3 * jt } },
]

/** Kartu Musibah: dadu 5-6 ringan, 3-4 sedang, 1-2 brutal. */
export const MUSIBAH: DisasterCard[] = [
  {
    id: 'parkir', title: 'Tukang Parkir Gaib', text: 'Waktu datang tidak ada. Waktu pulang, peluitnya sudah di telinga.',
    ringan: { text: 'Kembaliannya "nggak ada, Bos". Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    sedang: { text: 'Ternyata ada tiga tukang parkir, beda sif. Bayar Rp600 rb.', effect: { cash: -0.6 * jt } },
    brutal: { text: 'Motormu ikut "diparkirkan" ke kabupaten sebelah. Bayar Rp1,5 jt.', effect: { cash: -1.5 * jt } },
  },
  {
    id: 'pinjol', title: 'Pinjol Menelepon', text: 'Temanmu memakai nomormu sebagai kontak darurat.',
    ringan: { text: 'Kamu cuma ditelepon 40 kali sehari. Bayar kartu SIM baru Rp200 rb.', effect: { cash: -0.2 * jt } },
    sedang: { text: 'Fotomu diedit jadi poster buronan. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
    brutal: { text: 'Ternyata KTP-mu juga dipakai. Bayar Rp2,5 jt.', effect: { cash: -2.5 * jt } },
  },
  {
    id: 'banjir', title: 'Banjir Kiriman', text: 'Pengirimnya tidak pernah mencantumkan alamat.',
    ringan: { text: 'Cuma semata kaki, sandal hanyut sebelah. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    sedang: { text: 'Kasur dijemur sampai Lebaran. Bayar Rp300 rb per tanah.', effect: { perLand: 0.3 * jt } },
    brutal: { text: 'Kulkas terakhir terlihat menuju muara. Satu bangunanmu roboh dan bayar Rp1 jt.', effect: { loseHouse: true, cash: -1 * jt } },
  },
  {
    id: 'horeg', title: 'Sound Horeg Lewat', text: 'Genteng bergetar sebelum rombongannya kelihatan.',
    ringan: { text: 'Ayam tetangga mogok bertelur dan kamu diminta patungan. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    sedang: { text: 'Kaca pecah di semua rumahmu. Bayar Rp400 rb per bangunan.', effect: { perHouse: 0.4 * jt } },
    brutal: { text: 'Pagar dibongkar supaya truknya muat, rumah ikut terbawa. Satu bangunanmu roboh.', effect: { loseHouse: true } },
  },
  {
    id: 'etilang', title: 'Surat Tilang Elektronik', text: 'Fotonya jelas sekali. Kamu sedang mengupil.',
    ringan: { text: 'Motornya memang mirip, untung cuma biaya klarifikasi. Bayar Rp250 rb.', effect: { cash: -0.25 * jt } },
    sedang: { text: 'Motor yang sudah dijual tahun lalu masih atas namamu. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
    brutal: { text: 'Pembelinya melanggar 14 kali. Kamu yang disidang.', effect: { court: true } },
  },
  {
    id: 'investasi', title: 'Investasi Bodong', text: 'Seminarnya di hotel, makan siangnya enak. Seharusnya kamu curiga.',
    ringan: { text: 'Kamu pulang setelah makan siang. Bayar parkir hotel Rp200 rb.', effect: { cash: -0.2 * jt } },
    sedang: { text: 'Profit dibagikan dalam bentuk motivasi. Bayar Rp1,5 jt.', effect: { cash: -1.5 * jt } },
    brutal: { text: 'Kamu sempat mengajak semua orang. Bayar Rp700 rb ke setiap pemain.', effect: { eachPlayer: -0.7 * jt } },
  },
  {
    id: 'macet', title: 'Macet Total', text: 'Aplikasi peta bilang 12 menit, sejak tiga jam lalu.',
    ringan: { text: 'Kamu cuma telat dan beli tahu enam kali. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    sedang: { text: 'Putar balik lewat gang. Mundur dua petak.', effect: { steps: -2 } },
    brutal: { text: 'Lewat bahu jalan, tepat di depan pos polisi. Mundur empat petak.', effect: { steps: -4 } },
  },
  {
    id: 'kondangan', title: 'Musim Kondangan', text: 'Satu Sabtu, lima undangan, semua "wajib hadir ya".',
    ringan: { text: 'Kamu datang sendiri dan makan untuk tiga orang. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    sedang: { text: 'Amplopmu dicatat dan dibacakan. Bayar Rp300 rb ke setiap pemain.', effect: { eachPlayer: -0.3 * jt } },
    brutal: { text: 'Kamu didaulat jadi panitia sekaligus donatur. Bayar Rp600 rb ke setiap pemain.', effect: { eachPlayer: -0.6 * jt } },
  },
  {
    id: 'listrik', title: 'Token Listrik Berbunyi', text: 'Bunyinya terdengar sampai tiga rumah.',
    ringan: { text: 'Beli token, dapat kode 20 digit, salah ketik dua kali. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    sedang: { text: 'Ternyata tetangga menyambung dari meteranmu. Bayar Rp800 rb.', effect: { cash: -0.8 * jt } },
    brutal: { text: 'Ditemukan sambungan ilegal di semua rumahmu. Bayar Rp600 rb per bangunan.', effect: { perHouse: 0.6 * jt } },
  },
  {
    id: 'opname', title: 'Antrean Rumah Sakit', text: 'Nomormu 478. Yang dipanggil baru 12.',
    ringan: { text: 'Sembuh sendiri saat menunggu. Bayar parkir Rp150 rb.', effect: { cash: -0.15 * jt } },
    sedang: { text: 'Kartumu nonaktif sejak pandemi. Bayar Rp1,2 jt.', effect: { cash: -1.2 * jt } },
    brutal: { text: 'Kamar yang tersisa tinggal kelas sultan. Bayar Rp2,5 jt.', effect: { cash: -2.5 * jt } },
  },
  {
    id: 'jempol', title: 'Jempol Lebih Cepat dari Otak', text: 'Komentarmu jam dua pagi di-screenshot seseorang.',
    ringan: { text: 'Hapus komentar, ganti foto profil. Bayar kuota Rp150 rb.', effect: { cash: -0.15 * jt } },
    sedang: { text: 'Kamu dilaporkan, lalu harus datang ke sidang.', effect: { court: true } },
    brutal: { text: 'Laporannya diproses secepat kilat, untuk pertama kalinya. Langsung masuk Lapas.', effect: { jail: true } },
  },
  {
    id: 'sertifikat', title: 'Sertifikat Ganda', text: 'Seseorang mengetuk pintu membawa map yang sama persis.', late: true,
    ringan: { text: 'Punyanya ternyata hasil fotokopi. Bayar notaris Rp500 rb.', effect: { cash: -0.5 * jt } },
    sedang: { text: 'Tanah termurahmu disita negara sampai "proses selesai".', effect: { seize: 'termurah' } },
    brutal: { text: 'Mapnya lebih tebal dari punyamu. Tanah termahalmu disita negara.', effect: { seize: 'termahal' } },
  },
  {
    id: 'ott', title: 'Ketukan Jam Empat Pagi', text: 'Tamunya memakai rompi dan membawa koper kosong.', late: true,
    ringan: { text: 'Salah rumah. Tetap saja pintunya rusak. Bayar Rp500 rb.', effect: { cash: -0.5 * jt } },
    sedang: { text: 'Kamu ikut dibawa sebagai "pihak terkait". Langsung disidang.', effect: { court: true } },
    brutal: { text: 'Isi brankasmu difoto berjejer di meja. Setengah uangmu disita dan kamu masuk Lapas.', effect: { halfCash: true, jail: true } },
  },
  {
    id: 'pajakbaru', title: 'Pajak Jenis Baru', text: 'Diumumkan Jumat malam, berlaku sejak Senin lalu.', late: true,
    ringan: { text: 'Kamu lapor pakai formulir yang salah. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    sedang: { text: 'Pajak bayangan pohon. Bayar Rp400 rb per tanah.', effect: { perLand: 0.4 * jt } },
    brutal: { text: 'Pajak atas pajak. Bayar Rp700 rb per tanah.', effect: { perLand: 0.7 * jt } },
  },
]

export const LEVELS = {
  ringan: 'Musibah ringan',
  sedang: 'Musibah sedang',
  brutal: 'Musibah brutal',
} as const
