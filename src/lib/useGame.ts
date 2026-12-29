import { useCallback, useEffect, useState } from 'react'
import { botAction } from '../game/bot'
import { act, current, newGame, wealth } from '../game/engine'
import type { Action, Game, Seat } from '../game/types'
import { playSound, stopSound, type SoundName } from './sound'
import {
  clearSave,
  loadFast,
  loadGame,
  loadMuted,
  saveFast,
  saveGame,
  saveMuted,
} from './storage'

/** Lama dadu berputar sebelum pion jalan. Samakan dengan transisi `.dadu` di index.css. */
const DICE_MS = 900

function soundFor(prev: Game, next: Game): SoundName | null {
  if (next.phase.name === 'over') return 'over'
  const dieRolled =
    (next.phase.name === 'card' || next.phase.name === 'court') &&
    next.phase.die !== null &&
    'die' in prev.phase &&
    prev.phase.die === null
  if (dieRolled || isRoll(prev, next)) return 'dice'
  if (next.players[prev.turn].jail > 0 && prev.players[prev.turn].jail === 0) return 'bad'
  const gain = wealth(next, prev.turn) - wealth(prev, prev.turn)
  if (gain > 0) return 'good'
  if (gain < 0) return 'bad'
  if (next.phase.name === 'card' && prev.phase.name !== 'card') return 'card'
  if (current(next).cash < current(prev).cash && next.turn === prev.turn) return 'cash'
  return prev.phase.name === 'moving' ? 'step' : 'click'
}

const isRoll = (prev: Game, next: Game) =>
  (prev.phase.name === 'roll' || prev.phase.name === 'lapas') &&
  (next.phase.name === 'moving' || next.phase.name === 'end')

/** Jeda sebelum langkah otomatis berikutnya, atau null kalau menunggu pemain. */
function autoDelay(game: Game, fast: boolean): number | null {
  const { phase } = game
  if (phase.name === 'over') return null
  if (phase.name === 'moving') {
    if (phase.first) return fast ? DICE_MS * 0.6 : DICE_MS
    return fast ? 70 : 170
  }
  if (!current(game).bot) return null
  const base =
    phase.name === 'card' ? 2600 : phase.name === 'court' ? 1800 : phase.name === 'bill' ? 1700 : 850
  return fast ? base * 0.35 : base
}

export function useGame() {
  const [game, setGame] = useState<Game | null>(loadGame)
  const [muted, setMuted] = useState(loadMuted)
  const [fast, setFast] = useState(loadFast)
  const [saved, setSaved] = useState(true)

  useEffect(() => {
    if (game) setSaved(saveGame(game))
  }, [game])

  const dispatch = useCallback(
    (action: Action) => {
      if (!game) return
      const next = act(game, action, Math.random)
      if (next === game) return
      const name = soundFor(game, next)
      if (name && !muted) playSound(name)
      setGame(next)
    },
    [game, muted],
  )

  // Pion melangkah sendiri, dan pemain komputer mengambil keputusan sendiri.
  useEffect(() => {
    if (!game) return
    const delay = autoDelay(game, fast)
    if (delay === null) return
    const timer = setTimeout(() => {
      const action = botAction(game, Math.random)
      if (action) dispatch(action)
    }, delay)
    return () => clearTimeout(timer)
  }, [game, fast, dispatch])

  return {
    game,
    muted,
    fast,
    saved,
    dispatch,
    start(seats: Seat[], maxRounds: number | null) {
      if (!muted) playSound('start')
      setGame(newGame(seats, maxRounds, Math.random))
    },
    restart() {
      if (!muted) playSound('click')
      clearSave()
      setGame(null)
    },
    toggleMute() {
      if (muted) playSound('click')
      else stopSound()
      saveMuted(!muted)
      setMuted(!muted)
    },
    toggleFast() {
      if (!muted) playSound('click')
      saveFast(!fast)
      setFast(!fast)
    },
  }
}
