import { ArrowRight, Bot, UserRound } from 'lucide-react'
import { useState } from 'react'
import { PAWNS } from '../data/board'
import type { PawnId, Seat } from '../game/types'
import { Pawn } from './Pawn'

const PAWN_IDS = Object.keys(PAWNS) as PawnId[]
const LENGTHS = [
  { rounds: 15, label: 'Singkat', note: '15 ronde' },
  { rounds: 30, label: 'Sedang', note: '30 ronde' },
  { rounds: null, label: 'Sampai habis', note: 'Tersisa satu' },
]
const option = 'tekan flex cursor-pointer flex-col items-center justify-center bg-white px-2 py-2 text-center font-bold has-checked:bg-ktp has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-terpal'

export function StartScreen({ onStart }: { onStart: (seats: Seat[], maxRounds: number | null) => void }) {
  const [count, setCount] = useState(4)
  const [rounds, setRounds] = useState<number | null>(30)
  const [seats, setSeats] = useState<Seat[]>(() =>
    PAWN_IDS.slice(0, 5).map((pawn, i) => ({ name: '', pawn, bot: i > 0 })),
  )
  const edit = (index: number, change: Partial<Seat>) =>
    setSeats((all) => all.map((seat, i) => (i === index ? { ...seat, ...change } : seat)))

  // Pion berikutnya yang belum dipakai siapa pun.
  const nextPawn = (index: number) => {
    const used = seats.map((s) => s.pawn)
    const from = PAWN_IDS.indexOf(seats[index].pawn)
    const free = PAWN_IDS.map((_, k) => PAWN_IDS[(from + k) % PAWN_IDS.length]).find((id) => !used.includes(id))
    if (free) edit(index, { pawn: free })
  }

  return (
    <form
      className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-8 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12 lg:py-12"
      onSubmit={(e) => {
        e.preventDefault()
        onStart(seats.slice(0, count), rounds)
      }}
    >
      <div>
        <h1 className="font-judul text-6xl leading-[0.88] font-extrabold tracking-tight sm:text-7xl lg:text-8xl">
          WNI
          <br />
          Universe
          <br />
          <span className="kotak mt-3 inline-block -rotate-2 bg-cabai px-4 pt-1 pb-3 text-white">+62</span>
        </h1>
        <p className="mt-7 max-w-md text-lg font-medium">
          Kocok dadu, beli tanah dari Aceh sampai Jayapura, bangun rumah saat gajian, dan hindari pungli, sidang, serta
          Lapas. Yang bertahan paling lama menang. Negara selalu untung.
        </p>
        <div className="mt-6 flex max-w-md items-end justify-between gap-1" aria-hidden>
          {PAWN_IDS.map((id) => (
            <Pawn key={id} id={id} className="w-1/6 max-w-16" />
          ))}
        </div>
      </div>

      <div className="kotak bg-white p-4 sm:p-6">
        <fieldset>
          <legend className="font-judul text-lg font-bold">Jumlah pemain</legend>
          <div className="mt-2 grid grid-cols-4 gap-2.5">
            {[2, 3, 4, 5].map((n) => (
              <label key={n} className={option}>
                <input type="radio" name="jumlah" className="sr-only" checked={count === n} onChange={() => setCount(n)} />
                {n}
              </label>
            ))}
          </div>
        </fieldset>

        <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-2.5">
          {seats.slice(0, count).map((seat, i) => (
            <li key={i} className="flex items-stretch gap-2">
              <button type="button" onClick={() => nextPawn(i)} aria-label={`Ganti pion pemain ${i + 1}, sekarang ${PAWNS[seat.pawn].name}`} className="tekan grid w-12 shrink-0 place-items-center py-0.5" style={{ background: `color-mix(in srgb, ${PAWNS[seat.pawn].color} 45%, white)` }}>
                <Pawn id={seat.pawn} className="h-10" />
              </button>
              <input
                value={seat.name}
                onChange={(e) => edit(i, { name: e.target.value })}
                maxLength={16}
                autoComplete="off"
                aria-label={`Nama pemain ${i + 1}`}
                placeholder={PAWNS[seat.pawn].name}
                className="w-full min-w-0 flex-1 border-[3px] border-tinta bg-white px-3 font-semibold placeholder:text-tinta/65"
              />
              <button type="button" onClick={() => edit(i, { bot: !seat.bot })} aria-label={`Pemain ${i + 1}: ${seat.bot ? 'komputer' : 'orang'}. Tekan untuk mengganti.`} className={`tekan flex w-26 shrink-0 items-center justify-center gap-1.5 text-sm font-bold ${seat.bot ? 'bg-white' : 'bg-pandan'}`}>
                {seat.bot ? <Bot size={18} strokeWidth={2.5} aria-hidden /> : <UserRound size={18} strokeWidth={2.5} aria-hidden />}
                {seat.bot ? 'Komputer' : 'Orang'}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm">Ketuk pion untuk menggantinya. Beberapa orang bisa main bergantian di satu perangkat.</p>

        <fieldset className="mt-5">
          <legend className="font-judul text-lg font-bold">Lama permainan</legend>
          <div className="mt-2 grid grid-cols-3 gap-2.5">
            {LENGTHS.map(({ rounds: value, label, note }) => (
              <label key={label} className={option}>
                <input type="radio" name="lama" className="sr-only" checked={rounds === value} onChange={() => setRounds(value)} />
                <span className="leading-tight">{label}</span>
                <span className="text-xs font-semibold">{note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="tekan mt-6 flex w-full items-center justify-center gap-2 bg-pandan px-5 py-3.5 font-judul text-xl font-extrabold hover:bg-kunyit">
          Mulai main <ArrowRight strokeWidth={3} aria-hidden />
        </button>
      </div>
    </form>
  )
}
