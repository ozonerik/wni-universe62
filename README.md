# WNI Universe: +62

Boardgame satir khas Indonesia untuk 2 sampai 5 pemain, melawan komputer atau bergantian di satu perangkat. Kocok dadu, beli tanah dari Aceh sampai Jayapura, bangun rumah saat gajian, dan hindari pungli, sidang, serta Lapas.

React (Vite), TypeScript, Tailwind CSS, Lucide React, dan React Three Fiber untuk papan 3D. Permainan tersimpan otomatis di `localStorage`, dan suara dibuat dengan Web Audio API.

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

## Deploy ke Netlify

Perintah build, folder `dist`, versi Node, dan aturan redirect sudah diatur di `netlify.toml` dan `public/_redirects`.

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
  scene/             papan 3D: petak, pion, dadu, dan efek (semua bentuk dibuat dari kode)
  components/        panel, dialog, dan papan 2D
```

Papan 3D butuh WebGL 2. Kalau tidak tersedia atau gagal di tengah permainan, game otomatis memakai papan 2D. Perangkat yang meminta gerakan dikurangi tetap mendapat papan 3D tanpa efek bergerak.

## Menambah kartu

Tambahkan objek ke `HOKI` atau `APES` di `src/data/cards.ts`. Akibat yang tersedia ada di `Effect` (`src/game/types.ts`).

```ts
// Hoki: akibat langsung, atau `even` dan `odd` kalau ditentukan dadu
{ id: 'thr', title: 'THR Cair Penuh', text: '...', effect: { cash: 2 * jt } }

// Apes: selalu punya tiga tingkat
{ id: 'parkir', title: '...', text: '...', tipis: {...}, lumayan: {...}, total: {...} }
```

Kartu dengan `late: true` baru dikocok masuk setelah semua pemain menyelesaikan dua putaran papan. Kalau mengubah angka, jalankan `npm test` untuk memastikan permainan tetap bisa selesai.

## Kredit

Beberapa mekanik terinspirasi dari boardgame fisik WNI Simulator karya Hecticholic. Isi kartu, papan, dan gambarnya dibuat sendiri untuk proyek ini.
