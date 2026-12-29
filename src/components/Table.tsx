import { Clover, CloudLightning, Dices, House, Phone, Umbrella, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { BOARD, GROUPS, RULES } from '../data/board'
import { LEVELS } from '../data/cards'
import {
  buildCost,
  canBuild,
  cardOutcome,
  current,
  disasterLevel,
  getCard,
  isKing,
  landAt,
  landsOf,
  sellValue,
  tollGates,
} from '../game/engine'
import type { Action, DeckId, Game } from '../game/types'
import { rupiah } from '../lib/format'
import { Archipelago } from './Archipelago'
import { Certificate } from './Certificate'
import { Die } from './Dice'
import { Pawn } from './Pawn'

type Props = { game: Game; dispatch: (action: Action) => void }

function Btn({
  children,
  onClick,
  main = false,
  disabled = false,
}: {
  children: ReactNode
  onClick: () => void
  main?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`tombol flex min-h-11 flex-1 items-center justify-center gap-2 px-2 py-1.5 text-base leading-tight font-bold sm:px-3  ${
        main ? 'tombol-utama' : ''
      }`}
    >
      {children}
    </button>
  )
}

const DECKS: Record<DeckId, { name: string; className: string; Icon: LucideIcon }> = {
  hoki: { name: 'Hoki', className: 'bg-[#1f9d77] text-white', Icon: Clover },
  apes: { name: 'Apes', className: 'bg-senja text-white', Icon: CloudLightning },
}

function Deck({ deck }: { deck: DeckId }) {
  const { name, className, Icon } = DECKS[deck]
  return (
    <div className="tumpukan" aria-hidden>
      <div className={`grid size-full place-items-center content-center gap-1 rounded-xl ${className}`}>
        <Icon className="size-[2.6em]" strokeWidth={2} />
        <span className="font-judul text-[1.2em] font-bold">{name}</span>
      </div>
    </div>
  )
}

function CardFace({ game, dispatch }: Props) {
  const { phase } = game
  if (phase.name !== 'card') return null
  const card = getCard(phase.deck, phase.id)
  const outcome = cardOutcome(phase.deck, phase.id, phase.die)
  const { name, className, Icon } = DECKS[phase.deck]
  const p = current(game)
  const level = phase.deck === 'apes' && phase.die !== null ? disasterLevel(phase.die) : null

  return (
    <>
      <p className={`-mx-4 -mt-4 flex items-center justify-center gap-2 py-1.5 font-judul font-bold ${className}`}>
        <Icon size={18} strokeWidth={2.5} aria-hidden /> Kartu {name} untuk {p.name}
      </p>
      <h2 className="mt-3 font-judul text-2xl leading-tight font-bold text-balance">{card.title}</h2>
      <p className="mt-1.5 text-sm sm:text-base">{card.text}</p>
      {phase.die !== null ? (
        <div className="mt-3 flex items-center gap-4 rounded-xl bg-langit/50 p-2.5">
          <span className="[--dadu:2.5rem]"><Die value={phase.die} rollKey={phase.die} /></span>
          <div className="min-w-0">
            <p className="font-judul font-bold">
              {level ? LEVELS[level] : phase.die % 2 === 0 ? 'Genap, untung' : 'Ganjil, buntung'}
            </p>
            <p className="text-sm">{outcome?.text}</p>
          </div>
        </div>
      ) : (
        !outcome && (
          <p className="mt-2 text-sm font-bold">
            {phase.deck === 'apes' ? 'Dadu 5-6 tipis, 3-4 lumayan, 1-2 total.' : 'Dadu genap untung, ganjil buntung.'}
          </p>
        )
      )}
      {!p.bot && (
        <div className="mt-3 flex gap-2.5">
          {outcome ? (
            <Btn main onClick={() => dispatch({ type: 'cardOk' })}>
              Terima nasib
            </Btn>
          ) : (
            <>
              <Btn main onClick={() => dispatch({ type: 'cardRoll' })}>
                <Dices size={20} strokeWidth={2.5} aria-hidden /> <span className="whitespace-nowrap">Kocok dadu</span>
              </Btn>
              {phase.deck === 'apes' && p.payung > 0 && (
                <Btn onClick={() => dispatch({ type: 'usePayung' })}>
                  <Umbrella size={20} strokeWidth={2.5} aria-hidden /> Payung Ibu
                </Btn>
              )}
            </>
          )}
        </div>
      )}
    </>
  )
}

