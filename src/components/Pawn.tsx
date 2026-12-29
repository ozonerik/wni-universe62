import type { ReactNode } from 'react'
import { PAWNS } from '../data/board'
import type { PawnId } from '../game/types'

const INK = '#17130f'
const SKIN = '#e9b48a'
const line = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

const face = (
  <>
    <circle cx="16.5" cy="18" r="1.4" fill={INK} />
    <circle cx="23.5" cy="18" r="1.4" fill={INK} />
    <path d="M17.5 21.6q2.5 1.8 5 0" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
  </>
)
const head = <circle cx="20" cy="17" r="8.6" fill={SKIN} {...line} />

const HEADS: Record<PawnId, ReactNode> = {
  ojol: (
    <>
      {head}
      {face}
      <path d="M10 16a10 10 0 0 1 20 0l-4-2.2H14z" fill="#1e9e4a" {...line} />
      <path d="M20 6.2v7" stroke="#fff" strokeWidth="2.4" />
    </>
  ),
  emak: (
    <>
      <path d="M8.6 28C7 12 12 6.6 20 6.6S33 12 31.4 28z" fill="#d6418f" {...line} />
      <circle cx="20" cy="18" r="6.6" fill={SKIN} {...line} />
      <path d="M14.4 17.6h4.6m2 0h4.6" stroke={INK} strokeWidth="3.4" />
      <path d="M18 22.2h4" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  pakrt: (
    <>
      {head}
      <path d="M11.6 13.4 13 5.4h14l1.4 8z" fill={INK} {...line} />
      <circle cx="16.5" cy="17.6" r="1.4" fill={INK} />
      <circle cx="23.5" cy="17.6" r="1.4" fill={INK} />
      <path d="M15.4 21.8q2.3-2 4.6-.4 2.3-1.6 4.6.4" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  oren: (
    <>
      <path d="M10.4 16 10 5l6.4 4.4h7.2L30 5l-.4 11a9.7 9 0 1 1-19.2 0z" fill="#ff9a3d" {...line} />
      <path d="M20 9.6v3.6M16.4 10l.6 2.6M23.6 10l-.6 2.6" stroke="#b85a10" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14.4 16.4l4 1.4M25.6 16.4l-4 1.4" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16.8" cy="18.6" r="1.3" fill={INK} />
      <circle cx="23.2" cy="18.6" r="1.3" fill={INK} />
      <path d="M17.4 22.6q1.3 1.2 2.6 0 1.3 1.2 2.6 0" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  anakkos: (
    <>
      {head}
      {face}
      <path d="M11 16.6C9.6 8 14 6 16 8c1-3 6-3.600 7-.6 4-1.200 7 3 6 9.200-1-3-3-4.600-5-4.600-4 2-9 .6-10 1.200-1.600.8-2.400 2-3 3.400z" fill="#4a2f1b" {...line} />
      <path d="M13.400 17.8h5.200m2.800 0h5.200" stroke={INK} strokeWidth="1" />
    </>
  ),
  sultan: (
    <>
      {head}
      <path d="M11.400 13.200 10.600 4.600l5 3.600L20 3l4.400 5.200 5-3.600-.8 8.600z" fill="#ffd02e" {...line} />
      <path d="M13 17h6v2.600h-5zM21 17h6l-1 2.600h-5z" fill={INK} />
      <path d="M17.500 22.600q3 1.400 5-.6" fill="none" stroke={INK} strokeWidth="1.600" strokeLinecap="round" />
    </>
  ),
}

/** Pion papan: badan bidak dengan kepala karakternya. */
export function Pawn({ id, className = '' }: { id: PawnId; className?: string }) {
  const { name, color } = PAWNS[id]
  return (
    <svg viewBox="0 0 40 50" className={className} role="img" aria-label={name}>
      <ellipse cx="20" cy="46.400" rx="14" ry="2.600" fill={INK} opacity=".25" />
      <path d="M8 45.400c-1.600-4.600 4-5.400 5.600-9.400 1-2.600 1-6 .8-10h11.200c-.2 4-.2 7.400.8 10 1.600 4 7.200 4.800 5.600 9.400z" fill={color} {...line} />
      <path d="M11.600 40.400h16.800" stroke={INK} strokeWidth="1.600" opacity=".55" />
      {HEADS[id]}
    </svg>
  )
}
