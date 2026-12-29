import type { YearReport } from '../game/types'
import { percent, rupiah, signed } from '../lib/format'

function headline(inflation: number): string {
  if (inflation >= 0.09) return 'Harga cabai resmi menyusul harga emas.'
  if (inflation >= 0.055) return 'Porsi nasi Padang menipis, harganya menebal.'
  if (inflation >= 0.04) return 'Pemerintah menyebutnya "terkendali".'
  return 'Gorengan masih segitu, ukurannya saja yang mengecil.'
}

export function YearReportCard({ report, year }: { report: YearReport; year: number }) {
  const balance = report.lines.reduce((sum, line) => sum + line.amount, 0)
  return (
    <details className="group border-[3px] border-tinta bg-white">
      <summary className="flex cursor-pointer flex-wrap items-baseline gap-x-4 gap-y-0.5 px-4 py-2.5">
        <span className="font-judul font-extrabold">
          {year}: inflasi {percent(report.inflation)}
        </span>
        <span className="text-sm">{headline(report.inflation)}</span>
        <span className="ml-auto text-sm font-extrabold tabular-nums">
          {signed(balance, rupiah(balance))}
          <span className="ml-2 font-medium underline group-open:hidden">Rincian</span>
          <span className="ml-2 hidden font-medium underline group-open:inline">Tutup</span>
        </span>
      </summary>
      <dl className="border-t-2 border-tinta px-4 py-2.5 text-sm">
        {report.lines.map((line) => (
          <div key={line.label} className="flex justify-between gap-4 py-0.5">
            <dt>{line.label}</dt>
            <dd className="font-semibold tabular-nums">
              {signed(line.amount, rupiah(line.amount))}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
