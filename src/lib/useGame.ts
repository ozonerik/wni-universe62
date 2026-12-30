import { useCallback, useEffect, useMemo, useState } from 'react'
import { botAction } from '../game/bot'
import { act, current, getCard, newGame, wealth } from '../game/engine'
import type { Action, Game, Seat } from '../game/types'
import { calmMotion, diceMs, fxFor, fxMs, holdMs, hopMs, type Fx, type FxEvent } from './fx'
import { AFTER_VOICE_MS, hasPopup, noticeFor, POPUP_AUTO_CLOSE_FAST_MS, POPUP_AUTO_CLOSE_MS, popupMs, type Notice } from './popup'
import { playSound, stopSound, type SoundName } from './sound'
import { BUBBLE_MS, hush, speak, unlockVoice, type Speech, type VoiceState } from './voice'
import {
  clearSave,
  loadFast,
  loadGame,
  loadMuted,
  saveFast,
  saveGame,
  saveMuted,
} from './storage'

function soundFor(prev: Game, next: Game, scene: boolean): SoundName | null {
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
  if (prev.phase.name !== 'moving') return 'click'
  if (!scene) return 'step'
  const { pawn } = prev.players[prev.turn]
  if (prev.phase.first && pawn === 'pakrt') return 'bel'
  if (prev.phase.first && pawn === 'anakkos') return 'klakson'
  return pawn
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
    if (scene) return hopMs(fast, current(game).pawn)
    return fast ? 70 : 170
  }
  if (!current(game).bot) return null
  return fast ? 300 : 850
}

let barId = 0

/** Popup yang sedang tampil, untuk komponen di App dan Table. */
export interface PopupState {
  /** Kabar yang tampil lebih dulu daripada popup fase permainan. */
  notice: Notice | null
  /** Pemain menutup popup yang masih menunggu keputusannya. */
  closed: boolean
  voice: VoiceState
  /** Sisa waktu sebelum popup menutup sendiri. `id` baru berarti hitungannya mulai lagi. */
  bar: { id: number; ms: number } | null
  /** Langkah yang akan diambil komputer, atau satu-satunya langkah yang tersisa. */
  plan: Action | null
  /** Tombol X dan Esc: tutup sekarang juga. */
  close: () => void
  /** Tombol Lanjut: satu langkah maju. */
  proceed: () => void
  reopen: () => void
}

/**
 * `scene` berarti papan 3D sedang tampil, jadi animasinya diberi waktu.
 * `paused` berarti pemain sedang membaca sertifikat atau ditanya mau mengulang.
 */
