import { User } from 'lucide-react'
import { JOBS, ORIGINS } from '../data/economy'
import type { GameState } from '../game/types'
import { rupiah } from '../lib/format'
import { BAR_STATS, STATS } from './stats'

/** Panel status pemain dalam bentuk KTP. */
export function KtpCard({ game }: { game: GameState }) {
  const origin = ORIGINS.find((o) => o.id === game.originId)
  const rows = [
    ['Usia', `${game.age} tahun`],
    ['Pekerjaan', JOBS[game.job].name],
    ['Asal', origin?.name ?? '-'],
  ]

  return (
    <section aria-label="Status pemain" className="kotak bg-ktp p-4">
      <p className="hidden text-center font-judul text-sm font-extrabold lg:block">
        KARTU TANDA PERJUANGAN
      </p>

      <div className="flex items-start gap-3 lg:mt-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-judul text-xl leading-tight font-extrabold">{game.name}</p>
          <dl className="mt-1 text-sm">
            {rows.map(([label, value], i) => (
              <div key={label} className={`gap-2 ${i === 2 ? 'hidden lg:flex' : 'flex'}`}>
                <dt className="w-20 shrink-0">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hidden h-20 w-16 shrink-0 place-items-end justify-center overflow-hidden border-[3px] border-tinta bg-cabai lg:grid">
          <User size={56} strokeWidth={2.5} className="-mb-2 fill-white" aria-hidden />
        </div>
      </div>

      <div
        className={`mt-3 flex items-baseline justify-between gap-2 border-[3px] border-tinta px-3 py-1.5 ${
          game.stats.uang < 0 ? 'bg-cabai text-white' : 'bg-white'
        }`}
      >
        <span className="text-sm font-semibold">
          {game.stats.uang < 0 ? 'Utang' : STATS.uang.label}
        </span>
        <span className="font-judul text-2xl font-extrabold tabular-nums">
          {rupiah(game.stats.uang)}
        </span>
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 lg:grid-cols-1">
        {BAR_STATS.map((key) => {
          const { label, icon: Icon, bar } = STATS[key]
          const value = Math.round(game.stats[key])
          return (
            <li key={key}>
              <div className="flex items-center gap-1.5 text-sm font-semibold">
                <Icon size={16} strokeWidth={2.5} className="shrink-0" aria-hidden />
                <span className="truncate">{label}</span>
                <span className="ml-auto font-extrabold tabular-nums">{value}</span>
              </div>
              <div className="mt-1 h-3.5 border-2 border-tinta bg-white" aria-hidden>
                <div
                  className={`h-full transition-[width] duration-300 ${bar} ${
                    value > 0 && value < 100 ? 'border-r-2 border-tinta' : ''
                  }`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
