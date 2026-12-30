import { Check, Palette } from 'lucide-react'
import { THEMES, themeUrl, type Theme, type ThemeId } from '../lib/themes'
import { usePopover } from '../lib/usePopover'

/** Lebar contoh, cukup kecil supaya motif besar pun kelihatan utuh. */
const sample = ([w, h]: Theme['size']) => {
  const wide = Math.min(w * 0.6, 170)
  return `${wide}px ${(wide * h) / w}px`
}

/** Tombol palet dan pilihan latar. Contohnya memakai motif yang sama dengan latar aslinya. */
export function ThemePicker({ value, onChange, className }: { value: ThemeId; onChange: (id: ThemeId) => void; className: string }) {
  const { open, setOpen, box } = usePopover()

  return (
    <div ref={box} className="sm:relative">
      <button type="button" aria-expanded={open} aria-label="Ganti tema latar" className={className} onClick={() => setOpen(!open)}>
        <Palette size={18} strokeWidth={2.5} aria-hidden /> <span className="hidden xl:inline">Tema</span>
      </button>
      {open && (
        <fieldset className="kartu-masuk absolute inset-x-3 top-full z-30 mt-2 rounded-3xl bg-white p-3 shadow-2xl sm:inset-x-auto sm:right-0 sm:w-96">
          <legend className="sr-only">Tema latar</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {THEMES.map((theme) => (
              <label key={theme.id} className="cursor-pointer rounded-2xl p-1 pb-1.5 text-sm leading-tight font-bold hover:bg-buih has-checked:bg-langit has-focus-visible:outline-3 has-focus-visible:outline-koral">
                <input type="radio" name="tema" className="sr-only" checked={value === theme.id} onChange={() => onChange(theme.id)} />
                <span
                  className="relative mb-1.5 block h-16 rounded-xl"
                  style={{ background: `${theme.base} url("${themeUrl(theme)}") center / ${sample(theme.size)}` }}
                >
                  {value === theme.id && (
                    <span className="absolute right-1 bottom-1 grid size-6 place-items-center rounded-full bg-white"><Check size={16} strokeWidth={3} aria-hidden /></span>
                  )}
                </span>
                <span className="block px-1">{theme.name}</span>
                <span className="block px-1 text-xs font-medium">{theme.note}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  )
}
