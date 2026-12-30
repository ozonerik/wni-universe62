import { Landmark, RotateCcw } from 'lucide-react'
import { ranking, wealth } from '../game/engine'
import type { Game } from '../game/types'
import { rupiah } from '../lib/format'
import { Pawn } from './Pawn'
import { Popup } from './Popup'

export function Results({ game, active, onRestart, onClose }: { game: Game; active: boolean; onRestart: () => void; onClose: () => void }) {
  const order = ranking(game)
  const winner = game.players[order[0]]
  return (
    <Popup
      label="Hasil akhir"
      active={active}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onRestart} className="tombol tombol-utama flex min-h-11 flex-1 items-center justify-center gap-2 font-bold">
            <RotateCcw size={18} strokeWidth={3} aria-hidden /> Main lagi
          </button>
          <button type="button" onClick={onClose} className="tombol min-h-11 flex-1 font-bold">Tutup</button>
        </>
      }
    >
      <div className="flex items-center gap-3 pr-9">
        <Pawn id={winner.pawn} className="h-16 shrink-0" />
        <div>
          <p className="text-sm font-bold">WNI paling tahan banting</p>
          <h2 className="font-judul text-2xl leading-tight font-bold">{winner.name} menang</h2>
        </div>
      </div>
      <ol className="mt-3 grid gap-1.5">
        {order.map((i, place) => (
          <li key={i} className="flex items-center gap-2 rounded-xl bg-buih px-2 py-1 text-sm font-bold">
            <span className="w-4 font-judul">{place + 1}</span>
            <Pawn id={game.players[i].pawn} className="h-7" />
            <span className="min-w-0 flex-1 truncate">{game.players[i].name}</span>
            <span className="tabular-nums">{game.players[i].alive ? rupiah(wealth(game, i)) : 'Bangkrut'}</span>
          </li>
        ))}
        <li className="flex items-center gap-2 rounded-xl bg-tinta px-2 py-1.5 text-sm font-bold text-white">
          <Landmark size={18} strokeWidth={2.5} aria-hidden />
          <span className="flex-1">Kas negara, tidak pernah kalah</span>
          <span className="tabular-nums">{rupiah(game.negara)}</span>
        </li>
      </ol>
    </Popup>
  )
}
