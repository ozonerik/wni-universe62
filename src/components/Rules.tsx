import { RULES } from '../data/board'
import { rupiah } from '../lib/format'

const ITEMS = [
  ['Tujuan', 'Bertahan dan jadi yang terkaya. Pemain yang tidak bisa membayar akan bangkrut, dan semua tanahnya disita negara.'],
  ['Giliran', 'Kocok dua dadu, jalan, lalu ikuti petaknya. Dadu kembar berarti ambil satu kartu Takdir, bukan jalan lagi.'],
  ['Tanah', `Tanah kosong boleh dibeli. Pemain lain yang mendarat di sana membayar sewa. Punya ${RULES.kingOfIsland} tanah sepulau membuat sewanya dobel.`],
  ['Gajian', `Setiap lewat Gajian dapat ${rupiah(RULES.salary)}, dan hanya saat itu kamu boleh membangun. Dua rumah subsidi dulu, rumah gedong di gajian berikutnya.`],
  ['Takdir', 'Bisa rezeki, sial, atau untung-untungan genap-ganjil. Doa Ibu dan Orang Dalam bisa disimpan.'],
  ['Musibah', 'Kocok satu dadu: 5-6 ringan, 3-4 sedang, 1-2 brutal.'],
  ['Lapas', `Keluar dengan dadu kembar, bayar ${rupiah(RULES.bail)}, atau tunggu giliran ketiga. Uang sewamu disita selama di dalam.`],
  ['Utang', 'Kalau uang kurang, jual rumah dan tanah ke negara dengan harga separuh. Tanah itu tidak bisa dibeli lagi.'],
]

export function Rules() {
  return (
    <details className="kotak bg-white p-4">
      <summary className="cursor-pointer font-judul text-lg font-extrabold">Cara main</summary>
      <dl className="mt-3 space-y-2.5 text-sm">
        {ITEMS.map(([title, text]) => (
          <div key={title}>
            <dt className="font-extrabold">{title}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
