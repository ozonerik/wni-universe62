# Musik latar

Kelima lagu berlisensi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (domain publik): boleh dipakai secara komersial, boleh diubah, dan tidak wajib mencantumkan nama. Nama pembuatnya ditulis di sini sebagai penghargaan. Tidak ada satu pun dari kelima lagu ini yang dibuat khusus untuk game ini.

| Berkas | Judul asli | Pembuat | Halaman asal di OpenGameArt.org | Lisensi |
| --- | --- | --- | --- | --- |
| `santai-nusantara.mp3` | Feel Good Island Loop | Brandon Morris, dijadikan loop oleh AntumDeluge | https://opengameart.org/content/feel-good-island-loop | CC0 (halamannya juga menawarkan OGA-BY 3.0, yang dipakai CC0) |
| `warkop-lofi.mp3` | Since 2 A.M. | TAD | https://opengameart.org/content/since-2-am | CC0 |
| `retro-arcade.mp3` | Lasso Lady (seamless loop) | congusbongus | https://opengameart.org/content/lasso-lady-seamless-loop | CC0 |
| `jazz-kafe.mp3` | Mocha Frapp | Alex McCulloch (Pro Sensory) | https://opengameart.org/content/mocha-frapp | CC0 |
| `kejar-setoran.mp3` | Super Wreck Roadway | Umplix | https://opengameart.org/content/super-wreck-roadway | CC0 |

Lisensi diperiksa 30 Desember 2026. Berkasnya diambil dari salinan CC0 OpenGameArt di GitHub (https://github.com/zuujis-cc0/free-game-assets) dan cocok dengan SHA-256 di daftar salinan itu.

Yang diubah dari berkas asli: volume disamakan ke sekitar -18 LUFS, bagian hening di akhir lagu dipotong, dan dikompresi ulang ke MP3 64 sampai 96 kbps.

## Mengganti lagu

1. Pilih lagu yang di halaman asalnya tertulis CC0. Lisensi Pixabay dan YouTube Audio Library bukan CC0, jadi baca syaratnya dulu sebelum dipakai di aplikasi.
2. Simpan sebagai MP3 dengan nama berkas yang sama di folder ini. Ukuran di bawah 3 MB per lagu sudah cukup.
3. Perbarui tabel di atas dan simpan tangkapan layar halaman lisensinya sebagai bukti.
4. Jalankan `npm run android:sync`.

Kalau sebuah berkas dihapus atau gagal dimuat, game memainkan musik pengganti yang dibuat dari kode (`src/lib/bgmSynth.ts`).
