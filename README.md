# WNI Universe: +62

Boardgame satir khas Indonesia untuk 2 sampai 5 pemain, melawan komputer atau bergantian di satu perangkat. Kocok dadu, beli tanah dari Aceh sampai Jayapura, bangun rumah saat gajian, dan hindari pungli, sidang, serta Lapas.

React (Vite), TypeScript, Tailwind CSS, dan Lucide React. Permainan tersimpan otomatis di `localStorage`, dan suara dibuat dengan Web Audio API.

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
  data/cards.ts      kartu Takdir dan Musibah
  game/engine.ts     aturan main (tanpa DOM, mudah dites)
  game/bot.ts        keputusan pemain komputer
  game/types.ts      tipe data
  lib/               auto-save, suara, format rupiah, giliran otomatis
  components/        tampilan
```

## Menambah kartu

Tambahkan objek ke `TAKDIR` atau `MUSIBAH` di `src/data/cards.ts`. Akibat yang tersedia ada di `Effect` (`src/game/types.ts`).

```ts
// Takdir: akibat langsung, atau `even` dan `odd` kalau ditentukan dadu
{ id: 'thr', title: 'THR Cair Penuh', text: '...', effect: { cash: 2 * jt } }

// Musibah: selalu punya tiga tingkat
{ id: 'parkir', title: '...', text: '...', ringan: {...}, sedang: {...}, brutal: {...} }
```

Kartu dengan `late: true` baru dikocok masuk setelah semua pemain menyelesaikan dua putaran papan. Kalau mengubah angka, jalankan `npm test` untuk memastikan permainan tetap bisa selesai.

## Kredit

Beberapa mekanik terinspirasi dari boardgame fisik WNI Simulator karya Hecticholic. Isi kartu, papan, dan gambarnya dibuat sendiri untuk proyek ini.
