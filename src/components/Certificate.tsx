import { X } from 'lucide-react'
import { BOARD, GROUPS, RULES } from '../data/board'
import { baseRent, buildCost, rentOf } from '../game/engine'
import type { Game } from '../game/types'
import { rupiah } from '../lib/format'
import { ICONS } from './Board'

const LEVEL_NAMES = ['Tanah kosong', '1 rumah subsidi', '2 rumah subsidi', 'Rumah gedong']

/** Sertifikat tanah dengan tabel sewanya. */
export function Certificate({ game, tile }: { game: Game; tile: number }) {
  const info = BOARD[tile]
  const land = game.lands[tile]

  if (info.kind !== 'tanah' || land.tol) {
    const Icon = ICONS[info.kind === 'tanah' ? 'tol' : info.kind]
    const gate = BOARD.find((t) => t.kind === 'tol')!
    return (
      <div>
        <p className="flex items-center gap-2 font-judul text-2xl font-extrabold">
          <Icon strokeWidth={2.5} aria-hidden /> {info.kind === 'tanah' ? `Tol ${info.name}` : info.name}
        </p>
        <p className="mt-2 text-sm sm:text-base">{info.kind === 'tanah' ? gate.blurb : info.blurb}</p>
      </div>
    )
  }

  const owner = typeof land.owner === 'number' ? game.players[land.owner].name : null
  return (
    <div>
      <div className="border-2 border-tinta px-3 py-1.5 text-center text-white" style={{ background: GROUPS[info.group].color }}>
        <p className="text-xs font-bold text-tinta">Sertifikat tanah, {GROUPS[info.group].name}</p>
        <p className="font-judul text-2xl leading-tight font-extrabold text-tinta">{info.name}</p>
      </div>
      <p className="mt-2 text-sm">{info.blurb}</p>
      <table className="mt-2 w-full text-sm tabular-nums">
        <tbody>
          {LEVEL_NAMES.map((name, level) => (
            <tr key={name} className={land.owner !== null && land.level === level ? 'bg-kunyit font-extrabold' : ''}>
              <td className="px-1 py-0.5">Sewa {name.toLowerCase()}</td>
              <td className="px-1 py-0.5 text-right font-bold">{rupiah(baseRent(tile, level))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1.5 border-t-2 border-dashed border-tinta/40 pt-1.5 text-xs sm:text-sm">
        Bangun rumah {rupiah(buildCost(tile, 0))}, rumah gedong {rupiah(buildCost(tile, 2))}. Punya{' '}
        {RULES.kingOfIsland} tanah di {GROUPS[info.group].name} membuat sewa dobel.
      </p>
      {land.owner !== null && (
        <p className="mt-1.5 text-sm font-bold">
          {owner ? `Milik ${owner}` : 'Disita negara'}, sewa sekarang {rupiah(rentOf(game, tile))}.
        </p>
      )}
    </div>
  )
}

export function TileInfo({ game, tile, onClose }: { game: Game; tile: number; onClose: () => void }) {
  return (
    <div className="kartu-tengah kartu-masuk bg-white" role="dialog" aria-label={BOARD[tile].name}>
      <Certificate game={game} tile={tile} />
      <button type="button" autoFocus onClick={onClose} className="tekan mt-3 flex min-h-11 w-full items-center justify-center gap-2 bg-white font-bold hover:bg-ktp">
        <X size={18} strokeWidth={3} aria-hidden /> Tutup
      </button>
    </div>
  )
}
