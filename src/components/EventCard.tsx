import { ArrowRight, Dices, Lock } from 'lucide-react'
import { gambleChance, getEvent, meets } from '../game/engine'
import type { Category, Choice, GameState, StatKey } from '../game/types'
import { percent, rupiah, signed } from '../lib/format'
import { STATS } from './stats'

const CATEGORY_COLORS: Record<Category, string> = {
  Karier: 'bg-terpal text-white',
  Keluarga: 'bg-pandan',
  Asmara: 'bg-permen',
  Duit: 'bg-jeruk',
  Kesehatan: 'bg-cabai text-white',
  Tetangga: 'bg-ktp',
  Birokrasi: 'bg-tinta text-white',
  Internet: 'bg-permen',
  Politik: 'bg-cabai text-white',
}

function lockReason(game: GameState, choice: Choice): string {
  const req = choice.requires
  for (const [key, min] of Object.entries(req?.minStats ?? {})) {
    if (key === 'uang') {
      const needed = min * game.priceIndex
      if (game.stats.uang < needed) return `Butuh uang ${rupiah(needed)}`
    } else if (game.stats[key as StatKey] < min) {
      return `Butuh ${STATS[key as StatKey].label} ${min}`
    }
  }
  if (req?.flags?.includes('bpjsAktif')) return 'Butuh BPJS aktif'
  if (req?.flags?.includes('sarjana')) return 'Butuh ijazah sarjana'
  if (req?.jobs || req?.notJobs) return 'Tidak cocok dengan pekerjaanmu sekarang'
  return 'Belum memenuhi syarat'
}

function ChoiceButton({
  game,
  choice,
  onClick,
}: {
  game: GameState
  choice: Choice
  onClick: () => void
}) {
  const open = meets(game, choice.requires)
  const chance = gambleChance(game, choice)
  const cost = choice.outcome?.effects.uang ?? 0

  return (
    <button
      type="button"
      disabled={!open}
      onClick={onClick}
      className="tekan w-full bg-white px-4 py-3 text-left hover:bg-kunyit disabled:border-dashed disabled:bg-neutral-100 disabled:shadow-none"
    >
      <span className={`block text-lg leading-snug font-bold ${open ? '' : 'text-tinta/65'}`}>
        {choice.label}
      </span>
      {!open && (
        <span className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
          <Lock size={14} strokeWidth={2.75} aria-hidden />
          {lockReason(game, choice)}
        </span>
      )}
      {open && chance !== null && (
        <span className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
          <Dices size={16} strokeWidth={2.5} aria-hidden />
          Peluang berhasil {percent(Math.round(chance * 100) / 100)}
        </span>
      )}
      {open && cost < 0 && (
        <span className="mt-1 block text-sm font-semibold">
          Biaya {rupiah(-cost * game.priceIndex)}
        </span>
      )}
    </button>
  )
}

function Changes({ game }: { game: GameState }) {
  const entries = Object.entries(game.result?.changes ?? {}) as [StatKey, number][]
  return (
    <ul className="mt-5 flex flex-wrap gap-2">
      {entries.map(([key, value]) => {
        const { label, icon: Icon } = STATS[key]
        const text = key === 'uang' ? rupiah(value) : String(Math.round(value))
        return (
          <li
            key={key}
            className={`flex items-center gap-1.5 border-2 border-tinta px-2.5 py-1 text-sm font-bold tabular-nums ${
              value > 0 ? 'bg-pandan' : 'bg-cabai text-white'
            }`}
          >
            <Icon size={16} strokeWidth={2.5} aria-hidden />
            {label} {signed(value, text)}
          </li>
        )
      })}
    </ul>
  )
}

interface Props {
  game: GameState
  onChoose: (index: number) => void
  onAdvance: () => void
}

export function EventCard({ game, onChoose, onAdvance }: Props) {
  const event = getEvent(game.eventId)
  const fill = (text: string) => text.replaceAll('{nama}', game.name)

  return (
    <article className="kotak bg-white">
      <p
        className={`border-b-[3px] border-tinta px-5 py-1.5 font-judul font-bold ${CATEGORY_COLORS[event.category]}`}
      >
        {event.category}
      </p>
      <div className="p-5 sm:p-7">
        <h2 className="font-judul text-3xl leading-[1.05] font-extrabold text-balance sm:text-4xl">
          {fill(event.title)}
        </h2>

        {game.result ? (
          <div aria-live="polite">
            <p className="mt-3 font-semibold">Pilihanmu: {game.result.choice}</p>
            {game.result.gamble && (
              <p
                className={`stempel mt-4 inline-block -rotate-3 border-4 px-3 py-0.5 font-judul text-2xl font-extrabold ${
                  game.result.gamble === 'win'
                    ? 'border-green-700 text-green-700'
                    : 'border-red-700 text-red-700'
                }`}
              >
                {game.result.gamble === 'win' ? 'BERHASIL' : 'GAGAL TOTAL'}
              </p>
            )}
            <p className="mt-4 max-w-prose text-lg leading-relaxed">{fill(game.result.text)}</p>
            <Changes game={game} />
            <button
              type="button"
              autoFocus
              onClick={onAdvance}
              className="tekan mt-7 flex w-full items-center justify-center gap-2 bg-pandan px-5 py-3.5 font-judul text-xl font-extrabold hover:bg-kunyit sm:w-auto"
            >
              {game.endingId ? 'Hadapi kenyataan' : `Lanjut ke usia ${game.age + 1}`}
              <ArrowRight strokeWidth={3} aria-hidden />
            </button>
          </div>
        ) : (
          <>
            <p className="mt-4 max-w-prose text-lg leading-relaxed">{fill(event.text)}</p>
            <div className="mt-6 grid gap-3.5">
              {event.choices.map((choice, i) => (
                <ChoiceButton
                  key={choice.label}
                  game={game}
                  choice={choice}
                  onClick={() => onChoose(i)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </article>
  )
}