function Court({ game, dispatch }: Props) {
  const { phase } = game
  if (phase.name !== 'court') return null
  const p = current(game)
  const verdict = phase.die === null ? null : disasterLevel(phase.die)
  return (
    <>
      <h2 className="font-judul text-2xl font-bold">Sidang dimulai</h2>
      {verdict === null ? (
        <ul className="mt-2 space-y-1 text-sm sm:text-base">
          <li><b>5-6</b> bebas, dapat ganti rugi {rupiah(RULES.courtWin)}</li>
          <li><b>3-4</b> masuk Lapas, denda {rupiah(RULES.courtFine)}</li>
          <li><b>1-2</b> masuk Lapas, setengah uang tunai disita</li>
        </ul>
      ) : (
        <div className="mt-3 flex items-center gap-4">
          <span className="[--dadu:2.75rem]"><Die value={phase.die!} rollKey={phase.die!} /></span>
          <p className={`stempel rounded-full px-4 py-1 font-judul text-xl font-bold ${verdict === 'tipis' ? 'bg-pucuk' : 'bg-senja text-white'}`}>
            {verdict === 'tipis' ? 'Bebas' : verdict === 'lumayan' ? 'Bersalah' : 'Sangat bersalah'}
          </p>
        </div>
      )}
      {!p.bot && (
        <div className="mt-4 flex gap-2.5">
          {verdict === null ? (
            <>
              <Btn main onClick={() => dispatch({ type: 'courtRoll' })}>
                <Dices size={20} strokeWidth={2.5} aria-hidden /> Kocok dadu
              </Btn>
              {p.ordal > 0 && (
                <Btn onClick={() => dispatch({ type: 'useOrdal' })}>
                  <Phone size={18} strokeWidth={2.5} aria-hidden /> Orang dalam
                </Btn>
              )}
            </>
          ) : (
            <Btn main onClick={() => dispatch({ type: 'courtOk' })}>Terima putusan</Btn>
          )}
        </div>
      )}
    </>
  )
}

function LandRow({ game, tile, children }: { game: Game; tile: number; children: ReactNode }) {
  const { level } = game.lands[tile]
  return (
    <li className="flex items-center gap-2 overflow-hidden rounded-xl bg-white pr-1.5">
      <span className="h-12 w-2.5 shrink-0" style={{ background: GROUPS[landAt(tile).group].color }} />
      <span className="min-w-0 flex-1 text-sm leading-tight font-bold">
        {landAt(tile).name}
        <span className="block text-xs font-semibold">
          {['Tanah kosong', '1 rumah', '2 rumah', 'Rumah gedong'][level]}
          {isKing(game, tile) && ', sewa dobel'}
        </span>
      </span>
      {children}
    </li>
  )
}

const smallBtn =
  'min-h-9 shrink-0 rounded-full bg-tinta px-3 text-sm font-bold text-white tabular-nums hover:bg-laut disabled:bg-buih disabled:text-tinta/70'

