import { Lock, Phone, Umbrella } from 'lucide-react'
import { GROUPS, PAWNS } from '../data/board'
import { houseCount, isKing, landAt, landsOf, wealth } from '../game/engine'
import type { Game } from '../game/types'
import { rupiah } from '../lib/format'
import { Balance, Notes } from './Money'
import { Pawn } from './Pawn'

export function Players({ game }: { game: Game }) {
  return (
    <ul aria-label="Pemain" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-1 lg:gap-3">
      {game.players.map((p, i) => {
        const active = i === game.turn && game.phase.name !== 'over'
        return (
          <li
            key={i}
            className={`flex items-center gap-2 rounded-2xl p-2 ${active ? 'shadow-kartu' : ''} ${p.alive ? '' : 'opacity-60 grayscale'}`}
            style={{ background: active ? `color-mix(in srgb, ${PAWNS[p.pawn].color} 55%, white)` : 'rgb(255 255 255 / 0.92)' }}
          >
            <Pawn id={p.pawn} className="h-11 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm leading-tight font-bold">{p.name}</p>
              {p.alive ? (
                <>
                  <Balance amount={p.cash} className="inline-block font-judul text-lg leading-tight font-bold" />
                  <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold">
                    {landsOf(game, i).length} tanah
                    {houseCount(game, i) > 0 && <span>{houseCount(game, i)} rumah</span>}
                    {p.jail > 0 && <Lock size={14} strokeWidth={3} aria-label="Di Lapas" />}
                    {p.payung > 0 && <Umbrella size={14} strokeWidth={3} aria-label={`${p.payung} Payung Ibu`} />}
                    {p.ordal > 0 && <Phone size={14} strokeWidth={3} aria-label={`${p.ordal} Orang Dalam`} />}
                  </p>
                </>
              ) : (
                <p className="font-judul text-lg font-bold">Bangkrut</p>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** Dompet dan sertifikat milik pemain manusia yang sedang (atau akan) jalan. */
export function Wallet({ game, onOpen }: { game: Game; onOpen: (tile: number) => void }) {
  const count = game.players.length
  const owner = Array.from({ length: count }, (_, k) => (game.turn + k) % count).find(
    (i) => !game.players[i].bot && game.players[i].alive,
  )
  if (owner === undefined) return null
  const p = game.players[owner]
  const lands = landsOf(game, owner)
  const items = [
    ...Array.from({ length: p.payung }, () => 'Payung Ibu'),
    ...Array.from({ length: p.ordal }, () => 'Orang Dalam'),
  ]

  return (
    <section className="panel bg-white p-4">
      <h2 className="flex items-baseline justify-between gap-2 font-judul text-lg font-bold">
        <span className="truncate">Dompet {p.name}</span>
        <span className="shrink-0 tabular-nums">{rupiah(p.cash)}</span>
      </h2>
      <div className="mt-3"><Notes amount={p.cash} /></div>

      <h3 className="mt-5 font-judul font-bold">Sertifikat</h3>
      {lands.length === 0 ? (
        <p className="mt-1 text-sm">Belum punya tanah. Mendarat di petak kosong untuk membelinya.</p>
      ) : (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {lands.map((tile) => (
            <li key={tile}>
              <button type="button" onClick={() => onOpen(tile)} className="min-h-11 rounded-xl bg-buih px-3 pt-1.5 text-sm font-bold hover:bg-langit" style={{ boxShadow: `inset 0 0.45rem 0 ${GROUPS[landAt(tile).group].color}`, outline: isKing(game, tile) ? '2px solid #0c2f3a' : undefined }}>
                {landAt(tile).name}
              </button>
            </li>
          ))}
        </ul>
      )}

      {items.length > 0 && (
        <>
          <h3 className="mt-4 font-judul font-bold">Kartu simpanan</h3>
          <p className="mt-1 flex flex-wrap gap-1.5">
            {items.map((item, i) => (
              <span key={i} className="rounded-xl bg-pucuk px-2 py-0.5 text-sm font-bold">{item}</span>
            ))}
          </p>
        </>
      )}
      <p className="mt-4 text-sm font-semibold">Total kekayaan {rupiah(wealth(game, owner))}</p>
    </section>
  )
}

export function Log({ game }: { game: Game }) {
  return (
    <section className="panel bg-white p-4">
      <h2 className="font-judul text-lg font-bold">Kabar RT</h2>
      <ol className="mt-2 max-h-64 space-y-1.5 overflow-y-auto text-sm" tabIndex={0} aria-label="Riwayat permainan">
        {game.log.map((entry) => (
          <li key={entry.id}>
            {entry.player !== null && <b>{game.players[entry.player].name}: </b>}
            {entry.text}
          </li>
        ))}
      </ol>
    </section>
  )
}
