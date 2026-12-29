import { Landmark, RotateCcw } from 'lucide-react'
import { ranking, wealth } from '../game/engine'
import type { Game } from '../game/types'
import { rupiah } from '../lib/format'
import { Pawn } from './Pawn'

export function Results({ game, onRestart }: { game: Game; onRestart: () => void }) {
  const order = ranking(game)
  const winner = game.players[order[0]]
  return (
    <div className="kartu-tengah kartu-masuk bg-kunyit" role="dialog" aria-label="Hasil akhir">
      <div className="flex items-center gap-3">
        <Pawn id={winner.pawn} className="h-16 shrink-0" />
        <div>
          <p className="text-sm font-bold">WNI paling tahan banting</p>
          <h2 className="font-judul text-2xl leading-tight font-extrabold">{winner.name} menang</h2>
        </div>
      </div>
      <ol className="mt-3 grid gap-1.5">
        {order.map((i, place) => (
          <li key={i} className="flex items-center gap-2 border-2 border-tinta bg-white px-2 py-1 text-sm font-bold">
            <span className="w-4 font-judul">{place + 1}</span>
            <Pawn id={game.players[i].pawn} className="h-7" />
            <span className="min-w-0 flex-1 truncate">{game.players[i].name}</span>
            <span className="tabular-nums">{game.players[i].alive ? rupiah(wealth(game, i)) : 'Bangkrut'}</span>
          </li>
        ))}
        <li className="flex items-center gap-2 border-2 border-tinta bg-tinta px-2 py-1.5 text-sm font-bold text-white">
          <Landmark size={18} strokeWidth={2.5} aria-hidden />
          <span className="flex-1">Kas negara, tidak pernah kalah</span>
          <span className="tabular-nums">{rupiah(game.negara)}</span>
        </li>
      </ol>
      <button type="button" onClick={onRestart} className="tekan sticky bottom-0 mt-3 flex min-h-11 w-full items-center justify-center gap-2 bg-pandan font-extrabold hover:bg-white">
        <RotateCcw size={18} strokeWidth={3} aria-hidden /> Main lagi
      </button>
    </div>
  )
}
