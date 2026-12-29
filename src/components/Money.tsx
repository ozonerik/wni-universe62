import { useEffect, useRef, useState } from 'react'
import { rupiah, signed } from '../lib/format'

const NOTES = [
  [10_000_000, '10 jt', '#f7b7c8'],
  [5_000_000, '5 jt', '#a8dcf5'],
  [1_000_000, '1 jt', '#bfeecb'],
  [500_000, '500', '#ffd9a8'],
  [100_000, '100', '#d9ccff'],
  [50_000, '50', '#f3eccb'],
] as const

/** Lembaran uang mainan sesuai jumlah uang tunai. */
export function Notes({ amount }: { amount: number }) {
  let rest = amount
  const stacks = NOTES.map(([value, label, color]) => {
    const count = Math.floor(rest / value)
    rest -= count * value
    return { value, label, color, count }
  }).filter((s) => s.count > 0)

  if (stacks.length === 0) return <p className="text-sm font-semibold">Dompet kosong. Isinya cuma struk.</p>
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-3" aria-label={`Uang tunai ${rupiah(amount)}`}>
      {stacks.map(({ value, label, color, count }) => (
        <li key={value} className="relative h-9 w-16" style={{ marginRight: Math.min(count - 1, 4) * 4 }}>
          {Array.from({ length: Math.min(count, 5) }, (_, i) => (
            <span
              key={i}
              className="absolute inset-0 grid place-items-center border-2 border-tinta font-judul text-sm font-extrabold"
              style={{ background: color, translate: `${i * 4}px ${i * -2}px` }}
            >
              {label}
            </span>
          ))}
          <span className="absolute -right-2 -bottom-2 z-1 bg-tinta px-1 text-xs font-bold text-white" style={{ translate: `${Math.min(count - 1, 4) * 4}px` }}>
            ×{count}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Saldo yang memunculkan selisihnya setiap kali berubah. */
export function Balance({ amount, className = '' }: { amount: number; className?: string }) {
  const prev = useRef(amount)
  const [change, setChange] = useState({ key: 0, delta: 0 })

  useEffect(() => {
    const delta = amount - prev.current
    prev.current = amount
    if (delta !== 0) setChange((c) => ({ key: c.key + 1, delta }))
  }, [amount])

  return (
    <span className={`relative tabular-nums ${className}`}>
      {rupiah(amount)}
      {change.delta !== 0 && (
        <span
          key={change.key}
          aria-hidden
          className={`selisih absolute right-0 bottom-full z-20 border-2 border-tinta px-1.5 text-sm font-extrabold whitespace-nowrap ${
            change.delta > 0 ? 'bg-pandan' : 'bg-cabai text-white'
          }`}
        >
          {signed(change.delta, rupiah(change.delta))}
        </span>
      )}
    </span>
  )
}
