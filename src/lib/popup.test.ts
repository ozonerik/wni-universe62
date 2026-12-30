import { describe, expect, it } from 'vitest'
import { BOARD, LAPAS } from '../data/board'
import { act, newGame } from '../game/engine'
import type { Action, Game, Phase } from '../game/types'
import { AFTER_VOICE_MS, noticeFor, POPUP_AUTO_CLOSE_FAST_MS, POPUP_AUTO_CLOSE_MS, popupMs } from './popup'

const game = (bot: boolean, phase: Phase): Game => ({
  ...newGame([{ name: 'A', pawn: 'ojol', bot }, { name: 'B', pawn: 'emak', bot: false }], null, () => 0.5),
  phase,
})
const bill: Phase = { name: 'bill', title: 'Tilang', text: '', amount: 1, to: 'negara' }
const pay: Action = { type: 'pay' }

describe('popupMs', () => {
  it('memberi waktu baca, lebih singkat di mode cepat', () => {
    for (const bot of [true, false]) {
      expect(popupMs(game(bot, bill), pay, false, false)).toBe(POPUP_AUTO_CLOSE_MS)
      expect(popupMs(game(bot, bill), pay, true, false)).toBe(POPUP_AUTO_CLOSE_FAST_MS)
    }
  })

  it('tidak pernah mengambil keputusan untuk pemain manusia', () => {
    const choices: Phase[] = [
      { name: 'buy' }, { name: 'tol' }, { name: 'build', maxed: [] }, { name: 'court', die: null },
      { name: 'debt', title: '', amount: 1, to: 'negara' },
    ]
    for (const phase of choices) expect(popupMs(game(false, phase), pay, false, false)).toBeNull()
  })

  it('menutup sebentar setelah suara kartu selesai, tapi hasil dadunya tetap diberi waktu baca', () => {
    const card: Phase = { name: 'card', deck: 'hoki', id: 'thr', die: null }
    expect(popupMs(game(true, card), { type: 'cardOk' }, true, true)).toBe(AFTER_VOICE_MS)
    expect(popupMs(game(true, { ...card, die: 4 }), { type: 'cardOk' }, false, true)).toBe(POPUP_AUTO_CLOSE_MS)
  })
})

describe('noticeFor', () => {
  const at = (name: string) => BOARD.findIndex((t) => t.name === name)
  const land = (tile: number, change: (g: Game) => void = () => {}) => {
    const g = game(false, { name: 'moving', left: 1, dir: 1, first: false })
    g.players[0].pos = (tile + 39) % 40
    change(g)
    return noticeFor(g, act(g, { type: 'step' }, () => 0.5))
  }

  it('mengabarkan petak yang tidak punya popup sendiri', () => {
    expect(land(at('Warkop'))).toMatchObject({ kind: 'warkop', text: 'Ngopi di warkop. Gratis numpang Wi-Fi.' })
    expect(land(LAPAS)).toMatchObject({ kind: 'lapas', title: 'Menjenguk Lapas' })
    expect(land(at('Pajak'))?.kind).toBe('pajak')
    expect(land(at('Tilang'))).toBeNull()
    expect(land(at('Medan'))).toBeNull()
  })

  it('mengabarkan gajian sekali setelah pion berhenti', () => {
    expect(land(0)).toMatchObject({ kind: 'start', title: 'Gajian' })
    expect(land(at('Medan'), (g) => { g.payday = true })?.kind).toBe('start')
    expect(land(at('Warkop'), (g) => { g.payday = true })?.text).toMatch(/masuk ke dompet A\. Ngopi/)
    expect(land(at('Medan'), (g) => { g.payday = true; g.lands[1].owner = 0 })).toBeNull()
  })

  it('mengabarkan masuk Lapas', () => {
    const g = game(false, { name: 'court', die: 3 })
    expect(noticeFor(g, act(g, { type: 'courtOk' }, () => 0.5))?.title).toBe('Masuk Lapas')
  })
})