export function useGame(scene: boolean, paused: boolean) {
  const [game, setGame] = useState<Game | null>(loadGame)
  const [muted, setMuted] = useState(loadMuted)
  const [fast, setFast] = useState(loadFast)
  const [saved, setSaved] = useState(true)
  const [fx, setFx] = useState<Fx | null>(null)
  /** Dialog dan langkah otomatis menunggu selama animasi pembuka. */
  const [hold, setHold] = useState(0)
  const [speech, setSpeech] = useState<Speech | null>(null)
  const [voice, setVoice] = useState<VoiceState>('idle')
  /** Celetukan kartu yang sekarang sudah dibacakan sampai habis. */
  const [heard, setHeard] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  /** Efek dan suara yang menunggu kabar di atas ditutup. */
  const [queued, setQueued] = useState<FxEvent | null>(null)
  /** Keadaan game saat popup-nya ditutup pemain. Begitu game berubah, popup baru tampil lagi. */
  const [closedAt, setClosedAt] = useState<Game | null>(null)
  const [bar, setBar] = useState<PopupState['bar']>(null)

  const plan = useMemo(() => (game ? botAction(game, Math.random) : null), [game])

  useEffect(() => {
    if (game) setSaved(saveGame(game))
  }, [game])

  useEffect(() => {
    document.addEventListener('click', unlockVoice, { capture: true, once: true })
    return () => document.removeEventListener('click', unlockVoice, true)
  }, [])

  /** Jalankan animasi, suara, dan celetukan sebuah kejadian. */
  const present = useCallback(
    (event: FxEvent, at: Game) => {
      if (scene && !calmMotion()) {
        setFx((last) => ({ ...event, id: (last?.id ?? 0) + 1, ms: fxMs(event.kind, fast) }))
        setHold(holdMs(event.kind, fast))
      }
      if (!event.card || at.phase.name !== 'card') return
      const { voiceLine } = getCard(at.phase.deck, event.card)
      setSpeech((last) => ({ id: (last?.id ?? 0) + 1, player: event.player, text: voiceLine }))
      setHeard(false)
      if (muted) return
      speak(voiceLine, at.players[event.player].pawn, fast ? 450 : 750, (state, done) => {
        setVoice(state)
        if (done) setHeard(true)
      })
    },
    [scene, fast, muted],
  )

  /** Satu-satunya jalan perubahan. `from` bisa lebih maju dari yang tampil kalau popup komputer dilewati. */
  const advance = useCallback(
    (from: Game, action: Action) => {
      const next = act(from, action, Math.random)
      if (next === from) return
      const event = fxFor(from, next, action)
      const news = noticeFor(from, next)
      const wait = event !== null && news !== null && event.kind !== news.kind && event.kind !== 'gajian'
      if (next.phase.name !== 'card' || from.phase.name !== 'card' || next.phase.id !== from.phase.id) {
        hush()
        setSpeech(null)
        setHeard(false)
      }
      const name = event && !wait && next.phase.name !== 'over' ? event.kind : soundFor(from, next, scene)
      if (name && !muted) playSound(name, name === 'dice' && fast ? 0.6 : 1)
      if (event && !wait) present(event, next)
      setQueued(wait ? event : null)
      setNotice(news)
      setGame(next)
    },
    [muted, fast, scene, present],
  )

  const dispatch = useCallback((action: Action) => game && advance(game, action), [game, advance])

  const closeNotice = useCallback(() => {
    setNotice(null)
    setQueued(null)
    if (!queued || !game) return
    if (!muted) playSound(queued.kind)
    present(queued, game)
  }, [queued, game, muted, present])

  const proceed = useCallback(() => {
    if (notice) closeNotice()
    else if (plan) dispatch(plan)
  }, [notice, closeNotice, plan, dispatch])

  const close = useCallback(() => {
    if (!game) return
    if (notice) return closeNotice()
    const { phase, turn } = game
    if (current(game).bot && phase.name !== 'over') {
      // Lewati sisa langkah komputer di popup ini, supaya sekali tekan langsung tertutup.
      let at = game
      let action = plan
      for (let i = 0; action && i < 60; i++) {
        const next = act(at, action, Math.random)
        if (next === at || next.phase.name !== phase.name || next.turn !== turn) break
        at = next
        action = botAction(at, Math.random)
      }
      if (action) advance(at, action)
    } else if (popupMs(game, plan ?? { type: 'end' }, fast, false) !== null) {
      proceed()
    } else {
      hush()
      setClosedAt(game)
    }
  }, [game, notice, closeNotice, plan, advance, fast, proceed])

  useEffect(() => {
    if (!speech || voice !== 'idle') return
    const timer = setTimeout(() => setSpeech(null), heard ? AFTER_VOICE_MS : BUBBLE_MS)
    return () => clearTimeout(timer)
  }, [speech, voice, heard])

  useEffect(() => {
    if (hold === 0) return
    const timer = setTimeout(() => setHold(0), hold)
    return () => clearTimeout(timer)
  }, [hold, fx])

  // Pion melangkah sendiri, komputer mengambil keputusan sendiri, dan popup kabar menutup sendiri.
  useEffect(() => {
    if (!game || !plan || hold > 0 || paused) return
    const popup = notice !== null || hasPopup(game)
    // Popup kartu menunggu suaranya selesai dulu.
    if (popup && !notice && voice !== 'idle') return
    const ms = notice
      ? fast ? POPUP_AUTO_CLOSE_FAST_MS : POPUP_AUTO_CLOSE_MS
      : popup ? popupMs(game, plan, fast, heard) : autoDelay(game, fast, scene)
    if (ms === null) return
    if (popup) setBar({ id: ++barId, ms })
    const timer = setTimeout(proceed, ms)
    return () => {
      clearTimeout(timer)
      if (popup) setBar(null)
    }
  }, [game, plan, notice, voice, heard, fast, scene, hold, paused, proceed])

  const popup: PopupState = {
    notice,
    closed: game !== null && closedAt === game,
    voice,
    bar,
    plan,
    close,
    proceed,
    reopen: () => setClosedAt(null),
  }

  return {
    game,
    muted,
    fast,
    saved,
    fx,
    speech,
    popup,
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
      setNotice(null)
      setQueued(null)
      setSpeech(null)
      hush()
      setGame(null)
    },
    toggleMute() {
      if (muted) playSound('click')
      else {
        stopSound()
        hush()
      }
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
