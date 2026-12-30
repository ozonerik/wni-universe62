import { Check, Music, Volume2, VolumeX } from 'lucide-react'
import { pickTrack, setBgmVolume, toggleBgm, useBgm } from '../lib/bgm'
import { TRACKS } from '../lib/bgmTracks'
import { usePopover } from '../lib/usePopover'

/** Tombol musik latar: pilihan lagu, bisu, dan volumenya sendiri. */
export function MusicPicker({ className }: { className: string }) {
  const { open, setOpen, box } = usePopover()
  const { track, muted, volume } = useBgm()
  const percent = Math.round(volume * 100)

  return (
    <div ref={box} className="sm:relative">
      <button type="button" aria-expanded={open} aria-label="Musik latar" title="Musik latar" className={className} onClick={() => setOpen(!open)}>
        <Music size={18} strokeWidth={2.5} className={muted ? 'opacity-40' : ''} aria-hidden /> <span className="hidden xl:inline">Musik</span>
      </button>
      {open && (
        <fieldset className="kartu-masuk absolute inset-x-3 top-full z-30 mt-2 rounded-3xl bg-white p-3 text-tinta shadow-2xl sm:inset-x-auto sm:right-0 sm:w-80">
          <legend className="sr-only">Musik latar</legend>
          <div className="mb-2 flex items-center gap-3">
            <button type="button" aria-label={muted ? 'Nyalakan musik' : 'Matikan musik'} className="tombol grid size-11 shrink-0 place-items-center" onClick={toggleBgm}>
              {muted ? <VolumeX strokeWidth={2.5} aria-hidden /> : <Volume2 strokeWidth={2.5} aria-hidden />}
            </button>
            <input
              type="range" min={0} max={100} step={5} value={percent}
              aria-label="Volume musik" aria-valuetext={`${percent} persen`}
              className="h-11 min-w-0 flex-1 accent-laut"
              onChange={(e) => setBgmVolume(Number(e.target.value) / 100)}
            />
            <span className="w-11 shrink-0 text-right text-sm font-bold tabular-nums">{muted ? 'Mati' : `${percent}%`}</span>
          </div>
          <div className="grid gap-1">
            {TRACKS.map(({ id, name, note }) => (
              <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl px-3 py-1 leading-tight hover:bg-buih has-checked:bg-langit has-focus-visible:outline-3 has-focus-visible:outline-koral">
                <input type="radio" name="musik" className="sr-only" checked={track === id} onChange={() => pickTrack(id)} />
                <span className="flex-1">
                  <span className="block text-sm font-bold">{name}</span>
                  <span className="block text-xs font-medium">{note}</span>
                </span>
                {track === id && <Check size={18} strokeWidth={3} className="shrink-0" aria-hidden />}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  )
}
