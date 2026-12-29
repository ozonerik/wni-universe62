import { useEffect, useState } from 'react'
import { choose, newGame, nextYear } from '../game/engine'
import type { GameState } from '../game/types'
import { playSound, stopSound, type SoundName } from './sound'
import { clearSave, loadGame, loadMuted, saveGame, saveMuted } from './storage'

function soundForResult(state: GameState): SoundName {
  if (state.result?.gamble) return state.result.gamble === 'win' ? 'good' : 'bad'
  const { uang = 0, ...rest } = state.result?.changes ?? {}
  // Setiap 5 juta (harga awal) dianggap setara satu poin stat.
  const score =
    Object.values(rest).reduce((sum, v) => sum + v, 0) + uang / state.priceIndex / 5_000_000
  return score >= 0 ? 'good' : 'bad'
}

export function useGame() {
  const [game, setGame] = useState<GameState | null>(loadGame)
  const [muted, setMuted] = useState(loadMuted)
  const [saved, setSaved] = useState(true)

  // Auto-save setiap kali state berubah.
  useEffect(() => {
    if (game) setSaved(saveGame(game))
  }, [game])

  const sound = (name: SoundName) => {
    if (!muted) playSound(name)
  }

  return {
    game,
    muted,
    saved,
    start(name: string, originId: string) {
      sound('start')
      setGame(newGame(name, originId, new Date().getFullYear()))
    },
    choose(index: number) {
      if (!game) return
      const next = choose(game, index, Math.random)
      if (next === game) return
      sound(soundForResult(next))
      setGame(next)
    },
    advance() {
      if (!game) return
      const next = nextYear(game, Math.random)
      if (next === game) return
      sound(next.phase === 'over' ? 'over' : 'year')
      setGame(next)
    },
    restart() {
      sound('click')
      clearSave()
      setGame(null)
    },
    toggleMute() {
      if (muted) playSound('click')
      else stopSound()
      saveMuted(!muted)
      setMuted(!muted)
    },
  }
}
