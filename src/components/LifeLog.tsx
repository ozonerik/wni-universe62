import type { LogEntry } from '../game/types'

export function LifeLog({ log }: { log: LogEntry[] }) {
  return (
    <section className="kotak bg-white p-4">
      <h2 className="font-judul text-lg font-extrabold">Riwayat hidup</h2>
      {log.length === 0 ? (
        <p className="mt-2 text-sm">Masih kosong, sama seperti kolom pengalaman kerjamu.</p>
      ) : (
        <ol
          tabIndex={0}
          aria-label="Daftar kejadian"
          className="mt-2 max-h-80 divide-y-2 divide-tinta/15 overflow-y-auto lg:max-h-[60vh]"
        >
          {log.toReversed().map((entry) => (
            <li key={entry.age} className="flex gap-3 py-2 text-sm">
              <span className="w-6 shrink-0 font-extrabold tabular-nums">{entry.age}</span>
              <span>
                <span className="font-bold">{entry.title}</span>
                <span className="block">{entry.choice}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
