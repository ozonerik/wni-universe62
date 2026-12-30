# WNI Universe: +62

Boardgame satir khas Indonesia untuk 2 sampai 6 pemain, melawan komputer atau bergantian di satu perangkat. Kocok dadu, beli tanah dari Aceh sampai Jayapura, bangun rumah saat gajian, dan hindari pungli, sidang, serta Lapas.

React (Vite), TypeScript, Tailwind CSS, Lucide React, dan React Three Fiber untuk papan 3D. Permainan tersimpan otomatis di `localStorage`, dan suara dibuat dengan Web Audio API. Celetukan pion dibacakan dengan ElevenLabs kalau kuncinya diisi, atau dengan suara bahasa Indonesia bawaan perangkat, dan selalu tampil sebagai teks.

## Menjalankan

Butuh Node 22.12 ke atas.

```bash
npm install
npm run dev
```

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Cek tipe lalu build ke `dist/` |
| `npm run preview` | Menjalankan hasil build |
| `npm test` | Tes aturan main dan simulasi 240 permainan komputer |

## Suara ElevenLabs (opsional)

Salin `.env.example` menjadi `.env`, isi `VITE_ELEVENLABS_API_KEY`, lalu jalankan ulang `npm run dev`. Tanpa kunci, saat offline, atau saat kuota habis, game memakai suara gratis dari browser: Microsoft Natural di Edge, Google Bahasa Indonesia di Chrome, lalu suara Indonesia lain yang ada di perangkat. Suara paling natural biasanya ada di Edge.

Variabel berawalan `VITE_` ikut masuk ke hasil build, jadi siapa pun bisa membaca kuncinya di situs yang ditayangkan. Pakai kunci hanya untuk `npm run dev`, dan jangan mengunggah `dist` yang dibuat dengan kunci. Untuk situs publik, permintaannya perlu lewat fungsi server.

## Musik latar

Lima lagu CC0 ada di `public/assets/audio/bgm/`, lengkap dengan sumber dan lisensinya di `CREDITS.md`. Untuk mengganti lagu, timpa berkas `.mp3` dengan nama yang sama. Kalau berkasnya tidak bisa dimuat, game memainkan lagu pengganti dari kode (`src/lib/bgmSynth.ts`). Musik mengecil ke 25% selama dialog kartu dan efek penting berbunyi.

## Deploy ke Netlify

Perintah build, folder `dist`, versi Node, dan aturan redirect sudah diatur di `netlify.toml` dan `public/_redirects`.

## Aplikasi Android

Folder `android/` adalah proyek Android Studio yang dibuat Capacitor 9, dengan AGP 9.5.3, Gradle 9.6.0, dan target Android 17 (API 37). Butuh Node 24 dan Android Studio 2026.1.4 ke atas.

| Perintah | Fungsi |
| --- | --- |
| `npm run android:sync` | Build web lalu menyalinnya ke `android/`. Jalankan setiap kali kode berubah |
| `npm run android:open` | Membuka `android/` di Android Studio |

- Nomor versi ada di `android/app/build.gradle`. `versionCode` harus naik di setiap unggahan ke Play Store.
- WebView Android tidak punya Web Speech API, jadi aplikasinya membacakan celetukan dengan mesin suara bawaan HP (`id-ID`). Kalau HP belum punya suara Indonesia, celetukannya hanya tampil sebagai teks.
- Hapus atau kosongkan `VITE_ELEVENLABS_API_KEY` di `.env` sebelum `npm run android:sync`. Kalau tidak, kuncinya ikut masuk ke APK dan AAB dan bisa dibaca siapa pun.
- Simpan file keystore (`.jks`) dan kata sandinya di luar repo.

## Struktur

```
src/
  data/board.ts      40 petak, harga, pion, dan semua angka aturan (RULES)
  data/cards.ts      kartu Hoki dan Apes
  game/engine.ts     aturan main (tanpa DOM, mudah dites)
  game/bot.ts        keputusan pemain komputer
  game/types.ts      tipe data
  lib/               auto-save, suara, format rupiah, giliran otomatis
  lib/fx.ts          menentukan efek petak dan lamanya
  lib/themes.ts      enam latar: laut, megamendung, parang, kawung, ulos, dan anyaman bambu
                     (gambarnya di public/assets/backgrounds, tepinya menyambung)
  lib/voice.ts       urutan suara celetukan: ElevenLabs, lalu suara browser atau mesin suara Android
  lib/bgm.ts         musik latar: pudar antar lagu, volume, dan peredam saat ada suara lain
  lib/native.ts      penanda aplikasi Android
  lib/elevenlabs.ts  permintaan ke ElevenLabs dan simpanan audionya
  lib/popup.ts       lama semua popup (POPUP_AUTO_CLOSE_MS) dan kabar petak
  scene/             papan 3D: petak, dadu, dan efek (semua bentuk dibuat dari kode)
  scene/pion/        enam karakter, satu berkas per pion, plus bagian bersama
  components/        panel, dialog, dan papan 2D
```

Papan 3D butuh WebGL 2. Kalau tidak tersedia atau gagal di tengah permainan, game otomatis memakai papan 2D. Perangkat yang meminta gerakan dikurangi tetap mendapat papan 3D tanpa efek bergerak.

## Menambah kartu

Tambahkan objek ke `HOKI` atau `APES` di `src/data/cards.ts`. Akibat yang tersedia ada di `Effect` (`src/game/types.ts`).

```ts
// Hoki: akibat langsung, atau `even` dan `odd` kalau ditentukan dadu
{ id: 'thr', title: 'THR Cair Penuh', text: '...', voiceLine: '...', effect: { cash: 2 * jt } }

// Apes: selalu punya tiga tingkat
{ id: 'parkir', title: '...', text: '...', voiceLine: '...', tipis: {...}, lumayan: {...}, total: {...} }
```

`voiceLine` wajib ada, tidak boleh sama dengan kartu lain, dan ditulis tanpa angka supaya enak dibacakan.

Kartu dengan `late: true` baru dikocok masuk setelah semua pemain menyelesaikan dua putaran papan. Kalau mengubah angka, jalankan `npm test` untuk memastikan permainan tetap bisa selesai.

## Kredit

Beberapa mekanik terinspirasi dari boardgame fisik WNI Simulator karya Hecticholic. Isi kartu, papan, dan gambarnya dibuat sendiri untuk proyek ini.
