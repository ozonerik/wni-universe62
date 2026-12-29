import type { GameEvent } from '../game/types'

/**
 * Semua cerita ada di file ini.
 *
 * - Nilai `uang` ditulis dalam harga tahun pertama; engine mengalikannya dengan inflasi.
 *   Karena itu, jangan menulis nominal rupiah di dalam teks cerita.
 * - `{nama}` di dalam teks diganti nama pemain.
 * - Event berantai: `setFlags` di satu pilihan, lalu `after` / `requires.flags` di event lanjutannya.
 * - Flag baru wajib didaftarkan dulu di `StoryFlag` (src/game/types.ts).
 */
const jt = 1_000_000

export const START_EVENT_ID = 'lulus-sma'

export const EVENTS: GameEvent[] = [
  // ───────────── Rantai: sekolah → kerja ─────────────
  {
    id: 'lulus-sma',
    title: 'Lulus SMA, Lalu Apa?',
    category: 'Keluarga',
    text: 'Seragammu sudah penuh coretan. Di ruang tamu, keluarga besar menggelar sidang pleno soal masa depanmu. Kamu diundang sebagai pendengar.',
    requires: { maxAge: 18 },
    priority: true,
    choices: [
      {
        label: 'Kuliah, biar gelarnya bisa dicetak di undangan',
        outcome: {
          text: 'Kamu diterima di jurusan yang saat ditanya om-tante selalu dijawab, "Oh... nanti kerjanya jadi apa?"',
          effects: { uang: -4 * jt, reputasi: 5, koneksi: 5 },
          job: 'mahasiswa',
        },
      },
      {
        label: 'Langsung narik ojol',
        outcome: {
          text: 'Jaket hijau resmi jadi seragam barumu. Orderan pertama: seblak level 5, alamat "rumah cat putih, tanya aja".',
          effects: { uang: 2 * jt, kesehatan: -3 },
          job: 'ojol',
        },
      },
      {
        label: 'Gap year untuk "mencari jati diri"',
        outcome: {
          text: 'Jati dirimu ditemukan di kasur, sekitar jam satu siang. Tetangga mulai bertanya dengan nada prihatin.',
          effects: { kewarasan: 8, reputasi: -6 },
          job: 'nganggur',
        },
      },
    ],
  },
  {
    id: 'skripsi',
    title: 'Dosen Pembimbing Menghilang',
    category: 'Karier',
    text: 'Pesanmu ke dosen pembimbing centang biru sejak tiga minggu lalu. Semalam beliau mengunggah foto mancing di Raja Ampat.',
    requires: { minAge: 21, jobs: ['mahasiswa'] },
    priority: true,
    choices: [
      {
        label: 'Tunggu di depan ruangannya sejak subuh',
        outcome: {
          text: 'Beliau datang jam dua siang, mencoret judulmu, lalu bilang, "Kembali ke judul yang pertama saja." Kamu lulus juga akhirnya.',
          effects: { kewarasan: -10, kesehatan: -3, reputasi: 8 },
          setFlags: ['sarjana'],
          job: 'nganggur',
        },
      },
      {
        label: 'Pakai jasa "konsultan" skripsi',
        gamble: {
          chance: 0.55,
          win: {
            text: 'Kamu wisuda dengan nilai A untuk skripsi yang belum pernah kamu baca.',
            effects: { uang: -6 * jt, kewarasan: 5, reputasi: 4 },
            setFlags: ['sarjana'],
            job: 'nganggur',
          },
          lose: {
            text: 'Skripsimu ternyata sama persis dengan milik ketua penguji. Beliau bahkan hafal typo-nya. Kamu dikeluarkan.',
            effects: { uang: -6 * jt, kewarasan: -12, reputasi: -15 },
            job: 'nganggur',
          },
        },
      },
      {
        label: 'Keluar kampus, narik ojol saja',
        outcome: {
          text: 'Penumpang pertamamu adalah dosen pembimbingmu. Beliau memberi bintang empat.',
          effects: { kewarasan: 6, reputasi: -6, uang: 2 * jt },
          job: 'ojol',
        },
      },
    ],
  },
  {
    id: 'loker',
    title: 'Dicari: Fresh Graduate Berpengalaman 5 Tahun',
    category: 'Karier',
    text: 'Syarat loker: usia maksimal 23, pengalaman 5 tahun, bisa desain, akuntansi, dan menyetir truk. Benefit: suasana kekeluargaan.',
    requires: { minAge: 19, maxAge: 50, jobs: ['nganggur'] },
    priority: true,
    repeatEvery: 2,
    choices: [
      {
        label: 'Lamar jujur lewat portal lowongan',
        gamble: {
          chance: 0.5,
          koneksiBonus: 0.3,
          win: {
            text: 'Diterima! Ternyata "suasana kekeluargaan" artinya semua urusan pribadi boleh dicampuri atasan.',
            effects: { kewarasan: -3, reputasi: 8 },
            job: 'karyawan',
          },
          lose: {
            text: '"Kami akan menghubungi Anda." Kalimat itu diucapkan dengan nada mantan yang bilang mau tetap berteman.',
            effects: { kewarasan: -8, uang: -1 * jt },
          },
        },
      },
      {
        label: 'Pamer ijazah sarjana yang dilaminating',
        requires: { flags: ['sarjana'] },
        gamble: {
          chance: 0.7,
          koneksiBonus: 0.2,
          win: {
            text: 'Ijazahmu dikagumi, lalu ditahan perusahaan. Setidaknya kamu diterima, bersama ijazahnya.',
            effects: { kewarasan: -2, reputasi: 10 },
            job: 'karyawan',
          },
          lose: {
            text: 'Kata HRD, jurusanmu "kurang relevan". Posisi yang dilamar: penerima tamu.',
            effects: { kewarasan: -9 },
          },
        },
      },
      {
        label: 'Telepon om yang "kenal orang dalam"',
        requires: { minStats: { koneksi: 35 } },
        outcome: {
          text: 'Wawancaranya lima menit: empat menit membahas kabar om, satu menit membahas parkir. Senin kamu masuk kerja.',
          effects: { koneksi: 6, reputasi: -3 },
          job: 'karyawan',
        },
      },
      {
        label: 'Daftar ojol sambil menunggu kabar',
        outcome: {
          text: 'Kabar itu tidak pernah datang. Orderan boba yang datang, tujuh gelas, lantai empat, tanpa lift.',
          effects: { uang: 3 * jt, kesehatan: -4 },
          job: 'ojol',
        },
      },
    ],
  },
  {
    id: 'cpns',
    title: 'Musim CPNS Telah Tiba',
    category: 'Karier',
    text: 'Ibumu mengirim tautan pendaftaran CPNS ke-47 kalinya. Pesannya cuma satu: "Demi mertuamu kelak."',
    requires: { minAge: 21, maxAge: 35, notJobs: ['pns', 'mahasiswa', 'pejabat'], notFlags: ['korbanCalo'] },
    weight: 2,
    choices: [
      {
        label: 'Belajar sungguhan dan ikut tes',
        gamble: {
          chance: 0.3,
          win: {
            text: 'LULUS! Ibumu sujud syukur, memotong kambing, dan mengganti nama kontakmu jadi "Anakku PNS".',
            effects: { kewarasan: 10, reputasi: 18, koneksi: 10 },
            job: 'pns',
          },
          lose: {
            text: 'Kamu kalah 0,5 poin dari peserta yang mengaku "nggak belajar sama sekali kok".',
            effects: { kewarasan: -8, uang: -1 * jt },
          },
        },
      },
      {
        label: 'Bayar calo yang bilang "dijamin tembus"',
        requires: { minStats: { uang: 40 * jt } },
        outcome: {
          text: 'Pria berkacamata hitam menerima amplopmu. Katanya, SK akan terbit "sebentar lagi". Fotonya di profil masih pakai watermark stok gambar.',
          effects: { uang: -40 * jt, koneksi: 3 },
          setFlags: ['korbanCalo'],
        },
      },
      {
        label: 'Bilang ke Ibu servernya down',
        outcome: {
          text: 'Untungnya servernya memang down, jadi secara teknis kamu tidak berdosa.',
          effects: { kewarasan: 4, reputasi: -4 },
        },
      },
    ],
  },
  {
    id: 'sk-palsu',
    title: 'SK Pengangkatan dari Tukang Fotokopi',
    category: 'Birokrasi',
    text: 'SK dari calo datang juga. Kop suratnya bertuliskan "Kementrian Pegawai Negri Sipil" dan stempelnya masih basah. Calonya tidak aktif sejak Selasa.',
    after: { flag: 'korbanCalo', years: 1 },
    priority: true,
    choices: [
      {
        label: 'Lapor polisi',
        gamble: {
          chance: 0.3,
          koneksiBonus: 0.5,
          win: {
            text: 'Calo tertangkap di kontrakan mertuanya. Separuh uangmu kembali, separuhnya sudah jadi motor.',
            effects: { uang: 20 * jt, kewarasan: 5, reputasi: 4 },
          },
          lose: {
            text: 'Laporanmu diterima, dicatat, distempel, lalu beristirahat dengan tenang di dalam map.',
            effects: { kewarasan: -10, uang: -1 * jt },
          },
        },
      },
      {
        label: 'Nekat masuk kantor hari Senin pakai seragam',
        outcome: {
          text: 'Kamu sempat ikut apel dan makan snack rapat sebelum satpam sadar. Videomu ditonton dua juta kali.',
          effects: { reputasi: -15, kewarasan: 4 },
          setFlags: ['viral'],
        },
      },
      {
        label: 'Ikhlaskan, pigura SK-nya buat pengingat',
        outcome: {
          text: 'Dipajang di ruang tamu. Tamu yang matanya kurang awas masih suka mengucapkan selamat.',
          effects: { kewarasan: -5, reputasi: 2 },
        },
      },
    ],
  },
  {
    id: 'bos-toxic',
    title: '"Kita Kan Keluarga"',
    category: 'Karier',
    text: 'Jumat, 17.58. Atasanmu mengirim revisi dengan pesan, "Santai aja, Senin pagi ya." Lampirannya 84 halaman.',
    requires: { jobs: ['karyawan'], maxAge: 55 },
    repeatEvery: 7,
    choices: [
      {
        label: 'Lembur demi "exposure ke manajemen"',
        outcome: {
          text: 'Manajemen akhirnya mengenalmu, sebagai orang yang selalu bisa dikirimi revisi hari Jumat.',
          effects: { uang: 8 * jt, kesehatan: -8, kewarasan: -6, koneksi: 6 },
        },
      },
      {
        label: 'Matikan HP sampai Senin',
        outcome: {
          text: 'Akhir pekan terindah dalam hidupmu. Seninnya ada undangan rapat berjudul "Ngobrol Santai".',
          effects: { kewarasan: 10, reputasi: -6 },
        },
      },
      {
        label: 'Resign dan buka usaha seblak',
        requires: { minStats: { uang: 25 * jt } },
        outcome: {
          text: 'Surat resign-mu diakhiri pantun. Seblak "Mantan Budak Korporat" resmi buka dengan promo beli dua gratis curhat.',
          effects: { uang: -25 * jt, kewarasan: 12 },
          job: 'pengusaha',
        },
      },
    ],
  },
  {
    id: 'phk',
    title: 'Efisiensi',
    category: 'Karier',
    text: 'HRD mengundangmu rapat singkat. Ada tisu di meja, dan kata "keluarga" disebut enam kali dalam dua menit.',
    requires: { jobs: ['karyawan'], minAge: 26, maxAge: 54 },
    choices: [
      {
        label: 'Terima pesangon dengan elegan',
        outcome: {
          text: 'Pesangon cair, kartu akses dicabut, dan kamu dikeluarkan dari grup kantor sebelum sempat mengetik "terima kasih semuanya".',
          effects: { uang: 45 * jt, kewarasan: -12 },
          job: 'nganggur',
        },
      },
      {
        label: 'Hubungi kenalan di jajaran direksi',
        requires: { minStats: { koneksi: 55 } },
        outcome: {
          text: 'Namamu lenyap dari daftar efisiensi dan muncul di daftar promosi. Rekan semejamu yang diefisienkan.',
          effects: { uang: 15 * jt, koneksi: -8, reputasi: -10 },
        },
      },
      {
        label: 'Pakai pesangon buat buka angkringan',
        outcome: {
          text: 'Menu andalan: Nasi Kucing PHK dan Es Teh Efisiensi. Pelanggan pertamamu adalah mantan HRD.',
          effects: { uang: 5 * jt, kewarasan: 5, reputasi: 5 },
          job: 'pengusaha',
        },
      },
    ],
  },

  // ───────────── Rantai: asmara → keluarga ─────────────
  {
    id: 'kapan-nikah',
    title: 'Lebaran: "Kapan Nikah?"',
    category: 'Keluarga',
    text: 'Baru dua gigitan ketupat, Tante Yuli sudah membuka sesi tanya jawab. Dua puluh kerabat mendadak berhenti mengunyah.',
    requires: { minAge: 22, maxAge: 45, notFlags: ['menikah', 'pacaran'] },
    weight: 2,
    repeatEvery: 4,
    choices: [
      {
        label: '"Tante kapan lunas utangnya?"',
        outcome: {
          text: 'Hening. Seorang sepupu bertepuk tangan pelan. Tante Yuli keluar dari grup keluarga, lalu masuk lagi sepuluh menit kemudian.',
          effects: { kewarasan: 10, reputasi: -10 },
        },
      },
      {
        label: 'Mau dikenalkan ke "anak teman Tante"',
        outcome: {
          text: 'Kamu datang karena sungkan, pulang sambil senyum-senyum sendiri. Ternyata dia juga benci grup keluarga.',
          effects: { kewarasan: 6, koneksi: 5, uang: -1 * jt },
          setFlags: ['pacaran'],
        },
      },
      {
        label: 'Bagi-bagi THR supaya semua lupa',
        requires: { minStats: { uang: 5 * jt } },
        outcome: {
          text: 'Pertanyaan berhenti seketika. Tujuh keponakan yang belum pernah kamu lihat ikut antre.',
          effects: { uang: -5 * jt, reputasi: 10 },
        },
      },
    ],
  },
  {
    id: 'resepsi',
    title: 'Rapat Akbar Resepsi',
    category: 'Asmara',
    text: 'Kalian ingin akad sederhana. Kedua ibu sudah menyewa gedung, organ tunggal, dan 1.500 kursi untuk tamu yang separuhnya tidak kalian kenal.',
    after: { flag: 'pacaran', years: 1 },
    requires: { notFlags: ['menikah'] },
    priority: true,
    choices: [
      {
        label: 'Pesta besar, urusan utang belakangan',
        outcome: {
          text: 'Dekorasi megah, katering ludes, dan amplop yang isinya kupon parkir ada sembilan. Warga membicarakannya sampai musim durian.',
          effects: { uang: -75 * jt, reputasi: 18, koneksi: 12, kewarasan: -5 },
          setFlags: ['menikah'],
          clearFlags: ['pacaran'],
        },
      },
      {
        label: 'Akad di KUA, makan soto bersama',
        outcome: {
          text: 'Total tamu 14 orang, total drama nol. Ibumu baru mau bicara lagi denganmu setelah hari raya berikutnya.',
          effects: { uang: -4 * jt, kewarasan: 14, reputasi: -6 },
          setFlags: ['menikah'],
          clearFlags: ['pacaran'],
        },
      },
      {
        label: 'Putus gara-gara beda selera organ tunggal',
        outcome: {
          text: 'Dia tim koplo, kamu tim campursari. Perbedaan prinsip memang tidak bisa dipaksakan.',
          effects: { kewarasan: -12 },
          clearFlags: ['pacaran'],
        },
      },
    ],
  },
  {
    id: 'mantan-nikah',
    title: 'Undangan Digital dari Mantan',
    category: 'Asmara',
    text: '"Tanpa mengurangi rasa hormat..." Mantanmu menikah. Di bagian bawah undangan sudah tersedia nomor rekening dan QRIS.',
    requires: { minAge: 22, maxAge: 40 },
    choices: [
      {
        label: 'Datang dengan kemeja batik terbaik',
        outcome: {
          text: 'Kamu tegar sampai organ tunggal memainkan lagu kalian. Rendangnya enak, asinnya entah dari bumbu atau air mata.',
          effects: { uang: -1 * jt, reputasi: 7, kewarasan: -5 },
        },
      },
      {
        label: 'Transfer Rp1 dengan berita "ikhlas"',
        outcome: {
          text: 'Biaya admin transfernya 6.500 kali lipat dari kadonya. Sangat sepadan.',
          effects: { kewarasan: 10, reputasi: -7 },
        },
      },
      {
        label: 'Datang, makan lima piring, bawa pulang sovenir',
        outcome: {
          text: 'Balas dendam terbaik adalah prasmanan. Gelas sovenir bertuliskan nama mereka kini jadi tempat sikat gigimu.',
          effects: { kewarasan: 8, kesehatan: -5 },
        },
      },
    ],
  },
  {
    id: 'kapan-anak',
    title: 'Pertanyaan Naik Level: "Sudah Isi?"',
    category: 'Keluarga',
    text: 'Belum lama menikah, pertanyaan Tante Yuli sudah dapat pembaruan versi. Kali ini beliau membawa kurma muda dan brosur bidan.',
    after: { flag: 'menikah', years: 1 },
    requires: { maxAge: 46, notFlags: ['punyaAnak'] },
    priority: true,
    choices: [
      {
        label: 'Bismillah, siap jadi orang tua',
        outcome: {
          text: 'Bayi mungil lahir. Namanya terdiri dari lima kata, dua huruf "x", dan satu tanda petik. Petugas Dukcapil menarik napas panjang.',
          effects: { uang: -12 * jt, kewarasan: 6, kesehatan: -5, reputasi: 8 },
          setFlags: ['punyaAnak'],
        },
      },
      {
        label: 'Nikmati hidup berdua dulu',
        outcome: {
          text: 'Kalian liburan ke Dieng dan tidur sampai siang. Di grup keluarga, liburan itu dibahas dalam rapat darurat.',
          effects: { uang: -5 * jt, kewarasan: 12, reputasi: -5 },
        },
      },
    ],
  },
  {
    id: 'masuk-sekolah',
    title: 'Perang Zonasi',
    category: 'Birokrasi',
    text: 'Rumahmu 900 meter dari sekolah favorit. Tetanggamu mendadak punya KK yang alamatnya di ruang guru.',
    after: { flag: 'punyaAnak', years: 6 },
    priority: true,
    choices: [
      {
        label: 'Ikut aturan, terima hasilnya',
        outcome: {
          text: 'Anakmu masuk sekolah biasa dan ternyata bahagia. Gurunya baik, kantinnya murah, dan tidak ada iuran AC.',
          effects: { kewarasan: 5, reputasi: 5 },
        },
      },
      {
        label: 'Titip lewat kenalan di dinas',
        requires: { minStats: { koneksi: 45 } },
        outcome: {
          text: 'Nama anakmu muncul di urutan pertama, di atas anak yang tinggal di seberang gerbang sekolah.',
          effects: { koneksi: -6, reputasi: -8, uang: -8 * jt, kewarasan: 4 },
        },
      },
      {
        label: 'Swasta internasional sekalian',
        requires: { minStats: { uang: 60 * jt } },
        outcome: {
          text: 'Sekarang anakmu mengoreksi pelafalanmu saat memesan "croissant". Uang gedungnya cukup untuk membangun gedung.',
          effects: { uang: -60 * jt, reputasi: 12, koneksi: 12 },
        },
      },
    ],
  },
  {
    id: 'study-tour',
    title: 'Iuran Sukarela yang Wajib',
    category: 'Duit',
    text: 'Study tour anakmu ke Bali bersifat "sukarela". Nama yang tidak ikut akan dibacakan saat upacara, juga secara sukarela.',
    after: { flag: 'punyaAnak', years: 11 },
    choices: [
      {
        label: 'Bayar lunas',
        outcome: {
          text: 'Oleh-olehnya: satu gantungan kunci, pai susu yang sudah penyok, dan cucian tiga koper.',
          effects: { uang: -6 * jt, reputasi: 5 },
        },
      },
      {
        label: 'Protes di grup wali murid',
        outcome: {
          text: 'Di grup, semua diam. Di chat pribadi, 23 orang berterima kasih karena kamu berani. Tetap tidak ada yang bicara di grup.',
          effects: { reputasi: 6, koneksi: -5, kewarasan: -5 },
        },
      },
    ],
  },

  // ───────────── Rantai: pinjol, slot, piutang ─────────────
  {
    id: 'pinjam-ktp',
    title: 'Pinjam KTP Sebentar, Bestie',
    category: 'Duit',
    text: 'Teman SMA yang sudah sembilan tahun tidak menyapa tiba-tiba akrab. Dia butuh foto KTP-mu, sekalian swafoto sambil memegangnya. "Buat arisan."',
    requires: { minAge: 19, maxAge: 50, notFlags: ['ktpDipinjam', 'pinjol'] },
    choices: [
      {
        label: 'Kasih saja, namanya juga teman',
        outcome: {
          text: '"Makasih ya, kamu memang paling baik." Kalimat itu akan kamu ingat untuk waktu yang lama.',
          effects: { koneksi: 5, reputasi: 2 },
          setFlags: ['ktpDipinjam'],
        },
      },
      {
        label: 'Kirim foto KTP kucingmu',
        outcome: {
          text: 'NIK: meong. Agama: ikan. Dia langsung memblokirmu, yang berarti dugaanmu benar.',
          effects: { kewarasan: 8 },
        },
      },
    ],
  },
  {
    id: 'pinjol-menagih',
    title: 'Halo, Dengan Saudara {nama}?',
    category: 'Duit',
    text: 'Penagih pinjol menelepon kamu, ibumu, ketua RT, dan tukang galon langgananmu. Ada utang atas namamu untuk "arisan" yang tidak pernah kamu ikuti.',
    after: { flag: 'ktpDipinjam', years: 1 },
    priority: true,
    choices: [
      {
        label: 'Lapor ke OJK dan polisi, bawa semua bukti',
        gamble: {
          chance: 0.5,
          koneksiBonus: 0.35,
          win: {
            text: 'Aplikasinya ternyata ilegal dan akhirnya diblokir. Seminggu kemudian muncul lagi dengan nama baru, tapi utangmu sudah hangus.',
            effects: { kewarasan: 5, reputasi: 5 },
            clearFlags: ['ktpDipinjam'],
          },
          lose: {
            text: 'Kamu diminta melampirkan fotokopi KTP. Kamu tertawa sampai menangis. Cicilannya tetap jalan.',
            effects: { kewarasan: -12 },
            setFlags: ['pinjol'],
            clearFlags: ['ktpDipinjam'],
          },
        },
      },
      {
        label: 'Lunasi biar tenang',
        requires: { minStats: { uang: 18 * jt } },
        outcome: {
          text: 'Lunas. Temanmu mengunggah foto liburan di Labuan Bajo dengan takarir "rezeki anak saleh".',
          effects: { uang: -18 * jt, kewarasan: -5 },
          clearFlags: ['ktpDipinjam'],
        },
      },
      {
        label: 'Tutup lubang pakai pinjol lain',
        outcome: {
          text: 'Selamat, sekarang ada dua penagih, dan mereka saling kenal. Bahkan satu kos.',
          effects: { uang: 5 * jt, kewarasan: -10, reputasi: -6 },
          setFlags: ['pinjol'],
          clearFlags: ['ktpDipinjam'],
        },
      },
    ],
  },
  {
    id: 'galbay',
    title: 'Fotomu Diedit Jadi Poster Buronan',
    category: 'Duit',
    text: 'Bunga pinjol sudah beranak cucu. Hari ini fotomu tersebar ke seluruh kontak dengan tulisan "DICARI", lengkap dengan font Comic Sans.',
    after: { flag: 'pinjol', years: 2 },
    repeatEvery: 3,
    priority: true,
    choices: [
      {
        label: 'Lunasi sampai tuntas',
        requires: { minStats: { uang: 35 * jt } },
        outcome: {
          text: 'Kamu menghapus aplikasinya dengan khidmat seperti menurunkan bendera setengah tiang.',
          effects: { uang: -35 * jt, kewarasan: 15 },
          clearFlags: ['pinjol'],
        },
      },
      {
        label: 'Minta bantuan LBH untuk restrukturisasi',
        outcome: {
          text: 'Pengacaranya sabar dan tegas. Bunga tidak masuk akalnya dicoret, sisanya bisa dicicil manusiawi sampai selesai.',
          effects: { uang: -15 * jt, kewarasan: 5, reputasi: -5 },
          clearFlags: ['pinjol'],
        },
      },
      {
        label: 'Ganti nomor, pindah kos, pelihara kumis',
        outcome: {
          text: 'Penagih menemukanmu dalam dua hari. Katanya, kumisnya bagus.',
          effects: { uang: -4 * jt, kewarasan: -10, reputasi: -10 },
        },
      },
    ],
  },
  {
    id: 'slot',
    title: 'Situs Gacor Hari Ini',
    category: 'Internet',
    text: 'Komentar di video ceramah berbunyi: "Modal goceng jadi motor, makasih admin!" Akunnya dibuat kemarin dan fotonya aktor Korea.',
    requires: { minAge: 20, maxAge: 55, notFlags: ['slot'] },
    choices: [
      {
        label: 'Laporkan dan lanjut nonton ceramah',
        outcome: {
          text: 'Laporanmu dibalas: "Tidak melanggar pedoman komunitas." Setidaknya dompetmu selamat.',
          effects: { kewarasan: 3, reputasi: 2 },
        },
      },
      {
        label: 'Coba goceng saja, penasaran',
        outcome: {
          text: 'Menang di putaran pertama. Persis itulah cara jebakannya bekerja.',
          effects: { uang: 1 * jt, kewarasan: 3 },
          setFlags: ['slot'],
        },
      },
    ],
  },
  {
    id: 'slot-kecanduan',
    title: 'Sekali Lagi, Habis Itu Berhenti',
    category: 'Duit',
    text: 'Sudah 214 kali kamu bilang "sekali lagi". Motor tergadai, dan kamu mulai membaca pola kemenangan dari gerakan cicak.',
    after: { flag: 'slot', years: 1 },
    repeatEvery: 2,
    priority: true,
    choices: [
      {
        label: 'Mengaku ke keluarga dan ikut konseling',
        outcome: {
          text: 'Berat, malu, tapi lega. Ibumu memegang kartu ATM-mu dan memberi uang jajan harian seperti zaman SD.',
          effects: { kewarasan: 10, reputasi: -6, uang: -5 * jt },
          clearFlags: ['slot'],
        },
      },
      {
        label: 'All in, pasti balik modal',
        gamble: {
          chance: 0.05,
          win: {
            text: 'Menang besar! Situsnya langsung "maintenance". Yang bisa ditarik cuma sebagian, dan besoknya kamu main lagi.',
            effects: { uang: 20 * jt, kewarasan: -5 },
          },
          lose: {
            text: 'Rungkad. Bandar membeli kapal pesiar dan kamu ikut menyumbang jangkarnya.',
            effects: { uang: -40 * jt, kewarasan: -18, reputasi: -10 },
          },
        },
      },
    ],
  },
  {
    id: 'pinjam-seratus',
    title: 'Pinjam Dulu Seratus',
    category: 'Duit',
    text: 'Sahabatmu datang dengan mata berkaca-kaca. Butuh uang darurat, janjinya diganti tanggal 1. Tahunnya tidak disebutkan.',
    requires: { minAge: 21, maxAge: 60, notFlags: ['piutangTeman'], minStats: { uang: 10 * jt } },
    choices: [
      {
        label: 'Pinjamkan, kasihan',
        outcome: {
          text: 'Dia memelukmu dan bersumpah atas nama ibunya, neneknya, dan akun gimnya.',
          effects: { uang: -10 * jt, reputasi: 6, koneksi: 5 },
          setFlags: ['piutangTeman'],
        },
      },
      {
        label: 'Kasih sedikit, anggap sedekah',
        outcome: {
          text: 'Uang keluar, harapan nol, hati tenang. Inilah investasi dengan profil risiko terbaik di Indonesia.',
          effects: { uang: -1 * jt, kewarasan: 5, reputasi: 2 },
        },
      },
      {
        label: '"Aduh, aku juga lagi butuh"',
        outcome: {
          text: 'Kalian lalu berlomba cerita siapa yang lebih miskin. Kamu menang tipis lewat adu saldo.',
          effects: { koneksi: -5, kewarasan: 2 },
        },
      },
    ],
  },
  {
    id: 'tagih-utang',
    title: 'Yang Utang Lebih Galak',
    category: 'Duit',
    text: 'Sahabat yang meminjam uangmu baru membeli motor NMAX. Saat ditagih, dia menjawab, "Kamu kok perhitungan banget sih sama teman?"',
    after: { flag: 'piutangTeman', years: 2 },
    priority: true,
    choices: [
      {
        label: 'Tagih lewat kolom komentar Instagram',
        gamble: {
          chance: 0.6,
          win: {
            text: 'Uang kembali dalam empat menit, disertai status galau sebelas slide tentang teman yang berubah.',
            effects: { uang: 10 * jt, koneksi: -6, kewarasan: 8 },
            clearFlags: ['piutangTeman'],
          },
          lose: {
            text: 'Dia membuat video klarifikasi sambil menangis. Entah bagaimana, sekarang kamu tokoh jahatnya.',
            effects: { reputasi: -12, kewarasan: -8 },
            clearFlags: ['piutangTeman'],
          },
        },
      },
      {
        label: 'Ikhlaskan, tagih di akhirat',
        outcome: {
          text: 'Kamu mencatatnya rapi di buku, lengkap dengan nomor halaman, untuk keperluan padang mahsyar.',
          effects: { kewarasan: -3, reputasi: 5 },
          clearFlags: ['piutangTeman'],
        },
      },
    ],
  },

  // ───────────── Rantai: rumah ─────────────
  {
    id: 'kpr',
    title: 'Cuma 5 Menit dari Gerbang Tol',
    category: 'Duit',
    text: 'Brosur perumahan menjanjikan "5 menit ke tol". Catatan kaki berukuran semut menambahkan: dengan helikopter, tanpa angin.',
    requires: { minAge: 25, maxAge: 45, notFlags: ['kpr'], notJobs: ['nganggur', 'mahasiswa'] },
    weight: 2,
    choices: [
      {
        label: 'Ambil KPR 15 tahun',
        requires: { minStats: { uang: 35 * jt } },
        outcome: {
          text: 'Akad kredit selesai! Rumah itu milikmu, tepatnya bagian teras dan setengah kamar mandi. Sisanya milik bank.',
          effects: { uang: -35 * jt, reputasi: 12, kewarasan: 4 },
          setFlags: ['kpr'],
        },
      },
      {
        label: 'Ngontrak saja sampai kiamat',
        outcome: {
          text: 'Bebas pindah kapan saja, terutama saat pemilik kontrakan bilang, "Anak saya mau menempati."',
          effects: { kewarasan: 3, reputasi: -3 },
        },
      },
    ],
  },
  {
    id: 'rumah-banjir',
    title: 'Fasilitas Tambahan: Kolam Renang Musiman',
    category: 'Tetangga',
    text: 'Hujan dua jam, ruang tamumu jadi akuarium. Pihak pengembang menyebutnya "genangan estetik" dan menyarankan memelihara lele.',
    after: { flag: 'kpr', years: 2 },
    priority: true,
    choices: [
      {
        label: 'Renovasi, tinggikan lantai',
        outcome: {
          text: 'Lantaimu kini lebih tinggi dari jalan. Dua bulan kemudian jalannya ditinggikan juga.',
          effects: { uang: -25 * jt, kesehatan: -3, kewarasan: 3 },
        },
      },
      {
        label: 'Turuti saran: ternak lele',
        outcome: {
          text: 'Pecel lele "Genangan Berkah" laris manis. Bencana jadi UMKM, sungguh resiliensi khas kita.',
          effects: { uang: 12 * jt, kesehatan: -6, reputasi: 8 },
        },
      },
      {
        label: 'Demo bareng warga ke kantor pengembang',
        outcome: {
          text: 'Kantornya sudah jadi toko boba. Kalian tetap berorasi, lalu pulang membawa boba.',
          effects: { reputasi: 7, koneksi: 8, kewarasan: -5 },
        },
      },
    ],
  },
  {
    id: 'kpr-lunas',
    title: 'Sertifikat Akhirnya Pulang',
    category: 'Duit',
    text: 'Lima belas tahun mencicil dan hari ini lunas. Petugas bank menjabat tanganmu dan bertanya apakah berminat menggadaikannya lagi.',
    after: { flag: 'kpr', years: 15 },
    repeatEvery: 15,
    priority: true,
    choices: [
      {
        label: 'Peluk sertifikatnya, adakan syukuran',
        outcome: {
          text: 'Tumpeng dipotong. Kamu berdiri di tengah ruangan dan berteriak, "INI LANTAI SAYA!"',
          effects: { uang: -4 * jt, kewarasan: 20, reputasi: 10 },
          clearFlags: ['kpr'],
        },
      },
      {
        label: 'Gadaikan lagi buat modal usaha',
        gamble: {
          chance: 0.45,
          win: {
            text: 'Usahamu jalan dan gadainya tertutup. Petugas bank sekarang memanggilmu "Bos".',
            effects: { uang: 150 * jt, reputasi: 8 },
            clearFlags: ['kpr'],
          },
          lose: {
            text: 'Kafe tanamanmu layu bersama tanamannya. Cicilan dimulai lagi dari bab pertama.',
            effects: { uang: -40 * jt, kewarasan: -15 },
            // Menghitung ulang masa cicilan dari nol.
            setFlags: ['kpr'],
          },
        },
      },
    ],
  },

  // ───────────── Rantai: MLM ─────────────
  {
    id: 'mlm',
    title: 'Ngopi Yuk, Ada Peluang Bagus',
    category: 'Duit',
    text: 'Kenalan lama mengajak ngopi. Lima menit kemudian dia menggambar lingkaran di atas tisu dan bertanya, "Kamu mau begini-begini aja?"',
    requires: { minAge: 20, maxAge: 55, notFlags: ['downlineMlm'] },
    choices: [
      {
        label: 'Gabung, demi kapal pesiar',
        outcome: {
          text: 'Kamu resmi jadi Diamond Executive Partner dengan 40 botol jus manggis dan nol pembeli.',
          effects: { uang: -12 * jt, koneksi: 8, reputasi: -6 },
          setFlags: ['downlineMlm'],
        },
      },
      {
        label: 'Balas prospek dia ikut asuransi',
        outcome: {
          text: 'Dua predator puncak saling menatap. Barista menghentikan mesin kopi untuk menyaksikan.',
          effects: { kewarasan: 9, koneksi: 3 },
        },
      },
    ],
  },
  {
    id: 'mlm-runtuh',
    title: 'Upline-mu Sudah di Luar Negeri',
    category: 'Duit',
    text: 'Kantor pusat MLM-mu disegel. Upline tidak aktif, downline-mu lima belas orang, semuanya keluarga sendiri, dan lebaran tinggal seminggu.',
    after: { flag: 'downlineMlm', years: 2 },
    priority: true,
    choices: [
      {
        label: 'Ganti rugi keluarga satu per satu',
        outcome: {
          text: 'Mahal, tapi kamu masih boleh duduk di dekat toples nastar.',
          effects: { uang: -20 * jt, reputasi: 10, kewarasan: -3 },
          clearFlags: ['downlineMlm'],
        },
      },
      {
        label: 'Lebaran "lembur" tahun ini',
        outcome: {
          text: 'Kamu mengirim stiker ketupat dari balik gorden. Bude mengirim balik foto tanda terima.',
          effects: { reputasi: -15, koneksi: -8, kewarasan: -6 },
          clearFlags: ['downlineMlm'],
        },
      },
    ],
  },

  // ───────────── Rantai: viral ─────────────
  {
    id: 'viral',
    title: 'Nggak Sengaja Viral',
    category: 'Internet',
    text: 'Seseorang merekammu berdebat dengan tukang parkir yang muncul tepat saat kamu mau pergi. Audionya sudah dipakai 300 ribu video.',
    requires: { minAge: 19, maxAge: 60, notFlags: ['viral'] },
    choices: [
      {
        label: 'Manfaatkan: jadi konten kreator',
        requires: { notJobs: ['mahasiswa', 'pejabat', 'pns'] },
        outcome: {
          text: 'Kamu membuka setiap video dengan "Halo guys balik lagi", termasuk video pertama.',
          effects: { uang: 5 * jt, reputasi: 6, kewarasan: -4 },
          setFlags: ['viral'],
          job: 'kreator',
        },
      },
      {
        label: 'Jual kaus bergambar wajah sendiri',
        outcome: {
          text: 'Laku 800 potong. Tukang parkirnya menuntut royalti, dua ribu per kaus.',
          effects: { uang: 14 * jt, reputasi: 3 },
          setFlags: ['viral'],
        },
      },
      {
        label: 'Diam sampai internet lupa',
        outcome: {
          text: 'Internet lupa dalam empat hari karena ada pejabat salah ucap. Terima kasih, Pak.',
          effects: { kewarasan: 5 },
        },
      },
    ],
  },
  {
    id: 'klarifikasi',
    title: 'Jejak Digital Itu Kejam',
    category: 'Internet',
    text: 'Netizen menemukan cuitanmu tahun 2012: "Bakso lebih enak dari rendang." Tagar #BoikotKamu menempati puncak trending.',
    after: { flag: 'viral', years: 1 },
    priority: true,
    choices: [
      {
        label: 'Video klarifikasi, hoodie hitam, tanpa riasan',
        gamble: {
          chance: 0.55,
          win: {
            text: 'Air matamu keluar di detik yang tepat. Netizen memaafkan dan pindah ke target berikutnya.',
            effects: { reputasi: 10, kewarasan: -3 },
          },
          lose: {
            text: 'Di pantulan jendela terlihat teks "MENANGIS DI SINI". Videomu kini materi kuliah komunikasi krisis.',
            effects: { reputasi: -20, kewarasan: -10 },
          },
        },
      },
      {
        label: 'Tetap pada pendirian: bakso',
        outcome: {
          text: 'Kamu kehilangan separuh pengikut, tapi asosiasi tukang bakso memberimu kartu makan seumur hidup.',
          effects: { reputasi: -8, kewarasan: 10, koneksi: 8, kesehatan: -2 },
        },
      },
    ],
  },

  // ───────────── Rantai: politik ─────────────
  {
    id: 'nyaleg',
    title: 'Tawaran Nyaleg',
    category: 'Politik',
    text: 'Sebuah partai butuh nama untuk nomor urut 7. Kriterianya ketat: punya jas, punya KTP, dan pernah berfoto dengan petani.',
    requires: { minAge: 32, maxAge: 58, notJobs: ['mahasiswa', 'pejabat'], minStats: { reputasi: 50 } },
    choices: [
      {
        label: 'Gas! Pasang baliho di setiap pohon',
        requires: { minStats: { uang: 80 * jt } },
        outcome: {
          text: 'Wajahmu tersenyum di 400 titik, sebagian besar menutupi rambu lalu lintas. Slogan: "Dari Kita, Oleh Kita, Kita Lihat Nanti".',
          effects: { uang: -80 * jt, koneksi: 15 },
          setFlags: ['nyaleg'],
        },
      },
      {
        label: 'Jadi tim sukses saja',
        outcome: {
          text: 'Kamu pulang membawa 60 kaus kampanye. Persediaan kain lap aman sampai cucu.',
          effects: { uang: 10 * jt, koneksi: 10, reputasi: -4 },
        },
      },
      {
        label: 'Tolak, masih sayang nama baik',
        outcome: {
          text: 'Ibumu lega. Bapakmu kecewa, beliau sudah terlanjur minta dibuatkan jalan ke sawah.',
          effects: { kewarasan: 6, reputasi: 4 },
        },
      },
    ],
  },
  {
    id: 'hasil-pemilu',
    title: 'Malam Penghitungan Suara',
    category: 'Politik',
    text: 'Seluruh kampung menerima amplop dan berjanji memilihmu. Di TPS depan rumahmu sendiri, kamu memperoleh dua suara, dan salah satunya suaramu.',
    after: { flag: 'nyaleg', years: 1 },
    priority: true,
    choices: [
      {
        label: 'Tunggu rekapitulasi dengan berdoa',
        gamble: {
          chance: 0.25,
          koneksiBonus: 0.45,
          win: {
            text: 'Suara dari dapil sebelah menyelamatkanmu. Kamu dilantik! Teman SD yang tidak kamu kenal mulai berdatangan.',
            effects: { reputasi: 10, koneksi: 20, kewarasan: 5 },
            clearFlags: ['nyaleg'],
            job: 'pejabat',
          },
          lose: {
            text: 'Kalah. Kamu sempat mempertimbangkan menarik kembali karpet musala, tapi urung karena masih ada yang salat.',
            effects: { kewarasan: -18, reputasi: -5 },
            clearFlags: ['nyaleg'],
          },
        },
      },
      {
        label: 'Akui kalah, traktir warga bakso',
        outcome: {
          text: 'Warga terharu. "Harusnya kemarin kami pilih kamu," kata mereka, sambil menambah pentol.',
          effects: { uang: -3 * jt, reputasi: 14, kewarasan: -4 },
          clearFlags: ['nyaleg'],
        },
      },
    ],
  },
  {
    id: 'amplop',
    title: 'Amplop Cokelat di Bawah Meja',
    category: 'Politik',
    text: 'Seorang kontraktor menitipkan "oleh-oleh dari kampung". Oleh-olehnya tebal, bergambar proklamator, dan nomor serinya berurutan.',
    requires: { jobs: ['pejabat'], notFlags: ['terimaAmplop', 'bersih'] },
    priority: true,
    choices: [
      {
        label: 'Terima, namanya juga rezeki',
        outcome: {
          text: 'Jembatannya jadi dalam sebulan dan rubuh dalam dua bulan. Rumahmu sekarang punya lift.',
          effects: { uang: 400 * jt, koneksi: 15, kewarasan: -8 },
          setFlags: ['terimaAmplop'],
        },
      },
      {
        label: 'Tolak dan laporkan',
        outcome: {
          text: 'Rekan-rekanmu menatap seolah kamu melepas sepatu di ruang sidang. Rakyat menulis lagu dangdut tentangmu.',
          effects: { reputasi: 25, koneksi: -20, kewarasan: 8 },
          setFlags: ['bersih'],
        },
      },
    ],
  },
  {
    id: 'ott',
    title: 'Ketukan Pintu Jam Empat Pagi',
    category: 'Politik',
    text: 'Di depan rumah ada belasan orang berrompi. Mereka bukan kurir COD. Koper di bawah tempat tidurmu terasa makin berat.',
    after: { flag: 'terimaAmplop', years: 2 },
    priority: true,
    choices: [
      {
        label: 'Mendadak sakit dan pakai kursi roda',
        gamble: {
          chance: 0.2,
          koneksiBonus: 0.4,
          win: {
            text: 'Kasusmu "didalami" begitu dalam sampai tidak ada yang bisa menemukannya lagi. Kamu mundur demi alasan keluarga.',
            effects: { uang: -200 * jt, reputasi: -25, koneksi: -20, kewarasan: -10 },
            clearFlags: ['terimaAmplop'],
            job: 'pengusaha',
          },
          lose: {
            text: 'Dokter menyatakan kamu lebih sehat dari penyidiknya. Kursi rodanya ikut disita sebagai barang bukti.',
            effects: { reputasi: -60 },
            ending: 'rompi',
          },
        },
      },
      {
        label: 'Akui semuanya, kembalikan uangnya',
        outcome: {
          text: 'Hukumanmu ringan dan kamu keluar sebagai orang yang berbeda. Sekarang kamu berjualan pecel dan tidak pernah menerima kembalian lebih.',
          effects: { uang: -400 * jt, reputasi: -20, koneksi: -30, kewarasan: 5 },
          clearFlags: ['terimaAmplop'],
          job: 'pengusaha',
        },
      },
    ],
  },

  // ───────────── Kesehatan ─────────────
  {
    id: 'bpjs',
    title: 'Antrean BPJS Nomor 478',
    category: 'Birokrasi',
    text: 'Kamu datang jam lima subuh dan dapat nomor 478. Petugas meminta rujukan, fotokopi rujukan, dan rujukan untuk fotokopinya.',
    requires: { minAge: 20, notFlags: ['bpjsAktif'] },
    weight: 2,
    choices: [
      {
        label: 'Sabar mengantre dan urus sampai aktif',
        outcome: {
          text: 'Selesai menjelang magrib. Kamu keluar dengan kartu aktif, tiga teman baru, dan resep urap dari ibu nomor 477.',
          effects: { kewarasan: -5, kesehatan: 10, koneksi: 4 },
          setFlags: ['bpjsAktif'],
        },
      },
      {
        label: 'Pulang, minum tolak angin',
        outcome: {
          text: 'Secara medis tidak jelas, secara budaya sembuh.',
          effects: { kesehatan: 2, kewarasan: 3 },
        },
      },
    ],
  },
  {
    id: 'cek-kolesterol',
    title: 'Hasil Lab Lebih Tinggi dari IPK',
    category: 'Kesehatan',
    text: 'Kolesterolmu 310. Dokter menatap hasil lab, lalu menatap gorengan di tanganmu.',
    requires: { minAge: 35, notFlags: ['kolesterol'] },
    weight: 2,
    choices: [
      {
        label: 'Tobat: jalan pagi dan makan sayur',
        outcome: {
          text: 'Setiap pagi kamu berjalan 3 km, lalu berhenti di tukang bubur di kilometer 1. Prosesnya bertahap.',
          effects: { kesehatan: 16, kewarasan: -3 },
        },
      },
      {
        label: 'Jus seledri dari grup WhatsApp',
        outcome: {
          text: 'Pesannya berakhir dengan "sebarkan ke 10 orang". Kamu menyebarkan. Kolesterolnya tetap.',
          effects: { kesehatan: -3, kewarasan: 3 },
          setFlags: ['kolesterol'],
        },
      },
      {
        label: 'Ganti dokter sampai hasilnya cocok',
        outcome: {
          text: 'Dokter keempat akhirnya bilang kamu sehat. Beliau dokter hewan.',
          effects: { uang: -2 * jt, kewarasan: 5, kesehatan: -5 },
          setFlags: ['kolesterol'],
        },
      },
    ],
  },
  {
    id: 'masuk-rs',
    title: 'Angin Duduk Bukan Sekadar Angin',
    category: 'Kesehatan',
    text: 'Kolesterol yang dulu kamu abaikan menagih janji. Keluarga berdebat: IGD dulu atau kerokan dulu?',
    after: { flag: 'kolesterol', years: 3 },
    priority: true,
    choices: [
      {
        label: 'IGD, pakai BPJS yang sudah aktif',
        requires: { flags: ['bpjsAktif'] },
        outcome: {
          text: 'Kamar kelas tiga berisi enam orang dan enam puluh penjenguk, tapi kamu selamat dan tagihannya nol. Sabar mengantre dulu ternyata terbayar.',
          effects: { kesehatan: 10, kewarasan: -3 },
          clearFlags: ['kolesterol'],
        },
      },
      {
        label: 'IGD, bayar sendiri',
        outcome: {
          text: 'Kamu selamat. Lalu kasir menyerahkan tagihan dan kamu nyaris butuh IGD lagi.',
          effects: { uang: -45 * jt, kesehatan: 8, kewarasan: -5 },
          clearFlags: ['kolesterol'],
        },
      },
      {
        label: 'Kerokan sampai motif batik',
        outcome: {
          text: 'Punggungmu indah seperti megamendung. Jantungmu tidak terkesan.',
          effects: { kesehatan: -25, kewarasan: 3 },
          clearFlags: ['kolesterol'],
        },
      },
    ],
  },

  // ───────────── Kehidupan sehari-hari (bisa berulang) ─────────────
  {
    id: 'sound-horeg',
    title: 'Sound Horeg Lewat Depan Rumah',
    category: 'Tetangga',
    text: 'Tiga truk berisi pengeras suara setinggi rumah melintas. Genteng rontok, kaca bergetar, dan ginjalmu ikut remix.',
    repeatEvery: 9,
    choices: [
      {
        label: 'Ikut joget, sudah telanjur',
        outcome: {
          text: 'Kamu berjoget tiga jam dan dilantik jadi panitia tahun depan. Telingamu berdenging dalam nada minor.',
          effects: { kewarasan: 10, kesehatan: -6, koneksi: 5 },
        },
      },
      {
        label: 'Tegur panitianya',
        outcome: {
          text: '"APA? NGGAK KEDENGERAN!" Percakapan berlangsung 40 menit dengan hasil yang sama.',
          effects: { kewarasan: -7, reputasi: -4 },
        },
      },
      {
        label: 'Jualan es teh di pinggir jalan',
        outcome: {
          text: 'Laris 600 gelas. Kapitalisme menang satu kosong atas gendang telinga.',
          effects: { uang: 4 * jt, kesehatan: -4 },
        },
      },
    ],
  },
  {
    id: 'parkir-gaib',
    title: 'Tukang Parkir Gaib',
    category: 'Tetangga',
    text: 'Saat datang tidak ada siapa-siapa. Saat pulang, peluit berbunyi dari dimensi lain dan seseorang memegang spionmu.',
    repeatEvery: 8,
    choices: [
      {
        label: 'Bayar, demi keselamatan jok',
        outcome: {
          text: 'Dia mengucapkan "terus, terus, kiri" padahal kamu naik motor. Lalu menghilang bersama kabut.',
          effects: { uang: -0.1 * jt, kewarasan: -2, reputasi: 2 },
        },
      },
      {
        label: 'Minta karcis resmi',
        outcome: {
          text: 'Dia menyobek kertas bungkus gorengan dan menandatanganinya. Secara hukum cukup meyakinkan.',
          effects: { kewarasan: 6, reputasi: -2 },
        },
      },
      {
        label: 'Berguru, ikut buka lapak parkir',
        outcome: {
          text: 'Setahun nyambi, penghasilannya mengalahkan manajer bank. Kamu sekarang paham kenapa ilmunya dirahasiakan.',
          effects: { uang: 12 * jt, kesehatan: -4, koneksi: 8, reputasi: -9 },
        },
      },
    ],
  },
  {
    id: 'fotokopi-ktp',
    title: 'e-KTP Tapi Tetap Difotokopi',
    category: 'Birokrasi',
    text: 'Kantor kelurahan meminta 6 lembar fotokopi kartu elektronikmu. Loket fotokopi tutup, yang jaga sedang mengurus KTP.',
    repeatEvery: 10,
    choices: [
      {
        label: 'Ikuti prosedur dengan tabah',
        outcome: {
          text: 'Tiga hari, lima loket, satu tanda tangan. Kamu kini hafal semua nama pegawai dan zodiak mereka.',
          effects: { kewarasan: -6, koneksi: 7 },
        },
      },
      {
        label: 'Titip "uang rokok"',
        outcome: {
          text: 'Selesai dalam sepuluh menit. Petugasnya bahkan tidak merokok.',
          effects: { uang: -1 * jt, kewarasan: 3, reputasi: -4 },
        },
      },
      {
        label: 'Sebut nama Pak Camat',
        requires: { minStats: { koneksi: 40 } },
        outcome: {
          text: 'Kursi ditarikkan, teh dihidangkan, berkas diantar ke rumah. Kamu tidak pernah bertemu Pak Camat.',
          effects: { kewarasan: 6, koneksi: 3, reputasi: -2 },
        },
      },
    ],
  },
  {
    id: 'grup-keluarga',
    title: 'Hoaks di Grup "Kel. Besar Sejahtera"',
    category: 'Keluarga',
    text: 'Pakde membagikan info bahwa mi instan campur cokelat bisa menghapus utang negara. Sudah 14 kerabat mencobanya.',
    repeatEvery: 9,
    choices: [
      {
        label: 'Luruskan dengan tautan cek fakta',
        outcome: {
          text: 'Pakde membalas, "Anak sekarang kebanyakan sekolah," lalu mengirim stiker bunga mawar.',
          effects: { kewarasan: -6, reputasi: 5 },
        },
      },
      {
        label: 'Balas "Masyaallah, izin share Pakde"',
        outcome: {
          text: 'Kamu jadi keponakan favorit dan dikirimi rambutan sekarung.',
          effects: { koneksi: 7, kewarasan: -2, kesehatan: 2 },
        },
      },
      {
        label: 'Arsipkan grup, bisukan selamanya',
        outcome: {
          text: 'Hening. Burung berkicau. Kamu baru tahu ada sepupu menikah setelah anaknya berumur dua tahun.',
          effects: { kewarasan: 11, koneksi: -6 },
        },
      },
    ],
  },
  {
    id: 'mudik',
    title: 'Mudik 27 Jam',
    category: 'Keluarga',
    text: 'Aplikasi peta menampilkan jalur berwarna merah, lalu merah tua, lalu warna yang belum punya nama.',
    repeatEvery: 7,
    choices: [
      {
        label: 'Terjang, demi opor Ibu',
        outcome: {
          text: 'Kamu tiba saat opor tinggal kuahnya. Tapi pelukan Ibu masih penuh, dan itu sudah cukup.',
          effects: { uang: -4 * jt, kesehatan: -5, kewarasan: 12, reputasi: 5 },
        },
      },
      {
        label: 'Video call saja, sinyal seadanya',
        outcome: {
          text: 'Yang terlihat selama satu jam hanya dahi Bapak. Tetap terharu.',
          effects: { kewarasan: -4, uang: 1 * jt },
        },
      },
    ],
  },
  {
    id: 'kucing-oren',
    title: 'Invasi Kucing Oren',
    category: 'Tetangga',
    text: 'Seekor kucing oren masuk, memecahkan dua gelas, memakan ikanmu, lalu tidur di atas setrikaan seperti pemilik rumah.',
    requires: { notFlags: ['kucingOren'] },
    choices: [
      {
        label: 'Pasrah, dia bos sekarang',
        outcome: {
          text: 'Namanya Pak Bambang. Kamu hanya staf. Anehnya, kamu belum pernah sebahagia ini.',
          effects: { kewarasan: 15, uang: -1 * jt },
          setFlags: ['kucingOren'],
        },
      },
      {
        label: 'Usir dengan sapu',
        outcome: {
          text: 'Dia kembali membawa empat temannya. Kalian menandatangani gencatan senjata.',
          effects: { kewarasan: -5, kesehatan: -3 },
        },
      },
    ],
  },
  {
    id: 'reuni',
    title: 'Reuni Akbar, Ajang Pamer Akbar',
    category: 'Keluarga',
    text: 'Reuni SMA. Parkirannya penuh mobil sewaan harian dan semua orang mengaku "cuma usaha kecil-kecilan".',
    requires: { minAge: 28 },
    repeatEvery: 12,
    choices: [
      {
        label: 'Sewa mobil mewah, sebar kartu nama',
        outcome: {
          text: 'Kontakmu bertambah 60 orang. Di parkiran kamu bertemu teman lain di antrean pengembalian mobil sewaan.',
          effects: { uang: -5 * jt, koneksi: 15, reputasi: 5, kewarasan: -3 },
        },
      },
      {
        label: 'Datang apa adanya, naik motor',
        outcome: {
          text: 'Yang benar-benar teman tetap duduk di sebelahmu. Jumlahnya tiga, dan tiga itu banyak.',
          effects: { kewarasan: 10, koneksi: 4 },
        },
      },
    ],
  },
  {
    id: 'cod',
    title: 'Paket COD Misterius',
    category: 'Internet',
    text: 'Kurir mengantar paket COD yang tidak pernah kamu pesan. Tetangga sudah berkumpul dan mulai menebak isinya.',
    repeatEvery: 10,
    choices: [
      {
        label: 'Bayar saja, penasaran',
        gamble: {
          chance: 0.35,
          win: {
            text: 'Isinya HP baru! Pengirimnya salah alamat dan terlalu malu untuk memintanya kembali.',
            effects: { uang: 4 * jt, kewarasan: 6 },
          },
          lose: {
            text: 'Isinya batu bata dibungkus koran 1998. Korannya ternyata menarik juga dibaca.',
            effects: { uang: -1 * jt, kewarasan: -4 },
          },
        },
      },
      {
        label: 'Tolak baik-baik, kasih kurirnya minum',
        outcome: {
          text: 'Kurirnya terharu. Sejak itu paketmu tidak pernah lagi dilempar dari pagar.',
          effects: { reputasi: 7, koneksi: 4 },
        },
      },
    ],
  },
  {
    id: 'ronda',
    title: 'Jadwal Ronda Malam',
    category: 'Tetangga',
    text: 'Pak RT mengumumkan giliran rondamu. Agendanya: keliling 10 menit, main gaple 5 jam, gosip tanpa batas.',
    requires: { minAge: 23 },
    repeatEvery: 6,
    weight: 1.5,
    choices: [
      {
        label: 'Ikut penuh sampai subuh',
        outcome: {
          text: 'Tidak ada maling, tapi ada tiga rahasia rumah tangga dan satu lowongan proyek yang bocor malam itu.',
          effects: { koneksi: 10, reputasi: 6, kesehatan: -4 },
        },
      },
      {
        label: 'Bayar denda, tidur nyenyak',
        outcome: {
          text: 'Delapan jam tanpa mimpi. Namamu tertulis di papan tulis pos ronda dengan kapur merah.',
          effects: { uang: -0.5 * jt, kesehatan: 6, reputasi: -5 },
        },
      },
    ],
  },
  {
    id: 'tahun-biasa',
    title: 'Tahun yang Biasa Saja',
    category: 'Kesehatan',
    text: 'Tidak ada drama, tidak ada debt collector, tidak ada yang viral. Mencurigakan. Mumpung sepi, mau diisi apa?',
    repeatEvery: 3,
    weight: 3,
    choices: [
      {
        label: 'Healing ke pantai',
        outcome: {
          text: 'Pantainya penuh orang yang juga sedang healing. Foto berdua dengan antrean toilet jadi kenangan terindah.',
          effects: { uang: -5 * jt, kewarasan: 15 },
        },
      },
      {
        label: 'Ikut senam ibu-ibu komplek',
        outcome: {
          text: 'Gerakannya cepat, instrukturnya kejam, gosipnya bergizi. Badanmu bugar kembali.',
          effects: { kesehatan: 14, koneksi: 4, uang: -1 * jt },
        },
      },
      {
        label: 'Cari sampingan',
        outcome: {
          text: 'Kamu jualan keripik, jadi admin olshop, dan menyewakan kursi. Tidurmu tinggal kenangan.',
          effects: { uang: 18 * jt, kesehatan: -6, kewarasan: -6 },
        },
      },
      {
        label: 'Aktif di kerja bakti dan pengajian',
        outcome: {
          text: 'Kamu dipercaya memegang kunci gudang tenda. Di tingkat RT, itu setara jabatan menteri.',
          effects: { reputasi: 9, koneksi: 9, kewarasan: 3 },
        },
      },
    ],
  },

  // ───────────── Hari tua ─────────────
  {
    id: 'pensiun',
    title: 'Selamat Pensiun!',
    category: 'Karier',
    text: 'Kantormu menggelar perpisahan dengan nasi kotak dan jam dinding berlogo perusahaan. Tiga puluh tahun, satu jam dinding.',
    requires: { minAge: 58, notJobs: ['pensiun'] },
    priority: true,
    choices: [
      {
        label: 'Nikmati, pelihara burung perkutut',
        outcome: {
          text: 'Setiap pagi kamu bersiul ke burung, dan burungnya lebih responsif dari HRD-mu dulu.',
          effects: { uang: 40 * jt, kewarasan: 15 },
          job: 'pensiun',
        },
      },
      {
        label: 'Uang pensiun buat budidaya tuyul... eh, tokek',
        gamble: {
          chance: 0.3,
          win: {
            text: 'Kolektor dari luar kota memborong semuanya. Tidak ada yang tahu untuk apa, dan kamu memilih tidak bertanya.',
            effects: { uang: 150 * jt, reputasi: -3 },
            job: 'pensiun',
          },
          lose: {
            text: 'Harga tokek jatuh. Sekarang kamu punya 200 ekor tokek yang memanggil namamu setiap malam.',
            effects: { uang: -30 * jt, kewarasan: -10 },
            job: 'pensiun',
          },
        },
      },
    ],
  },
  {
    id: 'daftar-haji',
    title: 'Antrean Haji 31 Tahun',
    category: 'Birokrasi',
    text: 'Petugas tersenyum ramah, "Perkiraan berangkat 31 tahun lagi, Bapak/Ibu." Kamu menghitung umur dengan jari, lalu pinjam jari petugasnya.',
    requires: { minAge: 40, maxAge: 65, notFlags: ['antreHaji'], minStats: { uang: 30 * jt } },
    choices: [
      {
        label: 'Daftar, soal umur urusan Tuhan',
        outcome: {
          text: 'Nomor porsi di tangan, hati terasa ringan. Tetangga sudah memanggilmu "calon haji" sejak di parkiran.',
          effects: { uang: -30 * jt, kewarasan: 14, reputasi: 12 },
          setFlags: ['antreHaji'],
        },
      },
      {
        label: 'Umrah plus-plus transit belanja',
        outcome: {
          text: 'Ibadahnya khusyuk, transitnya lebih khusyuk. Bagasi pulang berisi 40 kg kurma dan 12 boneka unta.',
          effects: { uang: -38 * jt, kewarasan: 10, reputasi: 8, koneksi: 4 },
        },
      },
      {
        label: 'Nabung dulu',
        outcome: {
          text: 'Biayanya naik lebih cepat dari tabunganmu, tapi niat sudah dicatat.',
          effects: { kewarasan: 2 },
        },
      },
    ],
  },
  {
    id: 'berangkat-haji',
    title: 'Kabar dari Kemenag',
    category: 'Keluarga',
    text: 'Ada kuota lansia dan namamu dipanggil lebih cepat. Satu kampung menyewa tiga bus hanya untuk mengantarmu ke asrama haji.',
    after: { flag: 'antreHaji', years: 12 },
    requires: { minAge: 60 },
    priority: true,
    choices: [
      {
        label: 'Berangkat dengan air mata haru',
        outcome: {
          text: 'Kamu pulang dengan peci putih, air zamzam, dan titel baru di depan nama. Undangan hajatan langsung dicetak ulang.',
          effects: { uang: -25 * jt, kewarasan: 25, reputasi: 20 },
          clearFlags: ['antreHaji'],
        },
      },
      {
        label: 'Berikan kursinya untuk pasangan yang terpisah kloter',
        outcome: {
          text: 'Mereka menangis di bahumu. Katanya namamu disebut di depan Kakbah setiap hari.',
          effects: { kewarasan: 18, reputasi: 25 },
          clearFlags: ['antreHaji'],
        },
      },
    ],
  },
  {
    id: 'warisan',
    title: 'Rapat Warisan Sepetak Tanah',
    category: 'Keluarga',
    text: 'Tanah 90 meter persegi, ahli waris 17 orang. Pakde membawa pengacara, Bude membawa rantang, sepupu membawa dukun.',
    requires: { minAge: 45 },
    choices: [
      {
        label: 'Perjuangkan hakmu',
        outcome: {
          text: 'Kamu memenangkan 5,3 meter persegi, tepat di atas septic tank. Lebaran tahun ini terasa lengang.',
          effects: { uang: 40 * jt, koneksi: -10, kewarasan: -10, reputasi: -5 },
        },
      },
      {
        label: 'Mengalah demi rukun',
        outcome: {
          text: 'Keluarga utuh, rantang Bude jadi langganan. Kamu pulang tanpa tanah tapi dengan rendang.',
          effects: { reputasi: 14, koneksi: 6, kewarasan: 6 },
        },
      },
    ],
  },
  {
    id: 'cucu-tiktok',
    title: 'Masuk Konten Cucu',
    category: 'Internet',
    text: 'Seorang bocah mengajakmu joget untuk TikTok. Katanya, "Kakek-nenek gaul lagi trending." Lututmu mengajukan keberatan.',
    requires: { minAge: 62 },
    repeatEvery: 6,
    weight: 2,
    choices: [
      {
        label: 'Joget totalitas',
        outcome: {
          text: 'Tiga juta tayangan dan satu koyo di tiap lutut. Kamu dapat endorse minyak urut.',
          effects: { uang: 6 * jt, kewarasan: 14, kesehatan: -5, reputasi: 5 },
        },
      },
      {
        label: 'Ceritakan zaman bensin masih murah',
        outcome: {
          text: 'Bocah itu mendengarkan sampai habis, lalu bertanya, "Bensin itu apa?"',
          effects: { kewarasan: 7, reputasi: 4 },
        },
      },
      {
        label: 'Senam lansia di puskesmas saja',
        outcome: {
          text: 'Pesertanya cuma berdua, tapi ada bubur kacang hijau gratis. Tensimu turun, semangatmu naik.',
          effects: { kesehatan: 13, koneksi: 3 },
        },
      },
    ],
  },
]
