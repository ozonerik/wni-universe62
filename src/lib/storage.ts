import { EVENTS } from '../data/events'
import type { GameState } from '../game/types'

const SAVE_KEY = 'wni-universe62:save'
const MUTE_KEY = 'wni-universe62:mute'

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

export function loadGame(): GameState | null {
  const raw = read(SAVE_KEY)
  if (!raw) return null
  try {
    const state = JSON.parse(raw) as GameState
    const valid =
      state?.version === 1 &&
      typeof state.name === 'string' &&
      Number.isFinite(state.age) &&
      Number.isFinite(state.stats?.uang) &&
      Array.isArray(state.log) &&
      EVENTS.some((event) => event.id === state.eventId)
    return valid ? state : null
  } catch {
    return null
  }
}

export const saveGame = (state: GameState) => write(SAVE_KEY, JSON.stringify(state))
export const clearSave = () => write(SAVE_KEY, null)

export const loadMuted = () => read(MUTE_KEY) === '1'
export const saveMuted = (muted: boolean) => write(MUTE_KEY, muted ? '1' : '0')
