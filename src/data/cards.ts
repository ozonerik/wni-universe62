import type { DisasterCard, FateCard } from '../game/types'
import { BOARD } from './board'

const jt = 1_000_000
const at = (name: string) => BOARD.findIndex((tile) => tile.name === name)

/**
 * Setiap kartu punya `voiceLine`: celetukan pion yang dibacakan lantang, jadi tulis angka
 * dan singkatan seperti cara mengucapkannya. Tidak boleh ada dua yang sama.
 */

/** Kartu Hoki: rezeki, sial, barang simpanan, atau untung-untungan genap/ganjil. */
export const HOKI: FateCard[] = [
  // Barang simpanan
  { id: 'payung-1', title: 'Payung Ibu', voiceLine: 'Payung Ibu sudah di tangan. Hujan, badai, tagihan, sini semua!', text: '"Bawa saja, nanti hujan." Ibu tidak pernah salah soal ini. Simpan untuk menolak satu kartu Apes.', effect: { item: 'payung' } },
  { id: 'payung-2', title: 'Payung Ibu', voiceLine: 'Lho, kok ada payung di tas? Ibu ini agen rahasia, ya?', text: 'Diselipkan diam-diam di tasmu sebelum berangkat. Simpan untuk menolak satu kartu Apes.', effect: { item: 'payung' } },
  { id: 'payung-3', title: 'Payung Ibu', voiceLine: 'Gagangnya diikat karet gelang, tapi mentalnya baja!', text: 'Gagangnya sudah diikat karet gelang, tapi tetap kokoh. Simpan untuk menolak satu kartu Apes.', effect: { item: 'payung' } },
  { id: 'ordal-1', title: 'Nomor Orang Dalam', voiceLine: 'Halo, Pak? Iya, saya yang kemarin. Bilang saja dari Bapak, ya!', text: '"Bilang saja dari saya." Simpan untuk lolos sidang atau keluar dari Lapas.', effect: { item: 'ordal' } },
  { id: 'ordal-2', title: 'Om Kenal Kepala Dinas', voiceLine: 'Tenang, Om saya kenal kepala dinas. Kenalnya di lapangan badminton.', text: 'Kenalnya cuma dari grup badminton, tapi cukup. Simpan untuk lolos sidang atau keluar dari Lapas.', effect: { item: 'ordal' } },

  // Rezeki
  { id: 'thr', title: 'THR Cair Penuh', voiceLine: 'Te ha er cair penuh! Akhirnya bukan sirup lagi!', text: 'Tidak dicicil, tidak diganti parsel sirup. Terima Rp2 jt.', effect: { cash: 2 * jt } },
  { id: 'bansos', title: 'Bansos Salah Alamat', voiceLine: 'Bansosnya atas nama almarhum Kakek. Makasih, Kek, tetap menafkahi!', text: 'Namamu ada di daftar, lengkap dengan nama almarhum kakekmu. Terima Rp1 jt.', effect: { cash: 1 * jt } },
  { id: 'utang-balik', title: 'Teman Melunasi Utang', voiceLine: 'Dia bayar utang? Coba cek, ini kiamat atau bukan?', text: 'Peristiwa ini lebih langka dari gerhana. Terima Rp1,5 jt.', effect: { cash: 1.5 * jt } },
  { id: 'celana', title: 'Uang di Saku Celana Lama', voiceLine: 'Wah, ada uang di saku celana! Terima kasih, diriku yang pelupa!', text: 'Sudah ikut dicuci tiga kali, untung nomor serinya masih kelihatan. Terima Rp500 rb.', effect: { cash: 0.5 * jt } },
  { id: 'kondangan', title: 'Kamu Menggelar Hajatan', voiceLine: 'Silakan makan sepuasnya, amplopnya jangan lupa, ya!', text: 'Prasmanan sederhana, kotak amplop tiga buah. Terima Rp500 rb dari setiap pemain.', effect: { eachPlayer: 0.5 * jt } },
  { id: 'arisan', title: 'Menang Arisan', voiceLine: 'Menang arisan! Kebetulan saja kok yang mengocok ipar saya.', text: 'Kocokannya dipegang iparmu sendiri. Terima Rp300 rb dari setiap pemain.', effect: { eachPlayer: 0.3 * jt } },
  { id: 'bedah', title: 'Program Bedah Rumah', voiceLine: 'Kamera sudah nyala? Oke, saya menangis dulu, ya. Huhuhu!', text: 'Kamu menangis di depan kamera, sesuai arahan. Dapat satu rumah gratis di tanahmu.', effect: { freeHouse: true } },
  { id: 'pulkam', title: 'Dijemput Travel Gelap', voiceLine: 'Bang, saya duduk di pangkuan siapa ini? Yang penting sampai!', text: 'Isi tujuh orang di mobil lima kursi, tapi sampai. Langsung maju ke Gajian.', effect: { goTo: 0 } },

  // Sial
  { id: 'traktir', title: 'Baru Gajian, Ya?', voiceLine: 'Baru juga gajian lima menit, sudah ditodong bakso sekantor!', text: 'Kalimat pembuka dari seluruh kantor. Bayar Rp300 rb ke setiap pemain.', effect: { eachPlayer: -0.3 * jt } },
  { id: 'fotokopi', title: 'Fotokopi KTP Rangkap Lima', voiceLine: 'Ka te pe elektronik, tapi difotokopi lima kali. Canggihnya di mana?', text: 'Padahal KTP-nya elektronik. Plus materai dan map warna khusus: bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
  { id: 'iuran', title: 'Iuran Sukarela', voiceLine: 'Katanya sukarela, kok nama saya ditempel di pos ronda?', text: 'Sukarela, tapi daftar yang belum bayar ditempel di pos ronda. Bayar Rp200 rb per tanah.', effect: { perLand: 0.2 * jt } },
  { id: 'balik', title: 'Berkas Kurang Satu', voiceLine: 'Kurang satu berkas lagi? Dari tadi kurang satu terus, Bu!', text: '"Loketnya yang di sebelah sana, Kak." Mundur tiga petak.', effect: { steps: -3 } },
  { id: 'bali', title: 'Wacana Liburan Terwujud', voiceLine: 'Bali gaskeun! Empat tahun wacana, akhirnya jadi juga!', text: 'Grup "Bali Gaskeun" berumur empat tahun akhirnya berangkat. Maju ke Bali.', effect: { goTo: at('Bali') } },
  { id: 'bekasi', title: 'Dinas Luar Planet', voiceLine: 'Dinas ke Bekasi? Sebentar, saya cari paspor dulu.', text: 'Kantor mengirimmu ke Bekasi. Uang makan ditanggung sendiri.', effect: { goTo: at('Bekasi') } },
  { id: 'saksi', title: 'Dipanggil Sebagai Saksi', voiceLine: 'Saya cuma numpang Wi-Fi, Pak Hakim! Sumpah, cuma buka resep!', text: 'Kamu cuma numpang Wi-Fi di sana. Langsung disidang.', effect: { court: true } },

  // Genap / ganjil
  {
    id: 'viral', title: 'Videomu Viral', voiceLine: 'Dua belas juta orang menonton saya jatuh. Ibu saya nonton tiga kali!', text: 'Kamu terpeleset di minimarket dan ditonton 12 juta orang.',
    even: { text: 'Merek sandal menawarkan kontrak. Terima Rp2,5 jt.', effect: { cash: 2.5 * jt } },
    odd: { text: 'Kamu harus klarifikasi pakai hoodie hitam. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
  },
  {
    id: 'kripto', title: 'Koin Rekomendasi Sepupu', voiceLine: 'Ke bulan! Koin lele ke bulan! Kata sepupu saya, pasti!', text: 'Logonya gambar ikan lele. "Ini baru awal," katanya.',
    even: { text: 'Lelenya terbang ke bulan. Terima Rp3 jt.', effect: { cash: 3 * jt } },
    odd: { text: 'Pendirinya sekarang buka vila di luar negeri. Bayar Rp1,5 jt.', effect: { cash: -1.5 * jt } },
  },
  {
    id: 'cod', title: 'Paket COD Misterius', voiceLine: 'Paket siapa ini? Bukan saya! Eh, tapi buka dulu, deh.', text: 'Kurir sudah di depan pagar, dan tidak ada yang mengaku memesan.',
    even: { text: 'Isinya HP, salah kirim, penjualnya mengikhlaskan. Terima Rp1 jt.', effect: { cash: 1 * jt } },
    odd: { text: 'Isinya sabun batang dibungkus koran. Bayar Rp500 rb.', effect: { cash: -0.5 * jt } },
  },
  {
    id: 'cpns', title: 'Tes CPNS', voiceLine: 'Pesaingnya empat juta orang. Saya cuma modal pensil dan doa.', text: 'Soalnya 110, pesaingnya 4 juta.',
    even: { text: 'Lulus! Syukurannya sekampung. Terima Rp2 jt.', effect: { cash: 2 * jt } },
    odd: { text: 'Kalah 0,3 poin dari yang tidur di ruang ujian. Bayar bimbel Rp500 rb.', effect: { cash: -0.5 * jt } },
  },
  {
    id: 'caleg', title: 'Tawaran Nyaleg', voiceLine: 'Coblos nomor sembilan! Janjinya menyusul, balihonya duluan!', text: 'Nomor urut 9, balihonya sudah telanjur dicetak.', late: true,
    even: { text: 'Terpilih! Rapat pertama, kamu sudah pandai tidur. Terima Rp4 jt.', effect: { cash: 4 * jt } },
    odd: { text: 'Suaramu tiga. Keluargamu tujuh orang. Bayar Rp3 jt.', effect: { cash: -3 * jt } },
  },
  { id: 'tol', title: 'Patok Kuning', voiceLine: 'Pak, itu patok di ruang tamu saya! Kopinya manis atau pahit?', text: 'Tiba-tiba ada patok di ruang tamumu, lengkap dengan petugas yang minta kopi. Tanah termurahmu jadi gerbang tol, diganti seharga beli.', late: true, effect: { toll: true } },
  { id: 'warisan', title: 'Warisan Sepetak Tanah', voiceLine: 'Sebelas ahli waris, tapi map-nya di saya. Hehehe!', text: 'Pembaginya sebelas orang, tapi kamu yang memegang map-nya. Terima Rp3 jt.', late: true, effect: { cash: 3 * jt } },

  // Rezeki tambahan
  { id: 'lele', title: 'Panen Lele di Got Depan', voiceLine: 'Lele got depan panen! Rahasianya? Jangan tanya airnya.', text: 'Awalnya cuma iseng, sekarang jadi pemasok tiga warung. Terima Rp800 rb.', effect: { cash: 0.8 * jt } },
  { id: 'jalan-sehat', title: 'Doorprize Jalan Sehat', voiceLine: 'Jalan tiga ratus meter dapat kulkas. Ini baru olahraga!', text: 'Jalannya 300 meter, antre kuponnya dua jam. Kulkasnya kamu uangkan: terima Rp1,5 jt.', effect: { cash: 1.5 * jt } },
  { id: 'kembalian', title: 'Kembalian Permen Setahun', voiceLine: 'Bayar pakai permen, Mbak. Kan Mbak yang mulai duluan!', text: 'Kamu kumpulkan, lalu kamu pakai bayar di minimarket yang sama. Terima Rp200 rb.', effect: { cash: 0.2 * jt } },
  { id: 'jastip', title: 'Jastip Oleh-Oleh', voiceLine: 'Titipan orang satu koper penuh, baju saya cuma yang dipakai ini.', text: 'Kopermu isi titipan semua, bajumu cuma satu. Terima Rp400 rb dari setiap pemain.', effect: { eachPlayer: 0.4 * jt } },
  { id: 'fotografer', title: 'Fotografer Dadakan', voiceLine: 'Satu, dua, tiga, cis! Yang merem bayar dua kali!', text: 'HP-mu paling bagus se-RT, jadi kamu yang memotret semua acara. Terima Rp200 rb dari setiap pemain.', effect: { eachPlayer: 0.2 * jt } },
  { id: 'lembur', title: 'Uang Lembur Benar-Benar Dibayar', voiceLine: 'Lembur saya dibayar? Coba cubit saya, ini mimpi, kan?', text: 'HRD menelepon untuk memastikan ini bukan kesalahan sistem. Bukan. Terima Rp1,2 jt.', effect: { cash: 1.2 * jt } },
  { id: 'cincin', title: 'Batu Cincin Laku', voiceLine: 'Batu akik saya laku! Sudah saya bilang, ini investasi!', text: 'Sisa demam batu akik tahun itu akhirnya menemukan jodohnya. Terima Rp900 rb.', effect: { cash: 0.9 * jt } },
  { id: 'gotong-royong', title: 'Gotong Royong', voiceLine: 'Ayo angkat bareng-bareng! Satu, dua, eh, gorengannya mana?', text: 'Sekampung datang membantu, konsumsinya kamu yang tanggung. Dapat satu rumah gratis di tanahmu.', effect: { freeHouse: true } },
  { id: 'nebeng', title: 'Nebeng Truk Sayur', voiceLine: 'Bang, geser kolnya sedikit. Saya duduk dekat wortel saja!', text: 'Duduk di antara kol dan wortel, tapi cepat sampai. Maju lima petak.', effect: { steps: 5 } },
  { id: 'payung-4', title: 'Payung Ibu', voiceLine: 'Dapat paket payung bungkus daster. Sambalnya tumpah sedikit, tidak apa-apa!', text: 'Dikirim lewat paket, dibungkus koran, daster, dan sambal. Simpan untuk menolak satu kartu Apes.', effect: { item: 'payung' } },

  // Zonk tambahan
  { id: 'grup-alumni', title: 'Patungan Grup Alumni', voiceLine: 'Patungan kado buat guru yang dulu menjemur saya di lapangan?', text: 'Kadonya untuk guru yang dulu menghukummu. Bayar Rp200 rb ke setiap pemain.', effect: { eachPlayer: -0.2 * jt } },
  { id: 'diskon', title: 'Diskon Tanggal Kembar', voiceLine: 'Diskon tujuh puluh persen! Saya hemat banyak, uang saya habis!', text: 'Hemat 70 persen untuk barang yang tidak kamu butuhkan. Bayar Rp700 rb.', effect: { cash: -0.7 * jt } },
  { id: 'cat-gapura', title: 'Lomba Gapura Agustusan', voiceLine: 'RT sebelah pakai lampu? Kita pasang air mancur, joget sekalian!', text: 'RT sebelah pakai lampu, jadi RT-mu harus pakai air mancur. Bayar Rp250 rb per bangunan.', effect: { perHouse: 0.25 * jt } },
  { id: 'bandung', title: 'Weekend Katanya Dekat', voiceLine: 'Dekat kok, Bandung itu dekat! Ini baru sepuluh jam di jalan.', text: 'Berangkat Jumat sore, tiba Sabtu siang. Maju ke Bandung.', effect: { goTo: at('Bandung') } },
  { id: 'manado', title: 'Tantangan Sambal', voiceLine: 'Biasa saja kok, sambalnya. Huh, hah, air! Mana air!', text: 'Temanmu bilang levelnya "biasa saja". Maju ke Manado.', effect: { goTo: at('Manado') } },

  // Genap / ganjil tambahan
  {
    id: 'kue', title: 'Jualan Kue Lebaran', voiceLine: 'Delapan puluh toples, oven cuma satu. Nastar, kita bisa!', text: 'Sudah pre-order 80 toples, oven-nya cuma satu.',
    even: { text: 'Nastarmu disebut "sebelas dua belas sama buatan almarhumah". Terima Rp1,8 jt.', effect: { cash: 1.8 * jt } },
    odd: { text: 'Kastengelnya bisa dipakai mengganjal pintu. Bayar Rp800 rb.', effect: { cash: -0.8 * jt } },
  },
  {
    id: 'burung', title: 'Lomba Burung Berkicau', voiceLine: 'Ayo berkicau, Nak! Bapak sudah latih kamu sejak subuh!', text: 'Burungmu sudah latihan pakai rekaman sejak subuh.',
    even: { text: 'Juara satu, ditawar orang di tempat. Terima Rp2 jt.', effect: { cash: 2 * jt } },
    odd: { text: 'Burungnya diam, kamu yang bersiul. Bayar Rp600 rb.', effect: { cash: -0.6 * jt } },
  },
  {
    id: 'kos', title: 'Kamar Kos Terisi', voiceLine: 'Katanya pendiam, kok bawa stik drum, ya?', text: 'Penghuninya mengaku pendiam dan jarang di rumah.',
    even: { text: 'Bayar setahun di muka, tidak pernah komplain. Terima Rp1,6 jt.', effect: { cash: 1.6 * jt } },
    odd: { text: 'Ternyata drummer. Ganti rugi tetangga Rp900 rb.', effect: { cash: -0.9 * jt } },
  },
  {
    id: 'undian', title: 'SMS "Selamat, Anda Menang"', voiceLine: 'Selamat, Anda menang! Lho, kok fotonya logo bank tapi pecah?', text: 'Pengirimnya nomor pribadi, foto profilnya logo bank.',
    even: { text: 'Penipunya salah transfer ke rekeningmu. Terima Rp700 rb.', effect: { cash: 0.7 * jt } },
    odd: { text: 'Kamu membacakan kode enam angka itu. Bayar Rp1,2 jt.', effect: { cash: -1.2 * jt } },
  },
  {
    id: 'tanaman', title: 'Demam Tanaman Hias', voiceLine: 'Satu daun seharga motor. Jangan ada yang bernapas dekat pot itu!', text: 'Satu daun dihargai setara motor bekas.',
    even: { text: 'Kamu jual semua sebelum trennya habis. Terima Rp2,2 jt.', effect: { cash: 2.2 * jt } },
    odd: { text: 'Trennya habis hari ini, dan ayam tetangga makan sisanya. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
  },
  { id: 'pilkades', title: 'Tim Sukses Kepala Desa', voiceLine: 'Pilih jagoan saya! Kaosnya masih empat ratus lembar, ambil semua!', text: 'Taruhannya nama baik, honornya nasi kotak.', late: true,
    even: { text: 'Jagoanmu menang dan ingat jasamu. Terima Rp3 jt.', effect: { cash: 3 * jt } },
    odd: { text: 'Kalah dua suara. Kaosnya masih 400 lembar di ruang tamu. Bayar Rp2 jt.', effect: { cash: -2 * jt } },
  },
  { id: 'investor', title: 'Warungmu Dilirik Investor', voiceLine: 'Lima ratus cabang? Warung saya kursinya saja cuma tiga, Pak!', text: 'Katanya mau dibuat waralaba 500 cabang. Kamu ambil uang mukanya lalu kabur. Terima Rp2,5 jt.', late: true, effect: { cash: 2.5 * jt } },
  { id: 'ordal-3', title: 'Teman SD Jadi Pejabat', voiceLine: 'Dulu dia menyontek matematika saya. Sekarang waktunya balas budi!', text: 'Dulu kamu yang kasih contekan. Simpan untuk lolos sidang atau keluar dari Lapas.', late: true, effect: { item: 'ordal' } },
]

/** Kartu Apes: dadu 5-6 tipis, 3-4 lumayan, 1-2 total. */
export const APES: DisasterCard[] = [
  {
    id: 'parkir', title: 'Tukang Parkir Gaib', voiceLine: 'Priiit! Lho, Bang, dari tadi sembunyi di mana?', text: 'Waktu datang tidak ada. Waktu pulang, peluitnya sudah di telinga.',
    tipis: { text: 'Kembaliannya "nggak ada, Bos". Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Ternyata ada tiga tukang parkir, beda sif. Bayar Rp600 rb.', effect: { cash: -0.6 * jt } },
    total: { text: 'Motormu ikut "diparkirkan" ke kabupaten sebelah. Bayar Rp1,5 jt.', effect: { cash: -1.5 * jt } },
  },
  {
    id: 'pinjol', title: 'Pinjol Menelepon', voiceLine: 'Halo? Bukan, saya bukan Budi! Budi yang utang, kok saya yang ditelepon?', text: 'Temanmu memakai nomormu sebagai kontak darurat.',
    tipis: { text: 'Kamu cuma ditelepon 40 kali sehari. Bayar kartu SIM baru Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Fotomu diedit jadi poster buronan. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
    total: { text: 'Ternyata KTP-mu juga dipakai. Bayar Rp2,5 jt.', effect: { cash: -2.5 * jt } },
  },
  {
    id: 'banjir', title: 'Banjir Kiriman', voiceLine: 'Sandal saya hanyut! Kulkas, tunggu, jangan ikut-ikutan!', text: 'Pengirimnya tidak pernah mencantumkan alamat.',
    tipis: { text: 'Cuma semata kaki, sandal hanyut sebelah. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    lumayan: { text: 'Kasur dijemur sampai Lebaran. Bayar Rp300 rb per tanah.', effect: { perLand: 0.3 * jt } },
    total: { text: 'Kulkas terakhir terlihat menuju muara. Satu bangunanmu roboh dan bayar Rp1 jt.', effect: { loseHouse: true, cash: -1 * jt } },
  },
  {
    id: 'horeg', title: 'Sound Horeg Lewat', voiceLine: 'Gentengnya joget! Jantung saya ikut joget! Tolong kecilkan!', text: 'Genteng bergetar sebelum rombongannya kelihatan.',
    tipis: { text: 'Ayam tetangga mogok bertelur dan kamu diminta patungan. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Kaca pecah di semua rumahmu. Bayar Rp400 rb per bangunan.', effect: { perHouse: 0.4 * jt } },
    total: { text: 'Pagar dibongkar supaya truknya muat, rumah ikut terbawa. Satu bangunanmu roboh.', effect: { loseHouse: true } },
  },
  {
    id: 'motor-lama', title: 'Motor Lama Masih Atas Namamu', voiceLine: 'Motornya sudah saya jual tiga tahun lalu! Kenapa suratnya masih cinta saya?', text: 'Dijual tiga tahun lalu ke orang yang katanya "langsung balik nama".',
    tipis: { text: 'Cuma ditagih iuran klub motornya. Bayar Rp250 rb.', effect: { cash: -0.25 * jt } },
    lumayan: { text: 'Pajaknya menunggak sejak kamu masih pakai motor itu. Bayar Rp1 jt.', effect: { cash: -1 * jt } },
    total: { text: 'Pembelinya terlibat empat perkara. Yang dipanggil kamu, langsung disidang.', effect: { court: true } },
  },
  {
    id: 'investasi', title: 'Investasi Bodong', voiceLine: 'Harusnya saya curiga waktu makan siangnya terlalu enak.', text: 'Seminarnya di hotel, makan siangnya enak. Seharusnya kamu curiga.',
    tipis: { text: 'Kamu pulang setelah makan siang. Bayar parkir hotel Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Profit dibagikan dalam bentuk motivasi. Bayar Rp1,5 jt.', effect: { cash: -1.5 * jt } },
    total: { text: 'Kamu sempat mengajak semua orang. Bayar Rp700 rb ke setiap pemain.', effect: { eachPlayer: -0.7 * jt } },
  },
  {
    id: 'palang', title: 'Palang Kereta Turun', voiceLine: 'Keretanya belum kelihatan, tisunya sudah saya beli tiga.', text: 'Keretanya belum kelihatan, penjual tisunya sudah.',
    tipis: { text: 'Kamu beli tisu, tahu, dan charger mobil. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Lokomotifnya mogok tepat di tengah jalan. Mundur dua petak.', effect: { steps: -2 } },
    total: { text: 'Kamu ikut rombongan putar balik dan berakhir di hajatan orang. Mundur empat petak.', effect: { steps: -4 } },
  },
  {
    id: 'kondangan', title: 'Musim Kondangan', voiceLine: 'Lima undangan sehari! Dompet saya ikut menangis di pelaminan!', text: 'Satu Sabtu, lima undangan, semua "wajib hadir ya".',
    tipis: { text: 'Kamu datang sendiri dan makan untuk tiga orang. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    lumayan: { text: 'Amplopmu dicatat dan dibacakan. Bayar Rp300 rb ke setiap pemain.', effect: { eachPlayer: -0.3 * jt } },
    total: { text: 'Kamu didaulat jadi panitia sekaligus donatur. Bayar Rp600 rb ke setiap pemain.', effect: { eachPlayer: -0.6 * jt } },
  },
  {
    id: 'listrik', title: 'Token Listrik Berbunyi', voiceLine: 'Tit, tit, tit! Iya, iya, saya beli token sekarang!', text: 'Bunyinya terdengar sampai tiga rumah.',
    tipis: { text: 'Beli token, dapat kode 20 digit, salah ketik dua kali. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Ternyata tetangga menyambung dari meteranmu. Bayar Rp800 rb.', effect: { cash: -0.8 * jt } },
    total: { text: 'Ditemukan sambungan ilegal di semua rumahmu. Bayar Rp600 rb per bangunan.', effect: { perHouse: 0.6 * jt } },
  },
  {
    id: 'opname', title: 'Antrean Rumah Sakit', voiceLine: 'Nomor saya empat ratus tujuh puluh delapan. Keburu sembuh ini, Sus!', text: 'Nomormu 478. Yang dipanggil baru 12.',
    tipis: { text: 'Sembuh sendiri saat menunggu. Bayar parkir Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kartumu nonaktif sejak pandemi. Bayar Rp1,2 jt.', effect: { cash: -1.2 * jt } },
    total: { text: 'Kamar yang tersisa tinggal kelas sultan. Bayar Rp2,5 jt.', effect: { cash: -2.5 * jt } },
  },
  {
    id: 'jempol', title: 'Jempol Lebih Cepat dari Otak', voiceLine: 'Aduh, jempol! Kenapa kamu komentar duluan sebelum otak setuju?', text: 'Komentarmu jam dua pagi di-screenshot seseorang.',
    tipis: { text: 'Hapus komentar, ganti foto profil. Bayar kuota Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kamu dilaporkan, lalu harus datang ke sidang.', effect: { court: true } },
    total: { text: 'Laporannya diproses secepat kilat, untuk pertama kalinya. Langsung masuk Lapas.', effect: { jail: true } },
  },
  {
    id: 'sertifikat', title: 'Sertifikat Ganda', voiceLine: 'Lho, kok map kita kembar? Kita saudara tiri atau bagaimana?', text: 'Seseorang mengetuk pintu membawa map yang sama persis.', late: true,
    tipis: { text: 'Punyanya ternyata hasil fotokopi. Bayar notaris Rp500 rb.', effect: { cash: -0.5 * jt } },
    lumayan: { text: 'Tanah termurahmu disita negara sampai "proses selesai".', effect: { seize: 'termurah' } },
    total: { text: 'Mapnya lebih tebal dari punyamu. Tanah termahalmu disita negara.', effect: { seize: 'termahal' } },
  },
  {
    id: 'ott', title: 'Ketukan Jam Empat Pagi', voiceLine: 'Siapa ketuk pintu jam empat pagi? Kok rompinya seragam semua?', text: 'Tamunya memakai rompi dan membawa koper kosong.', late: true,
    tipis: { text: 'Salah rumah. Tetap saja pintunya rusak. Bayar Rp500 rb.', effect: { cash: -0.5 * jt } },
    lumayan: { text: 'Kamu ikut dibawa sebagai "pihak terkait". Langsung disidang.', effect: { court: true } },
    total: { text: 'Isi brankasmu difoto berjejer di meja. Setengah uangmu disita dan kamu masuk Lapas.', effect: { halfCash: true, jail: true } },
  },
  {
    id: 'pajakbaru', title: 'Pajak Jenis Baru', voiceLine: 'Pajak bayangan pohon? Pohonnya saja saya numpang berteduh!', text: 'Diumumkan Jumat malam, berlaku sejak Senin lalu.', late: true,
    tipis: { text: 'Kamu lapor pakai formulir yang salah. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    lumayan: { text: 'Pajak bayangan pohon. Bayar Rp400 rb per tanah.', effect: { perLand: 0.4 * jt } },
    total: { text: 'Pajak atas pajak. Bayar Rp700 rb per tanah.', effect: { perLand: 0.7 * jt } },
  },
  {
    id: 'galon', title: 'Galon Terakhir', voiceLine: 'Galon habis pas mi sudah dituang. Masa saya makan kering?', text: 'Airnya habis tepat setelah kamu menuang mi instan.',
    tipis: { text: 'Pinjam galon tetangga, plus bunga gorengan. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Dispensernya ikut korslet. Bayar Rp700 rb.', effect: { cash: -0.7 * jt } },
    total: { text: 'Galonnya jatuh, lantai retak, tetangga bawah kebanjiran. Bayar Rp1,8 jt.', effect: { cash: -1.8 * jt } },
  },
  {
    id: 'tikus', title: 'Tikus di Plafon', voiceLine: 'Itu tikus atau tukang pindahan? Berisik sekali di plafon!', text: 'Suaranya seperti sedang pindahan.',
    tipis: { text: 'Kamu beli lem tikus dan menempel di kakimu sendiri. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Kabelnya habis digigit. Bayar Rp300 rb per bangunan.', effect: { perHouse: 0.3 * jt } },
    total: { text: 'Plafonnya menyerah, disusul atapnya. Satu bangunanmu roboh.', effect: { loseHouse: true } },
  },
  {
    id: 'mantu', title: 'Calon Mertua Datang', voiceLine: 'Calon mertua datang serombongan! Cepat, mi instannya dibikin mewah!', text: 'Mendadak, serombongan, dan semuanya belum makan.',
    tipis: { text: 'Mi instan disulap jadi "pasta lokal". Bayar Rp250 rb.', effect: { cash: -0.25 * jt } },
    lumayan: { text: 'Kamu memesan katering demi gengsi. Bayar Rp900 rb.', effect: { cash: -0.9 * jt } },
    total: { text: 'Semua pemain ikut diundang supaya ramai. Bayar Rp500 rb ke setiap pemain.', effect: { eachPlayer: -0.5 * jt } },
  },
  {
    id: 'rapat', title: 'Rapat yang Bisa Jadi Email', voiceLine: 'Dua jam rapat, hasilnya rapat lagi. Ini kan bisa lewat email!', text: 'Undangannya jam sembilan, pimpinannya datang jam sebelas.',
    tipis: { text: 'Kamu cuma kehilangan setengah hari dan dua kue lapis. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kesimpulannya: rapat lagi minggu depan. Mundur tiga petak.', effect: { steps: -3 } },
    total: { text: 'Kamu ditunjuk jadi ketua panitia. Bayar talangan Rp1,6 jt.', effect: { cash: -1.6 * jt } },
  },
  {
    id: 'servis', title: 'Laptop Masuk Tempat Servis', voiceLine: 'Katanya dua hari, Mas! Ini laptop saya sudah berumur di sini!', text: '"Cuma ganti kabel fleksibel, Kak. Paling dua hari."',
    tipis: { text: 'Sudah dua minggu, tapi benar cuma kabelnya. Bayar Rp300 rb.', effect: { cash: -0.3 * jt } },
    lumayan: { text: 'Yang rusak bertambah selama di sana. Bayar Rp1,1 jt.', effect: { cash: -1.1 * jt } },
    total: { text: 'Tokonya sudah jadi kedai seblak. Bayar laptop baru Rp2,2 jt.', effect: { cash: -2.2 * jt } },
  },
  {
    id: 'karaoke', title: 'Tetangga Karaoke', voiceLine: 'Tetangga, nadanya bukan di situ! Sudah jam dua pagi!', text: 'Lagu yang sama, nada yang berbeda, sampai jam dua pagi.',
    tipis: { text: 'Kamu beli penyumbat telinga. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kamu ditarik jadi juri dan harus menyawer. Bayar Rp250 rb ke setiap pemain.', effect: { eachPlayer: -0.25 * jt } },
    total: { text: 'Kamu mencabut kabel listriknya. Sekarang urusannya di meja hijau.', effect: { court: true } },
  },
  {
    id: 'ormas', title: 'Proposal Acara', voiceLine: 'Proposal acara apa ini? Judulnya saja masih titik-titik!', text: 'Kopnya lengkap, acaranya tidak jelas.',
    tipis: { text: 'Kamu menawar sampai harga pulsa. Bayar Rp200 rb.', effect: { cash: -0.2 * jt } },
    lumayan: { text: 'Datang lima proposal dari lima posko. Bayar Rp1,2 jt.', effect: { cash: -1.2 * jt } },
    total: { text: 'Setiap tanahmu dapat proposal sendiri. Bayar Rp500 rb per tanah.', effect: { perLand: 0.5 * jt } },
  },
  {
    id: 'gigi', title: 'Gigi Geraham Bungsu', voiceLine: 'Aduh, gigi saya! Kenapa sakitnya selalu tunggu Jumat malam?', text: 'Munculnya selalu Jumat malam.',
    tipis: { text: 'Kumur air garam, resep turun-temurun. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Dokternya bilang "agak miring", tagihannya juga. Bayar Rp1,3 jt.', effect: { cash: -1.3 * jt } },
    total: { text: 'Operasi empat gigi sekaligus, promo tidak berlaku. Bayar Rp2,4 jt.', effect: { cash: -2.4 * jt } },
  },
  {
    id: 'jemuran', title: 'Jemuran Ditinggal, Hujan Datang', voiceLine: 'Jemuran! Jemuran saya! Hujan, tunggu lima menit saja!', text: 'Lima menit setelah kamu mencuci motor juga.',
    tipis: { text: 'Kamu pakai baju lembap ke kantor. Bayar laundry Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Genteng bocor tepat di atas lemari. Bayar Rp200 rb per bangunan.', effect: { perHouse: 0.2 * jt } },
    total: { text: 'Bocornya merembet ke seluruh rumah. Bayar Rp500 rb per bangunan.', effect: { perHouse: 0.5 * jt } },
  },
  {
    id: 'salah-grup', title: 'Salah Kirim ke Grup Kantor', voiceLine: 'Mati saya. Stiker joget itu terkirim ke Pak Direktur!', text: 'Stikernya untuk sahabatmu, sampainya ke direktur.',
    tipis: { text: 'Kamu hapus, tapi semua sempat melihat. Bayar traktiran Rp250 rb.', effect: { cash: -0.25 * jt } },
    lumayan: { text: 'Kamu dipanggil HRD dan bonusmu hangus. Bayar Rp1,4 jt.', effect: { cash: -1.4 * jt } },
    total: { text: 'Screenshot-nya sampai ke pengacara perusahaan. Langsung disidang.', effect: { court: true } },
  },
  {
    id: 'study-tour', title: 'Study Tour Wajib', voiceLine: 'Tidak wajib, tapi makalahnya empat puluh halaman. Itu namanya wajib!', text: 'Tidak wajib, tapi yang tidak ikut harus membuat makalah 40 halaman.',
    tipis: { text: 'Kamu pilih makalahnya. Bayar jilid Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Kamu pilih ikut. Bayar Rp1,2 jt.', effect: { cash: -1.2 * jt } },
    total: { text: 'Kamu ditunjuk mendampingi satu bus. Bayar Rp2 jt.', effect: { cash: -2 * jt } },
  },
  {
    id: 'kunci', title: 'Kunci Tertinggal di Dalam', voiceLine: 'Itu kuncinya kelihatan dari jendela! Dekat di mata, jauh di tangan!', text: 'Kamu melihatnya jelas dari jendela.',
    tipis: { text: 'Jendelanya ternyata tidak dikunci. Bayar plester Rp100 rb.', effect: { cash: -0.1 * jt } },
    lumayan: { text: 'Tukang kuncinya menghitung biaya "darurat". Bayar Rp600 rb.', effect: { cash: -0.6 * jt } },
    total: { text: 'Kamu memanjat rumah yang salah. Langsung masuk Lapas.', effect: { jail: true } },
  },
  {
    id: 'proyek', title: 'Galian Kabel Depan Rumah', voiceLine: 'Digali lagi? Ini cari kabel atau cari harta karun, Pak?', text: 'Digali Januari, ditutup Februari, digali lagi Maret.',
    tipis: { text: 'Sandalmu jatuh ke dalam. Bayar Rp150 rb.', effect: { cash: -0.15 * jt } },
    lumayan: { text: 'Pelangganmu tidak bisa lewat. Bayar Rp250 rb per tanah.', effect: { perLand: 0.25 * jt } },
    total: { text: 'Fondasinya ikut tergali. Satu bangunanmu roboh dan bayar Rp500 rb.', effect: { loseHouse: true, cash: -0.5 * jt } },
  },
  {
    id: 'dana-desa', title: 'Audit Dana Desa', voiceLine: 'Saya cuma bendahara karaoke, Pak! Kuitansinya di bungkus rokok!', text: 'Kamu cuma bendahara karaoke RT, tapi namamu ada di lembar tanda tangan.', late: true,
    tipis: { text: 'Kuitansinya lengkap, meski ditulis di bungkus rokok. Bayar Rp400 rb.', effect: { cash: -0.4 * jt } },
    lumayan: { text: 'Kamu harus mengganti selisihnya. Bayar Rp1,8 jt.', effect: { cash: -1.8 * jt } },
    total: { text: 'Rekeningmu dibekukan. Setengah uangmu disita.', effect: { halfCash: true } },
  },
  {
    id: 'tata-ruang', title: 'Tata Ruang Berubah', voiceLine: 'Kemarin zona kuning, sekarang zona hijau. Besok zona apa, pelangi?', text: 'Zona hijau, zona kuning, dan zona "tanya saya nanti".', late: true,
    tipis: { text: 'Kamu urus surat baru di loket lama. Bayar Rp500 rb.', effect: { cash: -0.5 * jt } },
    lumayan: { text: 'Tanah termurahmu jadi taman kota yang tidak pernah dibuka. Disita negara.', effect: { seize: 'termurah' } },
    total: { text: 'Tanah termahalmu jadi jalur hijau, kecuali untuk mal. Disita negara.', effect: { seize: 'termahal' } },
  },
  {
    id: 'koperasi', title: 'Koperasi Mendadak Tutup', voiceLine: 'Koperasinya tutup, pengurusnya umrah. Uang saya ikut berangkat juga?', text: 'Papan namanya masih ada, pengurusnya sudah umrah.', late: true,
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
