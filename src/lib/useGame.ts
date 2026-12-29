import { useCallback, useEffect, useState } from 'react'
import { botAction } from '../game/bot'
import { act, current, newGame, wealth } from '../game/engine'
import type { Action, Game, Seat } from '../game/types'
import { calmMotion, diceMs, fxFor, fxMs, holdMs, hopMs, type Fx } from './fx'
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
function autoDelay(game: Game, fast: boolean, scene: boolean): number | null {
  const { phase } = game
  if (phase.name === 'over') return null
  if (phase.name === 'moving') {
    if (phase.first) return diceMs(fast)
    if (scene) return hopMs(fast)
    return fast ? 70 : 170
  }
  if (!current(game).bot) return null
  const base =
    phase.name === 'card' ? 2600 : phase.name === 'court' ? 1800 : phase.name === 'bill' ? 1700 : 850
  return fast ? base * 0.35 : base
}

/** `scene` berarti papan 3D sedang tampil, jadi animasinya diberi waktu. */
export function useGame(scene: boolean) {
  const [game, setGame] = useState<Game | null>(loadGame)
  const [muted, setMuted] = useState(loadMuted)
  const [fast, setFast] = useState(loadFast)
  const [saved, setSaved] = useState(true)
  const [fx, setFx] = useState<Fx | null>(null)
  /** Dialog dan langkah otomatis menunggu selama animasi pembuka. */
  const [hold, setHold] = useState(0)

  useEffect(() => {
    if (game) setSaved(saveGame(game))
  }, [game])

  const dispatch = useCallback(
    (action: Action) => {
      if (!game) return
      const next = act(game, action, Math.random)
      if (next === game) return
      const event = fxFor(game, next, action)
      const name = event && next.phase.name !== 'over' ? event.kind : soundFor(game, next)
      if (name && !muted) playSound(name, name === 'dice' && fast ? 0.6 : 1)
      if (event && scene && !calmMotion()) {
        setFx((last) => ({ ...event, id: (last?.id ?? 0) + 1, ms: fxMs(event.kind, fast) }))
        setHold(holdMs(event.kind, fast))
      }
      setGame(next)
    },
    [game, muted, fast, scene],
  )

  useEffect(() => {
    if (hold === 0) return
    const timer = setTimeout(() => setHold(0), hold)
    return () => clearTimeout(timer)
  }, [hold, fx])

  // Pion melangkah sendiri, dan pemain komputer mengambil keputusan sendiri.
  useEffect(() => {
    if (!game || hold > 0) return
    const delay = autoDelay(game, fast, scene)
    if (delay === null) return
    const timer = setTimeout(() => {
      const action = botAction(game, Math.random)
      if (action) dispatch(action)
    }, delay)
    return () => clearTimeout(timer)
  }, [game, fast, scene, hold, dispatch])

  return {
    game,
    muted,
    fast,
    saved,
    fx,
    holding: hold > 0,
    dispatch,
    start(seats: Seat[], maxRounds: number | null) {
      if (!muted) playSound('start')
      setGame(newGame(seats, maxRounds, Math.random))
    },
    restart() {
      if (!muted) playSound('click')
      clearSave()
      setHold(0)
      setFx(null)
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
