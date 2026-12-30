import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import type { VoiceState } from '../lib/voice'

/** Gelombang suara yang bergerak selama kalimat dibacakan. */
export function SoundWave({ state }: { state: VoiceState }) {
  if (state === 'idle') return null
  return (
    <span role="img" aria-label={state === 'playing' ? 'Sedang dibacakan' : 'Menyiapkan suara'} className={`gelombang ${state === 'loading' ? 'gelombang-tunggu' : ''}`}>
      <i /><i /><i /><i /><i />
    </span>
  )
}

/** Bingkai semua popup: ikon X, tombol Esc, tombol di bawah, dan bilah sisa waktu. */
export function Popup({ label, className = 'bg-white', role = 'dialog', active = true, footer, bar, onClose, children }: {
  label: string
  className?: string
  role?: 'dialog' | 'alertdialog'
  /** Hanya popup teratas yang menanggapi Esc. */
  active?: boolean
  footer?: ReactNode
  bar?: { id: number; ms: number } | null
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    if (!active) return
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [active, onClose])

  return (
    <div className={`kartu-tengah kartu-masuk ${className}`} role={role} aria-label={label}>
      <div className="kartu-isi">{children}</div>
      {footer && <div className="flex flex-wrap gap-2.5 px-4 pb-4">{footer}</div>}
      <button type="button" onClick={onClose} aria-label="Tutup popup" title="Tutup" className="absolute top-1 right-1 grid size-10 place-items-center rounded-full">
        <span className="grid size-8 place-items-center rounded-full bg-white text-tinta shadow-md"><X size={18} strokeWidth={3} aria-hidden /></span>
      </button>
      {bar && <span key={bar.id} aria-hidden className="sisa-waktu" style={{ animationDuration: `${bar.ms}ms` }} />}
    </div>
  )
}
