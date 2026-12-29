# WNI Universe: +62

Simulasi hidup satir khas Indonesia. Mulai dari usia 18 tahun, satu kejadian per tahun, sampai usia 80 atau sampai salah satu statmu habis.

React (Vite), TypeScript, Tailwind CSS, dan Lucide React. Progres tersimpan otomatis di `localStorage`, dan suara dibuat dengan Web Audio API.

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
| `npm test` | Tes engine dan simulasi 3000 kehidupan |

## Deploy ke Netlify

Pilih **Add new project → Import an existing project**, lalu pilih repo ini. Perintah build, folder `dist`, versi Node, dan aturan redirect sudah diatur di `netlify.toml` dan `public/_redirects`.

## Struktur

```
src/
  data/events.ts     semua cerita
  data/economy.ts    pekerjaan, gaji, biaya hidup, latar belakang
  data/endings.ts    ending
  game/engine.ts     aturan main (tanpa DOM, mudah dites)
  game/types.ts      tipe data dan daftar storyFlag
  lib/               auto-save, suara, format rupiah
  components/        tampilan
```

## Menambah event

Tambahkan objek ke `EVENTS` di `src/data/events.ts`. Nilai `uang` memakai harga tahun pertama dan otomatis ikut inflasi.

Untuk event berantai, daftarkan flag baru di `StoryFlag` (`src/game/types.ts`), pasang lewat `setFlags`, lalu tunggu di event lanjutannya:

```ts
// Pilihan di event pertama
outcome: { text: '...', effects: { uang: -5 * jt }, setFlags: ['pinjol'] }

// Event lanjutan: muncul minimal 2 tahun setelah flag aktif
{ id: 'galbay', after: { flag: 'pinjol', years: 2 }, priority: true, /* ... */ }
```

Setiap event wajib punya minimal satu pilihan tanpa `requires` supaya pemain tidak macet. `npm test` memeriksa ini.
