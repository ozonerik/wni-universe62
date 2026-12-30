import { RULES } from '../data/board'
import { rupiah } from '../lib/format'

const ITEMS = [
  ['Tujuan', 'Bertahan dan jadi yang terkaya. Pemain yang tidak bisa membayar akan bangkrut, dan semua tanahnya disita negara.'],
  ['Giliran', 'Kocok dua dadu, jalan, lalu ikuti petaknya. Dadu kembar berarti ambil satu kartu Hoki, bukan jalan lagi.'],
  ['Tanah', `Tanah kosong boleh dibeli. Pemain lain yang mendarat di sana membayar sewa. Punya ${RULES.kingOfIsland} tanah sepulau membuat sewanya dobel.`],
  ['Gajian', `Setiap lewat Gajian dapat ${rupiah(RULES.salary)}, dan hanya saat itu kamu boleh membangun. Dua rumah subsidi dulu, rumah gedong di gajian berikutnya.`],
  ['Hoki', 'Bisa rezeki, zonk, atau untung-untungan genap-ganjil. Payung Ibu dan Orang Dalam bisa disimpan.'],
  ['Apes', 'Kocok satu dadu: 5-6 apes tipis, 3-4 lumayan, 1-2 apes total.'],
  ['Lapas', `Keluar dengan dadu kembar, bayar ${rupiah(RULES.bail)}, atau tunggu giliran ketiga. Uang sewamu disita selama di dalam.`],
  ['Utang', 'Kalau uang kurang, jual rumah dan tanah ke negara dengan harga separuh. Tanah itu tidak bisa dibeli lagi.'],
]

export function RulesList() {
  return (
    <dl className="mt-3 space-y-2.5 text-sm">
      {ITEMS.map(([title, text]) => (
        <div key={title}>
          <dt className="font-bold">{title}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Rules() {
  return (
    <details className="panel bg-white p-4">
      <summary className="cursor-pointer font-judul text-lg font-bold">Cara main</summary>
      <RulesList />
    </details>
  )
}
