import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { ORIGINS } from '../data/economy'
import { rupiah } from '../lib/format'
import { BAR_STATS, STATS } from './stats'

export function StartScreen({ onStart }: { onStart: (name: string, originId: string) => void }) {
  const [name, setName] = useState('')
  const [originId, setOriginId] = useState(ORIGINS[0].id)

  return (
    <form
      className="mx-auto grid max-w-5xl gap-8 px-4 py-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:py-14"
      onSubmit={(e) => {
        e.preventDefault()
        onStart(name, originId)
      }}
    >
      <div>
        <h1 className="font-judul text-6xl leading-[0.88] font-extrabold tracking-tight sm:text-7xl lg:text-8xl">
          WNI
          <br />
          Universe
          <br />
          <span className="kotak mt-3 inline-block -rotate-2 bg-cabai px-4 pt-1 pb-3 text-white">
            +62
          </span>
        </h1>
        <p className="mt-7 max-w-md text-lg font-medium">
          Kamu baru 18 tahun. Bertahanlah sampai 80 melewati loker aneh, pinjol, kondangan, dan
          pertanyaan "kapan nikah". Harga naik tiap tahun, gaji menyusul kalau sempat.
        </p>
      </div>

      <div className="kotak bg-white p-5 sm:p-6">
        <label htmlFor="nama" className="block font-judul text-lg font-bold">
          Nama sesuai KTP
        </label>
        <input
          id="nama"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
          autoComplete="off"
          placeholder="Fulan"
          className="mt-2 w-full border-[3px] border-tinta bg-white px-3 py-2.5 text-lg font-semibold placeholder:text-tinta/45"
        />

        <fieldset className="mt-6">
          <legend className="font-judul text-lg font-bold">Lahir sebagai</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {ORIGINS.map((origin) => (
              <label
                key={origin.id}
                className="tekan block cursor-pointer bg-white p-3 has-checked:bg-ktp has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-terpal"
              >
                <input
                  type="radio"
                  name="asal"
                  className="sr-only"
                  checked={originId === origin.id}
                  onChange={() => setOriginId(origin.id)}
                />
                <span className="font-judul text-lg leading-tight font-bold">{origin.name}</span>
                <span className="mt-1 block text-sm">{origin.blurb}</span>
                <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold tabular-nums">
                  {rupiah(origin.stats.uang)}
                  {BAR_STATS.map((key) => {
                    const { icon: Icon, label } = STATS[key]
                    return (
                      <span key={key} className="inline-flex items-center gap-1" title={label}>
                        <Icon size={14} strokeWidth={2.75} aria-hidden />
                        <span className="sr-only">{label}</span>
                        {origin.stats[key]}
                      </span>
                    )
                  })}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          className="tekan mt-6 flex w-full items-center justify-center gap-2 bg-pandan px-5 py-3.5 font-judul text-xl font-extrabold hover:bg-kunyit"
        >
          Mulai hidup
          <ArrowRight strokeWidth={3} aria-hidden />
        </button>
      </div>
    </form>
  )
}
