import {
  Coffee,
  Gavel,
  HandCoins,
  House,
  Landmark,
  Lock,
  Receipt,
  Skull,
  Sparkles,
  TrafficCone,
  Wallet,
  Camera,
  Castle,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { BOARD, GROUPS, PAWNS } from '../data/board'
import { rentOf } from '../game/engine'
import type { Game, SpecialKind } from '../game/types'
import { rupiah } from '../lib/format'
import { Pawn } from './Pawn'

export const ICONS: Record<SpecialKind, LucideIcon> = {
  start: Wallet,
  lapas: Lock,
  warkop: Coffee,
  pengadilan: Gavel,
  takdir: Sparkles,
  musibah: Skull,
  tol: TrafficCone,
  pajak: Receipt,
  pungli: HandCoins,
  tilang: Camera,
}

const FILL: Record<SpecialKind, string> = {
  start: 'bg-pandan',
  lapas: 'bg-neutral-300',
  warkop: 'bg-[#e8c79a]',
  pengadilan: 'bg-ktp',
  takdir: 'bg-kunyit',
  musibah: 'bg-tinta text-white',
  tol: 'bg-neutral-200',
  pajak: 'bg-white',
  pungli: 'bg-white',
  tilang: 'bg-white',
}

/** Tempat memenggal nama yang lebih panjang dari lebar petak. */
const SHY: Record<string, string> = { Banjarmasin: 'Banjar\u00admasin', Palembang: 'Palem\u00adbang' }

type Side = 'bawah' | 'kiri' | 'atas' | 'kanan'
const sideOf = (i: number): Side => (['bawah', 'kiri', 'atas', 'kanan'] as const)[Math.floor(i / 10)]

function cell(i: number) {
  const n = i % 10
  const [row, col] = {
    bawah: [11, 11 - n],
    kiri: [11 - n, 1],
    atas: [1, 1 + n],
    kanan: [1 + n, 11],
  }[sideOf(i)]
  return { row, col }
}

/** Sudut papan 1,5 kali lebar petak biasa, jadi total 12 satuan. */
const center = (track: number) => (track === 1 ? 0.75 : track === 11 ? 11.25 : track) / 12

/** Pita warna pulau selalu menghadap ke tengah papan, seperti papan cetak. */
const BAND: Record<Side, string> = {
  bawah: 'flex-col',
  atas: 'flex-col-reverse',
  kiri: 'flex-row-reverse',
  kanan: 'flex-row',
}

function Houses({ level }: { level: number }) {
  if (level === 3) return <Castle className="size-[1.5em] fill-white" strokeWidth={2.5} aria-hidden />
  return Array.from({ length: level }, (_, i) => (
    <House key={i} className="size-[1.25em] fill-white" strokeWidth={2.5} aria-hidden />
  ))
}

function TileButton({ game, index, onOpen }: { game: Game; index: number; onOpen: () => void }) {
  const tile = BOARD[index]
  const land = game.lands[index]
  const side = sideOf(index)
  const { row, col } = cell(index)
  const vertical = side === 'kiri' || side === 'kanan'
  const here = game.players[game.turn].pos === index && game.phase.name !== 'over'
  const ring = here ? 'petak-aktif z-1' : ''
  const area = { gridRow: row, gridColumn: col }

  if (tile.kind !== 'tanah' || land.tol) {
    const kind = tile.kind === 'tanah' ? 'tol' : tile.kind
    const Icon = ICONS[kind]
    const corner = index % 10 === 0
    return (
      <button
        type="button"
        style={area}
        onClick={onOpen}
        aria-label={tile.name}
        className={`petak flex flex-col items-center justify-center gap-[0.2em] ${FILL[kind]} ${ring}`}
      >
        <Icon className={corner ? 'size-[3em]' : 'size-[1.9em]'} strokeWidth={2.25} aria-hidden />
        <span className={`leading-none font-extrabold ${corner ? 'text-[1.15em]' : 'hidden text-[0.95em] sm:block'}`}>
          {tile.kind === 'tanah' ? `Tol ${tile.name}` : corner ? tile.name : tile.name.split(' ')[0]}
        </span>
      </button>
    )
  }

  const owner = typeof land.owner === 'number' ? game.players[land.owner] : null
  const status = owner ? `milik ${owner.name}` : land.owner === 'negara' ? 'disita negara' : 'belum dimiliki'
  return (
    <button
      type="button"
      style={{ ...area, backgroundColor: owner ? `color-mix(in srgb, ${PAWNS[owner.pawn].color} 45%, white)` : undefined }}
      onClick={onOpen}
      aria-label={`${tile.name}, ${GROUPS[tile.group].name}, ${status}`}
      className={`petak flex ${BAND[side]} ${land.owner === 'negara' ? 'petak-sita' : 'bg-white'} ${ring}`}
    >
      <span
        className={`flex shrink-0 items-center justify-center border-tinta ${
          vertical ? 'w-[2em] flex-col' : 'h-[1.9em] w-full'
        } ${{ bawah: 'border-b-2', atas: 'border-t-2', kiri: 'border-l-2', kanan: 'border-r-2' }[side]}`}
        style={{ background: GROUPS[tile.group].color }}
      >
        <Houses level={land.level} />
      </span>
      <span className="flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center gap-[0.25em] leading-none">
        <span className="text-[1.15em] font-extrabold sm:hidden">{tile.code}</span>
        <span className="hidden max-w-full text-center leading-[1.02] font-extrabold hyphens-manual sm:block">{SHY[tile.name] ?? tile.name}</span>
        {owner ? (
          <Pawn id={owner.pawn} className="h-[1.9em]" />
        ) : land.owner === 'negara' ? (
          <Landmark className="size-[1.4em]" strokeWidth={2.5} aria-hidden />
        ) : null}
        <span className="hidden text-[0.95em] font-semibold tabular-nums sm:block">
          {rupiah(land.owner === null ? tile.price : rentOf(game, index)).replace('Rp', '')}
        </span>
      </span>
    </button>
  )
}

/** Geseran supaya pion di petak yang sama tidak bertumpuk. */
const OFFSETS = [
  [[0, 0]],
  [[-1, 0], [1, 0]],
  [[-1, -0.7], [1, -0.7], [0, 0.7]],
  [[-1, -0.8], [1, -0.8], [-1, 0.8], [1, 0.8]],
  [[-1.1, -0.9], [1.1, -0.9], [0, 0], [-1.1, 0.9], [1.1, 0.9]],
]

export function Board({
  game,
  onOpen,
  children,
}: {
  game: Game
  onOpen: (tile: number) => void
  children: ReactNode
}) {
  const alive = game.players.map((p, i) => ({ ...p, i })).filter((p) => p.alive)
  return (
    <div className="papan-wadah">
      <div className="papan">
        {BOARD.map((_, i) => (
          <TileButton key={i} game={game} index={i} onOpen={() => onOpen(i)} />
        ))}
        <div className="relative col-[2/11] row-[2/11] min-h-0 min-w-0 border-2 border-tinta bg-[#d8f0dd]">{children}</div>

        {alive.map((p) => {
          const { row, col } = cell(p.pos)
          const mates = alive.filter((o) => o.pos === p.pos)
          const [dx, dy] = OFFSETS[mates.length - 1][mates.findIndex((o) => o.i === p.i)]
          const active = p.i === game.turn && game.phase.name !== 'over'
          return (
            <div
              key={p.i}
              className="pion"
              style={{
                left: `${center(col) * 100 + dx * 1.7}%`,
                top: `${center(row) * 100 + dy * 1.7}%`,
                zIndex: active ? 12 : 10,
              }}
            >
              <div key={active ? p.pos : 'diam'} className={active && game.phase.name === 'moving' ? 'lompat' : ''}>
                <Pawn id={p.pawn} className="w-full" />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
