import { BOARD, PAWNS } from '../data/board'
import type { Game } from '../game/types'
import type { BgmState } from './bgm'
import { trackOf } from './bgmTracks'

const SAVE_KEY = 'wni-universe62:papan'
const MUTE_KEY = 'wni-universe62:mute'
const FAST_KEY = 'wni-universe62:cepat'
const THEME_KEY = 'wni-universe62:tema'
const BGM_KEY = 'wni-universe62:musik'

// localStorage bisa melempar error (mode privat, kuota penuh). Game tetap jalan tanpa simpanan.
function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null): boolean {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

/** Simpanan sebelum kartu berganti nama memakai kunci takdir, musibah, dan doa. */
function upgrade(raw: string): string {
  return raw
    .replaceAll('"takdir"', '"hoki"')
    .replaceAll('"musibah"', '"apes"')
    .replaceAll('"doa":', '"payung":')
    .replaceAll('"doa-', '"payung-')
    .replaceAll('"etilang"', '"motor-lama"')
    .replaceAll('"macet"', '"palang"')
}

export function loadGame(): Game | null {
  const raw = read(SAVE_KEY)
  if (!raw) return null
  try {
    const game = JSON.parse(upgrade(raw)) as Game
    const valid =
      game?.version === 1 &&
      Array.isArray(game.log) &&
      typeof game.phase?.name === 'string' &&
      game.turn < game.players.length &&
      game.players.every((p) => p.pawn in PAWNS && Number.isFinite(p.cash) && p.pos in BOARD) &&
      BOARD.every((tile, i) => tile.kind !== 'tanah' || game.lands[i] !== undefined)
    return valid ? game : null
  } catch {
    return null
  }
}

export const saveGame = (game: Game) => write(SAVE_KEY, JSON.stringify(game))
export const clearSave = () => write(SAVE_KEY, null)

export const loadMuted = () => read(MUTE_KEY) === '1'
export const saveMuted = (muted: boolean) => write(MUTE_KEY, muted ? '1' : '0')
export const loadFast = () => read(FAST_KEY) === '1'
export const saveFast = (fast: boolean) => write(FAST_KEY, fast ? '1' : '0')
export const loadTheme = () => read(THEME_KEY)
export const saveTheme = (id: string) => write(THEME_KEY, id)

export function loadBgm(): BgmState {
  let saved: Partial<BgmState> | null = null
  try {
    saved = JSON.parse(read(BGM_KEY) ?? 'null')
  } catch {
    // Simpanan rusak: pakai bawaan.
  }
  const volume = Number(saved?.volume ?? 0.5)
  return {
    track: trackOf(saved?.track ?? null).id,
    muted: saved?.muted === true,
    volume: volume >= 0 && volume <= 1 ? volume : 0.5,
  }
}
export const saveBgm = (bgm: BgmState) => write(BGM_KEY, JSON.stringify(bgm))
