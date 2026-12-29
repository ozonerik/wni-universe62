import { RotateCcw } from 'lucide-react'
import { JOBS } from '../data/economy'
import { ENDINGS, type EndingId } from '../data/endings'
import type { GameState } from '../game/types'

export function EndingCard({ game, onRestart }: { game: GameState; onRestart: () => void }) {
  const ending = ENDINGS[game.endingId as EndingId]
  return (
    <article className="kotak bg-white">
      <div className="terpal h-8 border-b-[3px] border-tinta" aria-hidden />
      <div className="p-5 sm:p-8">
        <p className="font-semibold">
          {game.name}, {game.age} tahun, {JOBS[game.job].name}
        </p>
        <h2 className="mt-2 font-judul text-4xl leading-none font-extrabold text-balance sm:text-6xl">
          {ending.title}
        </h2>
        <p className="mt-5 max-w-prose text-lg leading-relaxed">{ending.text}</p>
        <p className="mt-4 max-w-prose">
          Kamu melewati {game.log.length} kejadian, dan harga-harga naik{' '}
          {game.priceIndex.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kali lipat sejak
          kamu lulus SMA.
        </p>
        <button
          type="button"
          onClick={onRestart}
          className="tekan mt-7 flex w-full items-center justify-center gap-2 bg-pandan px-5 py-3.5 font-judul text-xl font-extrabold hover:bg-kunyit sm:w-auto"
        >
          <RotateCcw strokeWidth={3} aria-hidden />
          Reinkarnasi
        </button>
      </div>
    </article>
  )
}