/** Isi kartu di tengah papan untuk fase yang butuh perhatian pemain. Null kalau cukup tombol dadu. */
function dialog({ game, dispatch }: Props): { className: string; body: ReactNode } | null {
  const { phase } = game
  const p = current(game)
  const mine = landsOf(game, game.turn)

  switch (phase.name) {
    case 'card':
      return { className: 'bg-white', body: <CardFace game={game} dispatch={dispatch} /> }
    case 'court':
      return { className: 'bg-langit', body: <Court game={game} dispatch={dispatch} /> }
    case 'buy': {
      const { price } = landAt(p.pos)
      return {
        className: 'bg-white',
        body: (
          <>
            <Certificate game={game} tile={p.pos} />
            {!p.bot && (
              <div className="mt-3 flex gap-2.5">
                <Btn main disabled={p.cash < price} onClick={() => dispatch({ type: 'buy' })}>
                  {p.cash < price ? 'Uang kurang' : `Beli ${rupiah(price)}`}
                </Btn>
                <Btn onClick={() => dispatch({ type: 'skip' })}>Lewati</Btn>
              </div>
            )}
          </>
        ),
      }
    }
    case 'bill':
      return {
        className: 'bg-white',
        body: (
          <>
            <h2 className="font-judul text-2xl leading-tight font-bold">{phase.title}</h2>
            <p className="mt-1.5 text-sm sm:text-base">{phase.text}</p>
            <p className="mt-2 font-judul text-3xl font-bold tabular-nums">{rupiah(phase.amount)}</p>
            {!p.bot && (
              <div className="mt-3 flex">
                <Btn main onClick={() => dispatch({ type: 'pay' })}>
                  {p.cash >= phase.amount ? 'Bayar' : 'Bayar pakai apa...'}
                </Btn>
              </div>
            )}
          </>
        ),
      }
    case 'tol':
      return {
        className: 'bg-white',
        body: (
          <>
            <h2 className="font-judul text-2xl font-bold">Masuk tol?</h2>
            <p className="mt-1 text-sm sm:text-base">Bayar {rupiah(RULES.toll)} dan keluar di gerbang lain.</p>
            {!p.bot && (
              <div className="mt-3 grid gap-2.5">
                {tollGates(game).filter((t) => t !== p.pos).map((t) => (
                  <Btn key={t} main onClick={() => dispatch({ type: 'tol', tile: t })}>
                    {BOARD[t].kind === 'tol' ? BOARD[t].name : `Tol ${BOARD[t].name}`}
                  </Btn>
                ))}
                <Btn onClick={() => dispatch({ type: 'skip' })}>Lewat jalan biasa</Btn>
              </div>
            )}
          </>
        ),
      }
    case 'build':
      return {
        className: 'bg-buih',
        body: (
          <>
            <h2 className="flex items-center gap-2 font-judul text-2xl font-bold">
              <House strokeWidth={2.5} aria-hidden /> Gajian, mau bangun?
            </h2>
            <p className="mt-1 text-sm">
              Paling banyak dua rumah per tanah. Rumah gedong baru bisa di gajian berikutnya. Uangmu {rupiah(p.cash)}.
            </p>
            {!p.bot && (
              <>
                <ul className="mt-2.5 grid gap-2">
                  {mine.map((t) => {
                    const { level } = game.lands[t]
                    const open = canBuild(game, t)
                    return (
                      <LandRow key={t} game={game} tile={t}>
                        <button type="button" className={smallBtn} disabled={!open} onClick={() => dispatch({ type: 'build', tile: t })}>
                          {level >= 3 ? 'Mentok' : !open && phase.maxed.includes(t) ? 'Gajian depan' : rupiah(buildCost(t, level))}
                        </button>
                      </LandRow>
                    )
                  })}
                </ul>
                <div className="sticky bottom-0 mt-3 flex">
                  <Btn main onClick={() => dispatch({ type: 'doneBuild' })}>Selesai membangun</Btn>
                </div>
              </>
            )}
          </>
        ),
      }
    case 'debt':
      return {
        className: 'bg-[#ffe0d9]',
        body: (
          <>
            <h2 className="font-judul text-2xl leading-tight font-bold">Uangmu kurang</h2>
            <p className="mt-1 text-sm font-semibold">
              {phase.title} {rupiah(phase.amount)}, uangmu {rupiah(p.cash)}. Jual aset ke negara dengan harga separuh. Tanah
              yang dijual tidak bisa dibeli lagi.
            </p>
            {!p.bot && (
              <>
                <ul className="mt-2.5 grid gap-2">
                  {mine.map((t) => (
                    <LandRow key={t} game={game} tile={t}>
                      <button type="button" className={smallBtn} disabled={p.cash >= phase.amount} onClick={() => dispatch({ type: 'sell', tile: t })}>
                        Jual {rupiah(sellValue(game, t))}
                      </button>
                    </LandRow>
                  ))}
                </ul>
                <div className="sticky bottom-0 mt-3 flex">
                  <Btn main disabled={p.cash < phase.amount} onClick={() => dispatch({ type: 'settle' })}>
                    Lunasi {rupiah(phase.amount)}
                  </Btn>
                </div>
              </>
            )}
          </>
        ),
      }
    default:
      return null
  }
}

