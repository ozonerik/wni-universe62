import { BOARD, LAPAS, RULES } from '../data/board'
import { cardOutcome, current } from '../game/engine'
import type { Action, Game, SpecialKind } from '../game/types'
import { rupiah } from './format'

// ───────────── Semua lama popup diatur di sini ─────────────

/** Popup menutup sendiri setelah sekian milidetik. */
export const POPUP_AUTO_CLOSE_MS = 4500
export const POPUP_AUTO_CLOSE_FAST_MS = 2250
/** Jeda setelah suara kartu selesai, sebelum popup-nya menutup. */
export const AFTER_VOICE_MS = 650
/** Jeda antar langkah di dalam popup yang sama, misalnya komputer membangun beberapa rumah. */
const STEP_MS = 1100
const STEP_FAST_MS = 600

const POPUPS = new Set(['card', 'court', 'buy', 'bill', 'tol', 'build', 'debt'])
export const hasPopup = (game: Game) => POPUPS.has(game.phase.name)

/** Popup yang cuma memberi kabar: tidak ada pilihan, jadi boleh menutup sendiri untuk pemain manusia juga. */
export function isNews(game: Game): boolean {
  const { phase } = game
  if (phase.name === 'bill') return true
  if (phase.name === 'court') return phase.die !== null
  return phase.name === 'card' && cardOutcome(phase.deck, phase.id, phase.die) !== null
}

/** Lama popup tampil sebelum `plan` dijalankan, atau null kalau menunggu keputusan pemain. */
export function popupMs(game: Game, plan: Action, fast: boolean, heard: boolean): number | null {
  if (!current(game).bot && !isNews(game)) return null
  if (heard && game.phase.name === 'card' && game.phase.die === null) return AFTER_VOICE_MS
  if (plan.type === 'build' || plan.type === 'sell') return fast ? STEP_FAST_MS : STEP_MS
  return fast ? POPUP_AUTO_CLOSE_FAST_MS : POPUP_AUTO_CLOSE_MS
}

/** Kabar yang tidak butuh keputusan dan tidak punya fase sendiri di engine. */
export interface Notice {
  kind: SpecialKind
  player: number
  title: string
  text: string
}

const NEWS_TILES = new Set<SpecialKind>(['warkop', 'lapas', 'pajak', 'pungli'])

/** Bandingkan dua keadaan game, seperti `fxFor`. */
export function noticeFor(prev: Game, next: Game): Notice | null {
  if (next.phase.name === 'over') return null
  const player = prev.turn
  const before = prev.players[player]
  const after = next.players[player]
  if (!after.alive) return null

  if (before.jail === 0 && after.jail > 0) {
    return {
      kind: 'lapas',
      player,
      title: 'Masuk Lapas',
      text: `${after.name} ditahan. Bebas kalau dadunya kembar, membayar ${rupiah(RULES.bail)}, atau menunggu tiga giliran.`,
    }
  }
  const arriving = prev.phase.name === 'moving' || prev.phase.name === 'build'
  if (!arriving || next.phase.name === 'moving') return null

  // Kabar petaknya sudah tertulis di Kabar RT, tinggal diambil yang baru.
  const last = prev.log[0]?.id ?? -1
  const tile = BOARD[after.pos]
  const quiet = next.phase.name === 'end' || next.phase.name === 'card'
  const news =
    tile.kind !== 'tanah' && NEWS_TILES.has(tile.kind) && quiet
      ? next.log.filter((entry) => entry.id > last && !/^(Gajian|Semua sudah)/.test(entry.text)).map((entry) => entry.text).reverse().join(' ')
      : ''

  // Kalau ada yang bisa dibangun, gajiannya sudah diumumkan di popup membangun.
  const paid = prev.payday || after.laps > before.laps
  if (paid && next.phase.name !== 'build') {
    return { kind: 'start', player, title: 'Gajian', text: `${rupiah(RULES.salary)} masuk ke dompet ${after.name}. ${news}`.trim() }
  }
  if (!news || tile.kind === 'tanah') return null
  return { kind: tile.kind, player, title: after.pos === LAPAS ? 'Menjenguk Lapas' : tile.name, text: news }
}
