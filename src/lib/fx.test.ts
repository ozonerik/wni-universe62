import { describe, expect, it } from 'vitest'
import { BOARD, LAPAS } from '../data/board'
import { botAction } from '../game/bot'
import { act, newGame } from '../game/engine'
import type { Action, Game } from '../game/types'
import { fxFor, type FxKind } from './fx'

const seats = [
  { name: 'A', pawn: 'ojol', bot: false },
  { name: 'B', pawn: 'emak', bot: false },
] as const

const at = (name: string) => BOARD.findIndex((t) => t.name === name)

/** Pion tinggal satu langkah lagi dari petak tujuan. */
function stepTo(tile: number, change: (g: Game) => void = () => {}) {
  const game = newGame([...seats], null, () => 0.5)
  game.players[0].pos = (tile + 39) % 40
  game.phase = { name: 'moving', left: 1, dir: 1, first: false }
  change(game)
  const next = act(game, { type: 'step' }, () => 0.5)
  return { next, fx: fxFor(game, next, { type: 'step' }) }
}

describe('fxFor', () => {
  it.each([
    ['Tol Jawa', 'tol'],
    ['Pungli', 'pungli'],
    ['Tilang', 'tilang'],
    ['Warkop', 'warkop'],
    ['Sidang', 'sidang'],
    ['Hoki', 'hoki'],
    ['Apes', 'apes'],
    ['Gajian', 'gajian'],
  ])('petak %s memicu efek %s', (name, kind) => {
    expect(stepTo(at(name)).fx).toMatchObject({ kind, tile: at(name), player: 0 })
  })

  it('pajak hanya memicu efek kalau ada yang harus dibayar', () => {
    expect(stepTo(at('Pajak')).fx).toBeNull()
    expect(stepTo(at('Pajak'), (g) => { g.lands[1].owner = 0 }).fx?.kind).toBe('pajak')
  })

  it('pungli diam saja untuk pemilik Bekasi', () => {
    expect(stepTo(at('Pungli'), (g) => { g.lands[at('Bekasi')].owner = 0 }).fx).toBeNull()
  })

  it('tanah biasa dan sekadar menjenguk Lapas tidak punya efek', () => {
    expect(stepTo(at('Medan')).fx).toBeNull()
    expect(stepTo(LAPAS).fx).toBeNull()
  })

  it('vonis bersalah memicu Lapas', () => {
    const { next } = stepTo(at('Sidang'))
    next.phase = { name: 'court', die: 3 }
    const action: Action = { type: 'courtOk' }
    expect(fxFor(next, act(next, action, Math.random), action)).toMatchObject({ kind: 'lapas', tile: LAPAS })
  })

  it('semua jenis efek muncul dalam permainan bot, dan mengocok dadu kartu tidak mengulang kartunya', () => {
    const seen = new Set<FxKind>()
    for (let n = 0; n < 40; n++) {
      let game = newGame(seats.map((s) => ({ ...s, bot: true })), 40, Math.random)
      // Tanpa pemain manusia, permainan tetap jalan sampai batas ronde.
      for (let i = 0; i < 6000 && game.phase.name !== 'over'; i++) {
        const action = botAction(game, Math.random)!
        const next = act(game, action, Math.random)
        const fx = fxFor(game, next, action)
        if (fx) seen.add(fx.kind)
        if (action.type === 'cardRoll' || action.type === 'courtRoll') expect(fx).toBeNull()
        game = next
      }
    }
    expect([...seen].sort()).toEqual(
      ['apes', 'gajian', 'hoki', 'lapas', 'pajak', 'pungli', 'sidang', 'tilang', 'tol', 'warkop'],
    )
  })
})
