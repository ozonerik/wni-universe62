import type { Action, Game, PawnId } from '../game/types'
import { BOARD, LAPAS } from '../data/board'
import { isToll } from '../game/engine'

/** Kejadian di papan yang punya animasi dan suara sendiri. */
export type FxKind =
  | 'tol'
  | 'pungli'
  | 'lapas'
  | 'sidang'
  | 'tilang'
  | 'pajak'
  | 'warkop'
  | 'gajian'
  | 'hoki'
  | 'apes'

export interface FxEvent {
  kind: FxKind
  tile: number
  player: number
  /** Kartu yang terbuka, untuk Hoki dan Apes. */
  card?: string
}

export interface Fx extends FxEvent {
  id: number
  /** Lama animasi dalam milidetik. */
  ms: number
}

/** Bandingkan dua keadaan game. Engine tidak perlu tahu soal animasi sama sekali. */
export function fxFor(prev: Game, next: Game, action: Action): FxEvent | null {
  const player = prev.turn
  const before = prev.players[player]
  const after = next.players[player]
  const event = (kind: FxKind, tile = after.pos): FxEvent => ({ kind, tile, player })
  const { phase } = next

  if (before.jail === 0 && after.jail > 0) return event('lapas', LAPAS)
  if (action.type === 'step' && after.pos === 0 && after.cash > before.cash) return event('gajian')
  if (phase.name === 'card') {
    return action.type === 'cardRoll' ? null : { ...event(phase.deck), card: phase.id }
  }
  if (phase.name === 'court') return prev.phase.name === 'court' ? null : event('sidang')
  if (action.type === 'tol') return event('tol')

  const from = prev.phase.name
  const landed =
    ((from === 'moving' || from === 'build') && phase.name !== 'moving' && phase.name !== 'build') ||
    (from === 'card' && (phase.name === 'bill' || phase.name === 'tol'))
  if (!landed) return null
  if (isToll(next, after.pos)) return event('tol')
  const { kind } = BOARD[after.pos]
  if (kind === 'warkop') return event(kind)
  if ((kind === 'pungli' || kind === 'tilang' || kind === 'pajak') && phase.name === 'bill') return event(kind)
  return null
}

export const fxMs = (kind: FxKind, fast: boolean) =>
  kind === 'hoki' || kind === 'apes' ? (fast ? 800 : 1150) : fast ? 850 : 1400

/** Lama dialog menunggu supaya animasinya sempat terlihat. Kartu ditunggu sampai selesai terbang. */
export function holdMs(kind: FxKind, fast: boolean): number {
  if (kind === 'gajian' || kind === 'warkop') return fast ? 300 : 650
  if (kind === 'hoki' || kind === 'apes') return fxMs(kind, fast)
  return fast ? 450 : 900
}

export const DICE_MS = 900
export const diceMs = (fast: boolean) => (fast ? DICE_MS * 0.6 : DICE_MS)
/** Watak berkendara: Abang Ojol ngebut, Pak RT santai, angkot Anak Kos sebentar-sebentar ngetem. */
const PACE: Record<PawnId, number> = { ojol: 200, emak: 230, pakrt: 320, oren: 250, sultan: 220, anakkos: 320 }
/** Jeda antar petak di papan 3D, sekaligus lama pion pindah satu petak. */
export const hopMs = (fast: boolean, pawn: PawnId) => PACE[pawn] * (fast ? 0.45 : 1)

export const calmMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
