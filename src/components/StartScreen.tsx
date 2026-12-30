import { ArrowRight, Bot, CircleHelp, UserRound } from 'lucide-react'
import { useState } from 'react'
import { PAWNS } from '../data/board'
import type { PawnId, Seat } from '../game/types'
import { Archipelago } from './Archipelago'
import { Pawn } from './Pawn'
import { Popup } from './Popup'
import { RulesList } from './Rules'

const PAWN_IDS = Object.keys(PAWNS) as PawnId[]
const LENGTHS = [
  { rounds: 15, label: 'Singkat', note: '15 ronde' },
  { rounds: 30, label: 'Sedang', note: '30 ronde' },
  { rounds: null, label: 'Sampai habis', note: 'Tersisa satu' },
]
const option = 'tombol flex cursor-pointer flex-col items-center justify-center bg-white px-1 text-center font-bold has-checked:bg-laut has-checked:text-white has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-koral'

export const Brand = () => (
  <>
    WNI Universe <span className="inline-block rounded-full bg-koral text-tinta">+62</span>
  </>
)

export function StartScreen({ onStart }: { onStart: (seats: Seat[], maxRounds: number | null) => void }) {
  const [count, setCount] = useState(4)
  const [rounds, setRounds] = useState<number | null>(30)
  const [rules, setRules] = useState(false)
  const [seats, setSeats] = useState<Seat[]>(() =>
    PAWN_IDS.map((pawn, i) => ({ name: '', pawn, bot: i > 0 })),
  )
  const edit = (index: number, change: Partial<Seat>) =>
    setSeats((all) => all.map((seat, i) => (i === index ? { ...seat, ...change } : seat)))

  // Pion berikutnya. Kalau sudah dipakai pemain lain, keduanya bertukar.
  const nextPawn = (index: number) => {
    const mine = seats[index].pawn
    const next = PAWN_IDS[(PAWN_IDS.indexOf(mine) + 1) % PAWN_IDS.length]
    setSeats((all) => all.map((s, i) => (i === index ? { ...s, pawn: next } : s.pawn === next ? { ...s, pawn: mine } : s)))
  }

  return (
    <form
      className="layar-awal"
      onSubmit={(e) => {
        e.preventDefault()
        onStart(seats.slice(0, count), rounds)
      }}
    >
      <div className="awal-sampul di-latar di-latar-besar">
        <h1 className="font-judul leading-[0.95] font-semibold"><Brand /></h1>
        <p>
          Kocok dadu, beli tanah dari Aceh sampai Jayapura, dan bangun rumah saat gajian. Kadang hoki, lebih sering
          apes. Yang bertahan paling lama jadi juragan Nusantara.
        </p>
        <Archipelago className="awal-peta" />
        <div className="awal-pion">
          {PAWN_IDS.map((id) => (
            <Pawn key={id} id={id} />
          ))}
        </div>
      </div>

      <div className="awal-isian panel bg-white">
        <fieldset className="awal-jumlah">
          <legend className="font-judul font-bold">Jumlah pemain</legend>
          <div className="grid grid-cols-5 gap-2">
            {[2, 3, 4, 5, 6].map((n) => (
              <label key={n} className={option}>
                <input type="radio" name="jumlah" className="sr-only" checked={count === n} onChange={() => setCount(n)} />
                {n}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="awal-kursi">
          <ul>
            {seats.slice(0, count).map((seat, i) => (
              <li key={i}>
                <button type="button" onClick={() => nextPawn(i)} aria-label={`Ganti pion pemain ${i + 1}, sekarang ${PAWNS[seat.pawn].name}`} className="tombol grid w-12 shrink-0 place-items-center py-0.5" style={{ background: `color-mix(in srgb, ${PAWNS[seat.pawn].color} 45%, white)` }}>
                  <Pawn id={seat.pawn} />
                </button>
                <input
                  value={seat.name}
                  onChange={(e) => edit(i, { name: e.target.value })}
                  maxLength={16}
                  autoComplete="off"
                  aria-label={`Nama pemain ${i + 1}`}
                  placeholder={PAWNS[seat.pawn].name}
                  className="w-full min-w-0 flex-1 rounded-2xl bg-buih px-3 font-semibold text-ellipsis placeholder:text-tinta/65 sm:px-4"
                />
                <button type="button" onClick={() => edit(i, { bot: !seat.bot })} aria-label={`Pemain ${i + 1}: ${seat.bot ? 'komputer' : 'orang'}. Tekan untuk mengganti.`} className={`awal-jenis tombol flex shrink-0 items-center justify-center gap-1.5 text-sm font-bold ${seat.bot ? 'bg-white' : 'bg-pucuk'}`}>
                  {seat.bot ? <Bot size={18} strokeWidth={2.5} aria-hidden /> : <UserRound size={18} strokeWidth={2.5} aria-hidden />}
                  <span>{seat.bot ? 'Komputer' : 'Orang'}</span>
                </button>
              </li>
            ))}
          </ul>
          <p>Ketuk pion untuk menggantinya. Beberapa orang bisa main bergantian di satu perangkat.</p>
        </div>

        <fieldset className="awal-lama">
          <legend className="font-judul font-bold">Lama permainan</legend>
          <div className="grid grid-cols-3 gap-2">
            {LENGTHS.map(({ rounds: value, label, note }) => (
              <label key={label} className={option}>
                <input type="radio" name="lama" className="sr-only" checked={rounds === value} onChange={() => setRounds(value)} />
                <span className="leading-tight">{label}</span>
                <span className="text-xs font-semibold">{note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="awal-aksi">
          <button type="button" aria-label="Cara main" title="Cara main" onClick={() => setRules(true)} className="tombol flex shrink-0 items-center justify-center gap-1.5 px-3 font-bold">
            <CircleHelp size={20} strokeWidth={2.5} aria-hidden /> <span>Cara main</span>
          </button>
          <button type="submit" className="tombol tombol-utama flex min-w-0 flex-1 items-center justify-center gap-2 px-3 font-judul font-semibold whitespace-nowrap">
            Mulai main <ArrowRight strokeWidth={3} aria-hidden />
          </button>
        </div>
      </div>

      {rules && (
        <div className="awal-aturan" onClick={(e) => e.target === e.currentTarget && setRules(false)}>
          <Popup label="Cara main" onClose={() => setRules(false)}>
            <h2 className="pr-9 font-judul text-2xl font-bold">Cara main</h2>
            <RulesList />
          </Popup>
        </div>
      )}
    </form>
  )
}
