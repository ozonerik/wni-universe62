import type { DisasterCard, FateCard } from '../game/types'
import { BOARD } from './board'

const jt = 1_000_000
const at = (name: string) => BOARD.findIndex((tile) => tile.name === name)

/** Kartu Hoki: rezeki, sial, barang simpanan, atau untung-untungan genap/ganjil. */
export const HOKI: FateCard[] = [
  // Barang simpanan
  { id: 'payung-1', title: 'Payung Ibu', text: '"Bawa saja, nanti hujan." Ibu tidak pernah salah soal ini. Simpan untuk menolak satu kartu Apes.', effect: { item: 'payung' } },
  { id: 'payung-2', title: 'Payung Ibu', text: 'Diselipkan diam-diam di tasmu sebelum berangkat. Simpan untuk menolak satu kartu Apes.', effect: { item: 'payung' } },
  { id: 'payung-3', title: 'Payung Ibu', text: 'Gagangnya sudah diikat karet gelang, tapi tetap kokoh. Simpan untuk menolak satu kartu Apes.', effect: { item: 'payung' } },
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
  { id: 'tol', title: 'Patok Kuning', text: 'Tiba-tiba ada patok di ruang tamumu, lengkap dengan petugas yang minta kopi. Tanah termurahmu jadi gerbang tol, diganti seharga beli.', late: true, effect: { toll: true } },
  { id: 'warisan', title: 'Warisan Sepetak Tanah', text: 'Pembaginya sebelas orang, tapi kamu yang memegang map-nya. Terima Rp3 jt.', late: true, effect: { cash: 3 * jt } },

  // Rezeki tambahan
  { id: 'lele', title: 'Panen Lele di Got Depan', text: 'Awalnya cuma iseng, sekarang jadi pemasok tiga warung. Terima Rp800 rb.', effect: { cash: 0.8 * jt } },
  { id: 'jalan-sehat', title: 'Doorprize Jalan Sehat', text: 'Jalannya 300 meter, antre kuponnya dua jam. Kulkasnya kamu uangkan: terima Rp1,5 jt.', effect: { cash: 1.5 * jt } },
  { id: 'kembalian', title: 'Kembalian Permen Setahun', text: 'Kamu kumpulkan, lalu kamu pakai bayar di minimarket yang sama. Terima Rp200 rb.', effect: { cash: 0.2 * jt } },
  { id: 'jastip', title: 'Jastip Oleh-Oleh', text: 'Kopermu isi titipan semua, bajumu cuma satu. Terima Rp400 rb dari setiap pemain.', effect: { eachPlayer: 0.4 * jt } },
  { id: 'fotografer', title: 'Fotografer Dadakan', text: 'HP-mu paling bagus se-RT, jadi kamu yang memotret semua acara. Terima Rp200 rb dari setiap pemain.', effect: { eachPlayer: 0.2 * jt } },
  { id: 'lembur', title: 'Uang Lembur Benar-Benar Dibayar', text: 'HRD menelepon untuk memastikan ini bukan kesalahan sistem. Bukan. Terima Rp1,2 jt.', effect: { cash: 1.2 * jt } },
  { id: 'cincin', title: 'Batu Cincin Laku', text: 'Sisa demam batu akik tahun itu akhirnya menemukan jodohnya. Terima Rp900 rb.', effect: { cash: 0.9 * jt } },
  { id: 'gotong-royong', title: 'Gotong Royong', text: 'Sekampung datang membantu, konsumsinya kamu yang tanggung. Dapat satu rumah gratis di tanahmu.', effect: { freeHouse: true } },
  { id: 'nebeng', title: 'Nebeng Truk Sayur', text: 'Duduk di antara kol dan wortel, tapi cepat sampai. Maju lima petak.', effect: { steps: 5 } },
  { id: 'payung-4', title: 'Payung Ibu', text: 'Dikirim lewat paket, dibungkus koran, daster, dan sambal. Simpan untuk menolak satu kartu Apes.', effect: { item: 'payung' } },

  // Zonk tambahan
  { id: 'grup-alumni', title: 'Patungan Grup Alumni', text: 'Kadonya untuk guru yang dulu menghukummu. Bayar Rp200 rb ke setiap pemain.', effect: { eachPlayer: -0.2 * jt } },
  { id: 'diskon', title: 'Diskon Tanggal Kembar', text: 'Hemat 70 persen untuk barang yang tidak kamu butuhkan. Bayar Rp700 rb.', effect: { cash: -0.7 * jt } },
  { id: 'cat-gapura', title: 'Lomba Gapura Agustusan', text: 'RT sebelah pakai lampu, jadi RT-mu harus pakai air mancur. Bayar Rp250 rb per bangunan.', effect: { perHouse: 0.25 * jt } },
  { id: 'bandung', title: 'Weekend Katanya Dekat', text: 'Berangkat Jumat sore, tiba Sabtu siang. Maju ke Bandung.', effect: { goTo: at('Bandung') } },
  { id: 'manado', title: 'Tantangan Sambal', text: 'Temanmu bilang levelnya "biasa saja". Maju ke Manado.', effect: { goTo: at('Manado') } },

  // Genap / ganjil tambahan
  {
    id: 'kue', title: 'Jualan Kue Lebaran', text: 'Sudah pre-order 80 toples, oven-nya cuma satu.',
    even: { text: 'Nastarmu disebut "sebelas dua belas sama buatan almarhumah". Terima Rp1,8 jt.', effect: { cash: 1.8 * jt } },
    odd: { text: 'Kastengelnya bisa dipakai mengganjal pintu. Bayar Rp800 rb.', effect: { cash: -0.8 * jt } },
  },
  {
    id: 'burung', title: 'Lomba Burung Berkicau', text: 'Burungmu sudah latihan pakai rekaman sejak subuh.',
    even: { text: 'Juara satu, ditawar orang di tempat. Terima Rp2 jt.', effect: { cash: 2 * jt } },
    odd: { text: 'Burungnya diam, kamu yang bersiul. Bayar Rp600 rb.', effect: { cash: -0.6 * jt } },
  },
  {
    id: 'kos', title: 'Kamar Kos Terisi', text: 'Penghuninya mengaku pendiam dan jarang di rumah.',
    even: { text: 'Bayar setahun di muka, tidak pernah komplain. Terima Rp1,6 jt.', effect: { cash: 1.6 * jt } },
    odd: { text: 'Ternyata drummer. Ganti rugi tetangga Rp900 rb.', effect: { cash: -0.9 * jt } },
  },
  {
    id: 'undian', title: 'SMS "Selamat, Anda Menang"', text: 'Pengirimnya nomor pribadi, foto profilnya logo bank.',
    even: { text: 'Penipunya salah transfer ke rekeningmu. Terima Rp700 rb.', effect: { cash: 0.7 * jt } },
    odd: { text: 'Kamu membacakan kode enam angka itu. Bayar Rp1,2 jt.', effect: { cash: -1.2 * jt } },
  },
  {
    id: 'tanaman', title: 'Demam Tanaman Hias', text: 'Satu daun dihargai setara motor bekas.',
    even: { text: 'Kamu jual semua sebelum trennya habis. Terima Rp2,2 jt.', effect: { cash: 2.2 * jt } },
    odd: { text: 'Trennya habis hari ini, dan ayam tetangga makan sisanya. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
  },
  { id: 'pilkades', title: 'Tim Sukses Kepala Desa', text: 'Taruhannya nama baik, honornya nasi kotak.', late: true,
    even: { text: 'Jagoanmu menang dan ingat jasamu. Terima Rp3 jt.', effect: { cash: 3 * jt } },
    odd: { text: 'Kalah dua suara. Kaosnya masih 400 lembar di ruang tamu. Bayar Rp2 jt.', effect: { cash: -2 * jt } },
  },
  { id: 'investor', title: 'Warungmu Dilirik Investor', text: 'Katanya mau dibuat waralaba 500 cabang. Kamu ambil uang mukanya lalu kabur. Terima Rp2,5 jt.', late: true, effect: { cash: 2.5 * jt } },
  { id: 'ordal-3', title: 'Teman SD Jadi Pejabat', text: 'Dulu kamu yang kasih contekan. Simpan untuk lolos sidang atau keluar dari Lapas.', late: true, effect: { item: 'ordal' } },
]

/** Kartu Apes: dadu 5-6 tipis, 3-4 lumayan, 1-2 total. */
export const APES: DisasterCard[] = [
  {
    id: 'parkir', title: 'Tukang Parkir Gaib', text: 'Waktu datang tidak ada. Waktu pulang, peluitnya sudah di telinga.',
    tipis: { text: 'Kembaliannya "nggak ada, Bos". Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Ternyata ada tiga tukang parkir, beda sif. Bayar Rp600 rb.', effect: { cash: -0.6 * jt } },
    total: { text: 'Motormu ikut "diparkirkan" ke kabupaten sebelah. Bayar Rp1,5 jt.', effect: { cash: -1.5 * jt } },
  },
  {
    id: 'pinjol', title: 'Pinjol Menelepon', text: 'Temanmu memakai nomormu sebagai kontak darurat.',
    tipis: { text: 'Kamu cuma ditelepon 40 kali sehari. Bayar kartu SIM baru Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Fotomu diedit jadi poster buronan. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
    total: { text: 'Ternyata KTP-mu juga dipakai. Bayar Rp2,5 jt.', effect: { cash: -2.5 * jt } },
  },
  {
    id: 'banjir', title: 'Banjir Kiriman', text: 'Pengirimnya tidak pernah mencantumkan alamat.',
    tipis: { text: 'Cuma semata kaki, sandal hanyut sebelah. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    lumayan: { text: 'Kasur dijemur sampai Lebaran. Bayar Rp300 rb per tanah.', effect: { perLand: 0.3 * jt } },
    total: { text: 'Kulkas terakhir terlihat menuju muara. Satu bangunanmu roboh dan bayar Rp1 jt.', effect: { loseHouse: true, cash: -1 * jt } },
  },
  {
    id: 'horeg', title: 'Sound Horeg Lewat', text: 'Genteng bergetar sebelum rombongannya kelihatan.',
    tipis: { text: 'Ayam tetangga mogok bertelur dan kamu diminta patungan. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Kaca pecah di semua rumahmu. Bayar Rp400 rb per bangunan.', effect: { perHouse: 0.4 * jt } },
    total: { text: 'Pagar dibongkar supaya truknya muat, rumah ikut terbawa. Satu bangunanmu roboh.', effect: { loseHouse: true } },
  },
  {
    id: 'motor-lama', title: 'Motor Lama Masih Atas Namamu', text: 'Dijual tiga tahun lalu ke orang yang katanya "langsung balik nama".',
    tipis: { text: 'Cuma ditagih iuran klub motornya. Bayar Rp250 rb.', effect: { cash: -0.25 * jt } },
    lumayan: { text: 'Pajaknya menunggak sejak kamu masih pakai motor itu. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
    total: { text: 'Pembelinya terlibat empat perkara. Yang dipanggil kamu, langsung disidang.', effect: { court: true } },
  },
  {
    id: 'investasi', title: 'Investasi Bodong', text: 'Seminarnya di hotel, makan siangnya enak. Seharusnya kamu curiga.',
    tipis: { text: 'Kamu pulang setelah makan siang. Bayar parkir hotel Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Profit dibagikan dalam bentuk motivasi. Bayar Rp1,5 jt.', effect: { cash: -1.5 * jt } },
    total: { text: 'Kamu sempat mengajak semua orang. Bayar Rp700 rb ke setiap pemain.', effect: { eachPlayer: -0.7 * jt } },
  },
  {
    id: 'palang', title: 'Palang Kereta Turun', text: 'Keretanya belum kelihatan, penjual tisunya sudah.',
    tipis: { text: 'Kamu beli tisu, tahu, dan charger mobil. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Lokomotifnya mogok tepat di tengah jalan. Mundur dua petak.', effect: { steps: -2 } },
    total: { text: 'Kamu ikut rombongan putar balik dan berakhir di hajatan orang. Mundur empat petak.', effect: { steps: -4 } },
  },
  {
    id: 'kondangan', title: 'Musim Kondangan', text: 'Satu Sabtu, lima undangan, semua "wajib hadir ya".',
    tipis: { text: 'Kamu datang sendiri dan makan untuk tiga orang. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    lumayan: { text: 'Amplopmu dicatat dan dibacakan. Bayar Rp300 rb ke setiap pemain.', effect: { eachPlayer: -0.3 * jt } },
    total: { text: 'Kamu didaulat jadi panitia sekaligus donatur. Bayar Rp600 rb ke setiap pemain.', effect: { eachPlayer: -0.6 * jt } },
  },
  {
    id: 'listrik', title: 'Token Listrik Berbunyi', text: 'Bunyinya terdengar sampai tiga rumah.',
    tipis: { text: 'Beli token, dapat kode 20 digit, salah ketik dua kali. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Ternyata tetangga menyambung dari meteranmu. Bayar Rp800 rb.', effect: { cash: -0.8 * jt } },
    total: { text: 'Ditemukan sambungan ilegal di semua rumahmu. Bayar Rp600 rb per bangunan.', effect: { perHouse: 0.6 * jt } },
  },
  {
    id: 'opname', title: 'Antrean Rumah Sakit', text: 'Nomormu 478. Yang dipanggil baru 12.',
    tipis: { text: 'Sembuh sendiri saat menunggu. Bayar parkir Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kartumu nonaktif sejak pandemi. Bayar Rp1,2 jt.', effect: { cash: -1.2 * jt } },
    total: { text: 'Kamar yang tersisa tinggal kelas sultan. Bayar Rp2,5 jt.', effect: { cash: -2.5 * jt } },
  },
  {
    id: 'jempol', title: 'Jempol Lebih Cepat dari Otak', text: 'Komentarmu jam dua pagi di-screenshot seseorang.',
    tipis: { text: 'Hapus komentar, ganti foto profil. Bayar kuota Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kamu dilaporkan, lalu harus datang ke sidang.', effect: { court: true } },
    total: { text: 'Laporannya diproses secepat kilat, untuk pertama kalinya. Langsung masuk Lapas.', effect: { jail: true } },
  },
  {
    id: 'sertifikat', title: 'Sertifikat Ganda', text: 'Seseorang mengetuk pintu membawa map yang sama persis.', late: true,
    tipis: { text: 'Punyanya ternyata hasil fotokopi. Bayar notaris Rp500 rb.', effect: { cash: -0.5 * jt } },
    lumayan: { text: 'Tanah termurahmu disita negara sampai "proses selesai".', effect: { seize: 'termurah' } },
    total: { text: 'Mapnya lebih tebal dari punyamu. Tanah termahalmu disita negara.', effect: { seize: 'termahal' } },
  },
  {
    id: 'ott', title: 'Ketukan Jam Empat Pagi', text: 'Tamunya memakai rompi dan membawa koper kosong.', late: true,
    tipis: { text: 'Salah rumah. Tetap saja pintunya rusak. Bayar Rp500 rb.', effect: { cash: -0.5 * jt } },
    lumayan: { text: 'Kamu ikut dibawa sebagai "pihak terkait". Langsung disidang.', effect: { court: true } },
    total: { text: 'Isi brankasmu difoto berjejer di meja. Setengah uangmu disita dan kamu masuk Lapas.', effect: { halfCash: true, jail: true } },
  },
  {
    id: 'pajakbaru', title: 'Pajak Jenis Baru', text: 'Diumumkan Jumat malam, berlaku sejak Senin lalu.', late: true,
    tipis: { text: 'Kamu lapor pakai formulir yang salah. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    lumayan: { text: 'Pajak bayangan pohon. Bayar Rp400 rb per tanah.', effect: { perLand: 0.4 * jt } },
    total: { text: 'Pajak atas pajak. Bayar Rp700 rb per tanah.', effect: { perLand: 0.7 * jt } },
  },
  {
    id: 'galon', title: 'Galon Terakhir', text: 'Airnya habis tepat setelah kamu menuang mi instan.',
    tipis: { text: 'Pinjam galon tetangga, plus bunga gorengan. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Dispensernya ikut korslet. Bayar Rp700 rb.', effect: { cash: -0.7 * jt } },
    total: { text: 'Galonnya jatuh, lantai retak, tetangga bawah kebanjiran. Bayar Rp1,8 jt.', effect: { cash: -1.8 * jt } },
  },
  {
    id: 'tikus', title: 'Tikus di Plafon', text: 'Suaranya seperti sedang pindahan.',
    tipis: { text: 'Kamu beli lem tikus dan menempel di kakimu sendiri. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Kabelnya habis digigit. Bayar Rp300 rb per bangunan.', effect: { perHouse: 0.3 * jt } },
    total: { text: 'Plafonnya menyerah, disusul atapnya. Satu bangunanmu roboh.', effect: { loseHouse: true } },
  },
  {
    id: 'mantu', title: 'Calon Mertua Datang', text: 'Mendadak, serombongan, dan semuanya belum makan.',
    tipis: { text: 'Mi instan disulap jadi "pasta lokal". Bayar Rp250 rb.', effect: { cash: -0.25 * jt } },
    lumayan: { text: 'Kamu memesan katering demi gengsi. Bayar Rp900 rb.', effect: { cash: -0.9 * jt } },
    total: { text: 'Semua pemain ikut diundang supaya ramai. Bayar Rp500 rb ke setiap pemain.', effect: { eachPlayer: -0.5 * jt } },
  },
  {
    id: 'rapat', title: 'Rapat yang Bisa Jadi Email', text: 'Undangannya jam sembilan, pimpinannya datang jam sebelas.',
    tipis: { text: 'Kamu cuma kehilangan setengah hari dan dua kue lapis. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kesimpulannya: rapat lagi minggu depan. Mundur tiga petak.', effect: { steps: -3 } },
    total: { text: 'Kamu ditunjuk jadi ketua panitia. Bayar talangan Rp1,6 jt.', effect: { cash: -1.6 * jt } },
  },
  {
    id: 'servis', title: 'Laptop Masuk Tempat Servis', text: '"Cuma ganti kabel fleksibel, Kak. Paling dua hari."',
    tipis: { text: 'Sudah dua minggu, tapi benar cuma kabelnya. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    lumayan: { text: 'Yang rusak bertambah selama di sana. Bayar Rp1,1 jt.', effect: { cash: -1.1 * jt } },
    total: { text: 'Tokonya sudah jadi kedai seblak. Bayar laptop baru Rp2,2 jt.', effect: { cash: -2.2 * jt } },
  },
  {
    id: 'karaoke', title: 'Tetangga Karaoke', text: 'Lagu yang sama, nada yang berbeda, sampai jam dua pagi.',
    tipis: { text: 'Kamu beli penyumbat telinga. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kamu ditarik jadi juri dan harus menyawer. Bayar Rp250 rb ke setiap pemain.', effect: { eachPlayer: -0.25 * jt } },
    total: { text: 'Kamu mencabut kabel listriknya. Sekarang urusannya di meja hijau.', effect: { court: true } },
  },
  {
    id: 'ormas', title: 'Proposal Acara', text: 'Kopnya lengkap, acaranya tidak jelas.',
    tipis: { text: 'Kamu menawar sampai harga pulsa. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Datang lima proposal dari lima posko. Bayar Rp1,2 jt.', effect: { cash: -1.2 * jt } },
    total: { text: 'Setiap tanahmu dapat proposal sendiri. Bayar Rp500 rb per tanah.', effect: { perLand: 0.5 * jt } },
  },
  {
    id: 'gigi', title: 'Gigi Geraham Bungsu', text: 'Munculnya selalu Jumat malam.',
    tipis: { text: 'Kumur air garam, resep turun-temurun. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Dokternya bilang "agak miring", tagihannya juga. Bayar Rp1,3 jt.', effect: { cash: -1.3 * jt } },
    total: { text: 'Operasi empat gigi sekaligus, promo tidak berlaku. Bayar Rp2,4 jt.', effect: { cash: -2.4 * jt } },
  },
  {
    id: 'jemuran', title: 'Jemuran Ditinggal, Hujan Datang', text: 'Lima menit setelah kamu mencuci motor juga.',
    tipis: { text: 'Kamu pakai baju lembap ke kantor. Bayar laundry Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Genteng bocor tepat di atas lemari. Bayar Rp200 rb per bangunan.', effect: { perHouse: 0.2 * jt } },
    total: { text: 'Bocornya merembet ke seluruh rumah. Bayar Rp500 rb per bangunan.', effect: { perHouse: 0.5 * jt } },
  },
  {
    id: 'salah-grup', title: 'Salah Kirim ke Grup Kantor', text: 'Stikernya untuk sahabatmu, sampainya ke direktur.',
    tipis: { text: 'Kamu hapus, tapi semua sempat melihat. Bayar traktiran Rp250 rb.', effect: { cash: -0.25 * jt } },
    lumayan: { text: 'Kamu dipanggil HRD dan bonusmu hangus. Bayar Rp1,4 jt.', effect: { cash: -1.4 * jt } },
    total: { text: 'Screenshot-nya sampai ke pengacara perusahaan. Langsung disidang.', effect: { court: true } },
  },
  {
    id: 'study-tour', title: 'Study Tour Wajib', text: 'Tidak wajib, tapi yang tidak ikut harus membuat makalah 40 halaman.',
    tipis: { text: 'Kamu pilih makalahnya. Bayar jilid Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kamu pilih ikut. Bayar Rp1,2 jt.', effect: { cash: -1.2 * jt } },
    total: { text: 'Kamu ditunjuk mendampingi satu bus. Bayar Rp2 jt.', effect: { cash: -2 * jt } },
  },
  {
    id: 'kunci', title: 'Kunci Tertinggal di Dalam', text: 'Kamu melihatnya jelas dari jendela.',
    tipis: { text: 'Jendelanya ternyata tidak dikunci. Bayar plester Rp100 rb.', effect: { cash: -0.1 * jt } },
    lumayan: { text: 'Tukang kuncinya menghitung biaya "darurat". Bayar Rp600 rb.', effect: { cash: -0.6 * jt } },
    total: { text: 'Kamu memanjat rumah yang salah. Langsung masuk Lapas.', effect: { jail: true } },
  },
  {
    id: 'proyek', title: 'Galian Kabel Depan Rumah', text: 'Digali Januari, ditutup Februari, digali lagi Maret.',
    tipis: { text: 'Sandalmu jatuh ke dalam. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Pelangganmu tidak bisa lewat. Bayar Rp250 rb per tanah.', effect: { perLand: 0.25 * jt } },
    total: { text: 'Fondasinya ikut tergali. Satu bangunanmu roboh dan bayar Rp500 rb.', effect: { loseHouse: true, cash: -0.5 * jt } },
  },
  {
    id: 'dana-desa', title: 'Audit Dana Desa', text: 'Kamu cuma bendahara karaoke RT, tapi namamu ada di lembar tanda tangan.', late: true,
    tipis: { text: 'Kuitansinya lengkap, meski ditulis di bungkus rokok. Bayar Rp400 rb.', effect: { cash: -0.4 * jt } },
    lumayan: { text: 'Kamu harus mengganti selisihnya. Bayar Rp1,8 jt.', effect: { cash: -1.8 * jt } },
    total: { text: 'Rekeningmu dibekukan. Setengah uangmu disita.', effect: { halfCash: true } },
  },
  {
    id: 'tata-ruang', title: 'Tata Ruang Berubah', text: 'Zona hijau, zona kuning, dan zona "tanya saya nanti".', late: true,
    tipis: { text: 'Kamu urus surat baru di loket lama. Bayar Rp500 rb.', effect: { cash: -0.5 * jt } },
    lumayan: { text: 'Tanah termurahmu jadi taman kota yang tidak pernah dibuka. Disita negara.', effect: { seize: 'termurah' } },
    total: { text: 'Tanah termahalmu jadi jalur hijau, kecuali untuk mal. Disita negara.', effect: { seize: 'termahal' } },
  },
  {
    id: 'koperasi', title: 'Koperasi Mendadak Tutup', text: 'Papan namanya masih ada, pengurusnya sudah umrah.', late: true,
    tipis: { text: 'Simpananmu untung baru sedikit. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    lumayan: { text: 'Simpanan wajib, pokok, dan sukarelamu hilang. Bayar Rp1,7 jt.', effect: { cash: -1.7 * jt } },
    total: { text: 'Kamu sempat jadi anggota teladan. Setengah uangmu ikut hilang.', effect: { halfCash: true } },
  },
]

export const LEVELS = {
  tipis: 'Apes tipis',
  lumayan: 'Apes lumayan',
  total: 'Apes total',
} as const