function RollArea({ game, dispatch }: Props) {
  const { phase } = game
  const p = current(game)
  if (p.bot) return <p className="font-bold">{p.name} sedang berpikir...</p>
  if (phase.name === 'roll')
    return (
      <div className="flex w-full max-w-60">
        <Btn main onClick={() => dispatch({ type: 'roll' })}>
          <Dices size={22} strokeWidth={2.5} aria-hidden /> Kocok dadu
        </Btn>
      </div>
    )
  if (phase.name === 'end')
    return (
      <div className="flex w-full max-w-60">
        <Btn main onClick={() => dispatch({ type: 'end' })}>Akhiri giliran</Btn>
      </div>
    )
  if (phase.name === 'lapas')
    return (
      <div className="flex w-full max-w-md flex-wrap gap-2">
        <Btn main onClick={() => dispatch({ type: 'roll' })}>
          <Dices size={18} strokeWidth={2.5} aria-hidden /> Cari kembar ({p.jail}/3)
        </Btn>
        <Btn disabled={p.cash < RULES.bail} onClick={() => dispatch({ type: 'bail' })}>Tebus {rupiah(RULES.bail)}</Btn>
        {p.ordal > 0 && <Btn onClick={() => dispatch({ type: 'useOrdal' })}>Orang dalam</Btn>}
      </div>
    )
  return null
}

/** Giliran siapa, kabar terakhir, dan tombol dadu. */
export function TurnBar({ game, dispatch }: Props) {
  const p = current(game)
  return (
    <div className="grid w-full justify-items-center gap-1 px-1 sm:gap-2">
      <p className="flex items-center gap-1.5 text-sm font-bold sm:text-base">
        <Pawn id={p.pawn} className="h-7" /> Giliran {p.name}
      </p>
      <p aria-live="polite" className="line-clamp-1 text-xs sm:line-clamp-2 font-semibold sm:text-sm">{game.log[0].text}</p>
      <RollArea game={game} dispatch={dispatch} />
    </div>
  )
}

/** Kartu yang terbuka di atas papan saat pemain harus memutuskan sesuatu. */
export function TurnDialog({ game, dispatch }: Props) {
  const p = current(game)
  const open = dialog({ game, dispatch })
  if (!open) return null
  return (
    <div key={game.phase.name + game.turn} className={`kartu-tengah kartu-masuk ${open.className}`} role="dialog" aria-label={`Giliran ${p.name}`}>
      {p.bot && game.phase.name !== 'card' && (
        <p className="mb-3 flex items-center gap-1.5 text-sm font-bold">
          <Pawn id={p.pawn} className="h-7" /> {p.name}
        </p>
      )}
      {open.body}
    </div>
  )
}

/** Bagian tengah papan 2D: tumpukan kartu, dadu, tombol, dan kartu yang sedang dibuka. */
export function Table({ game, dispatch }: Props) {
  const rolls = game.log.find((l) => l.text.startsWith('Dadu'))?.id ?? 0

  return (
    <>
      <div className="absolute inset-0 flex flex-col items-center justify-evenly p-[2.5%] text-center text-white">
        <div className="relative grid w-full place-items-center">
          <Archipelago className="w-[70%] sm:w-[86%]" />
          <p className="absolute -top-[0.1em] right-[2%] font-judul text-[1.7em] leading-none font-semibold sm:text-[2.4em]">
            WNI Universe <span className="rounded-full bg-koral px-[0.4em] text-tinta">+62</span>
          </p>
        </div>
        <div className="flex w-full items-center justify-evenly">
          <Deck deck="hoki" />
          <div className="flex gap-[1.2em] [--dadu:4.2em] sm:[--dadu:5.4em]">
            <Die value={game.dice[0]} rollKey={rolls} />
            <Die value={game.dice[1]} rollKey={rolls} />
          </div>
          <Deck deck="apes" />
        </div>
        <TurnBar game={game} dispatch={dispatch} />
      </div>
      <TurnDialog game={game} dispatch={dispatch} />
    </>
  )
}
