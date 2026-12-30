import { describe, expect, it } from 'vitest'
import { BEKASI, BOARD, GROUPS, LAPAS, RULES } from '../data/board'
import { APES, HOKI } from '../data/cards'
import { botAction } from './bot'
import { act, landAt, landsOf, newGame, ranking, rentOf, type Rng } from './engine'
import { rupiah } from '../lib/format'
import type { Action, Game, Phase, Seat } from './types'

function seeded(seed: number): Rng {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const PAWN_IDS = ['ojol', 'emak', 'pakrt', 'oren', 'anakkos', 'sultan'] as const
const seats = (n: number, bot = true): Seat[] =>
  PAWN_IDS.slice(0, n).map((pawn) => ({ name: '', pawn, bot }))

/** Rng yang menghasilkan mata dadu tertentu. */
const dice = (...faces: number[]): Rng => () => ((faces.shift() ?? 1) - 0.5) / 6

const fresh = (n = 2) => newGame(seats(n, false), null, seeded(1))
const at = (phase: Phase, edit?: (g: Game) => void): Game => {
  const g = fresh()
  g.phase = phase
  edit?.(g)
  return g
}
const walkAll = (g: Game) => {
  while (g.phase.name === 'moving') g = act(g, { type: 'step' }, seeded(3))
  return g
}

describe('papan dan kartu', () => {
  it('setiap kartu punya celetukan sendiri yang enak dibacakan', () => {
    const lines = [...HOKI, ...APES].map((c) => c.voiceLine)
    expect(new Set(lines.map((l) => l.toLowerCase())).size).toBe(HOKI.length + APES.length)
    for (const line of lines) {
      expect(line.length).toBeGreaterThan(20)
      expect(line.length).toBeLessThanOrEqual(90)
      // Angka dan singkatan rupiah sering salah dibaca mesin suara.
      expect(line).not.toMatch(/\d|Rp|\bjt\b|\brb\b/)
    }
  })

  it('punya 40 petak, 24 tanah, dan empat tanah per pulau', () => {
    expect(BOARD).toHaveLength(40)
    for (const group of Object.keys(GROUPS)) {
      expect(BOARD.filter((t) => t.kind === 'tanah' && t.group === group)).toHaveLength(4)
    }
    expect([0, 10, 20, 30].map((i) => BOARD[i].kind)).toEqual(['start', 'lapas', 'warkop', 'pengadilan'])
  })

  it('jumlah kartu melebihi 40 Hoki dan 23 Apes', () => {
    expect(HOKI.length).toBeGreaterThan(40)
    expect(APES.length).toBeGreaterThan(23)
  })

  it('id kartu unik dan tujuannya ada di papan', () => {
    for (const deck of [HOKI, APES]) expect(new Set(deck.map((c) => c.id)).size).toBe(deck.length)
    for (const card of HOKI) expect(card.effect?.goTo ?? 0).toBeGreaterThanOrEqual(0)
  })

  it('nominal di teks kartu cocok dengan akibatnya', () => {
    const outcomes = [
      ...HOKI.flatMap((c) => (c.effect ? [{ text: c.text, effect: c.effect }] : [c.even, c.odd])),
      ...APES.flatMap((c) => [c.tipis, c.lumayan, c.total]),
    ]
    for (const { text, effect } of outcomes) {
      const { cash, perLand, perHouse, eachPlayer } = effect
      for (const amount of [cash, perLand, perHouse, eachPlayer]) {
        if (amount) expect(text.replaceAll('\u00a0', ' ')).toContain(rupiah(Math.abs(amount)).replaceAll('\u00a0', ' '))
      }
      if (cash) expect(text).toMatch(cash > 0 ? /[Tt]erima/ : /[Bb]ayar|[Gg]anti rugi/)
      if (effect.steps) expect(text).toMatch(effect.steps > 0 ? /Maju/ : /Mundur/)
      if (effect.court) expect(text).toMatch(/sidang|meja hijau/)
    }
  })
})

describe('aturan', () => {
  it('membeli tanah memindahkan uang dan kepemilikan', () => {
    const g = act(at({ name: 'buy' }, (s) => { s.players[0].pos = 1 }), { type: 'buy' }, seeded(1))
    expect(g.lands[1].owner).toBe(0)
    expect(g.players[0].cash).toBe(RULES.startCash - landAt(1).price)
    expect(g.phase.name).toBe('end')
  })

  it('sewa masuk ke pemilik, tetapi ke negara kalau pemilik di Lapas', () => {
    for (const jail of [0, 1]) {
      let g = at({ name: 'moving', left: 1, dir: 1, first: true }, (s) => {
        s.lands[1].owner = 1
        s.players[1].jail = jail
      })
      g = act(act(g, { type: 'step' }, seeded(1)), { type: 'pay' }, seeded(1))
      const rent = rentOf(g, 1)
      expect(g.players[0].cash).toBe(RULES.startCash - rent)
      expect(g.players[1].cash).toBe(RULES.startCash + (jail ? 0 : rent))
      expect(g.negara).toBe(jail ? rent : 0)
    }
  })

  it('tiga tanah sepulau membuat sewa dobel', () => {
    const g = fresh()
    g.lands[1].owner = g.lands[3].owner = 0
    const before = rentOf(g, 1)
    g.lands[4].owner = 0
    expect(rentOf(g, 1)).toBe(before * 2)
  })

  it('lewat Start gajian, dan rumah gedong harus menunggu gajian berikutnya', () => {
    let g = at({ name: 'moving', left: 2, dir: 1, first: true }, (s) => {
      s.players[0].pos = 38
      s.lands[1].owner = 0
    })
    g = walkAll(g)
    expect(g.phase.name).toBe('build')
    expect(g.players[0].cash).toBe(RULES.startCash + RULES.salary)
    const build: Action = { type: 'build', tile: 1 }
    g = act(act(g, build, seeded(1)), build, seeded(1))
    expect(g.lands[1].level).toBe(2)
    expect(act(g, build, seeded(1))).toBe(g)
  })

  it('dadu kembar ditukar satu kartu Hoki', () => {
    let g = act(fresh(), { type: 'roll' }, dice(5, 5))
    g = walkAll(g)
    expect(g.players[0].pos).toBe(LAPAS)
    expect(g.phase).toMatchObject({ name: 'card', deck: 'hoki' })
    expect(g.players[0].jail).toBe(0)
  })

  it('keluar dari Lapas otomatis di giliran ketiga', () => {
    let g = at({ name: 'lapas' }, (s) => { s.players[0].jail = 1; s.players[0].pos = LAPAS })
    for (let i = 0; i < 2; i++) {
      g = act(g, { type: 'roll' }, dice(1, 2))
      expect(g.phase.name).toBe('end')
      g = { ...g, phase: { name: 'lapas' } }
    }
    g = act(g, { type: 'roll' }, dice(1, 2))
    expect(g.players[0].jail).toBe(0)
    expect(g.phase.name).toBe('moving')
  })

  it('Payung Ibu menolak Apes dan Orang Dalam meloloskan sidang', () => {
    let g = at({ name: 'card', deck: 'apes', id: 'pinjol', die: null }, (s) => { s.players[0].payung = 1 })
    g = act(g, { type: 'usePayung' }, seeded(1))
    expect(g.players[0]).toMatchObject({ payung: 0, cash: RULES.startCash })
    g = at({ name: 'court', die: null }, (s) => { s.players[0].ordal = 1 })
    g = act(g, { type: 'useOrdal' }, seeded(1))
    expect(g.players[0]).toMatchObject({ ordal: 0, jail: 0 })
    expect(g.phase.name).toBe('end')
  })

  it('pungli gratis untuk pemilik Bekasi', () => {
    const pungli = BOARD.findIndex((t) => t.kind === 'pungli')
    const g = walkAll(at({ name: 'moving', left: 1, dir: 1, first: true }, (s) => {
      s.players[0].pos = pungli - 1
      s.lands[BEKASI].owner = 0
    }))
    expect(g.phase.name).toBe('end')
  })

  it('utang: jual aset dulu, dan bangkrut kalau tetap kurang', () => {
    const bill: Phase = { name: 'bill', title: 'Sewa', text: '', amount: 1_000_000, to: 1 }
    let g = at(bill, (s) => { s.players[0].cash = 0; s.lands[39].owner = 0 })
    g = act(g, { type: 'pay' }, seeded(1))
    expect(g.phase.name).toBe('debt')
    g = act(act(g, { type: 'sell', tile: 39 }, seeded(1)), { type: 'settle' }, seeded(1))
    expect(g.lands[39].owner).toBe('negara')
    expect(g.players[0].cash).toBe(1_500_000)
    expect(g.phase.name).toBe('end')

    g = act(at(bill, (s) => { s.players[0].cash = 100_000 }), { type: 'pay' }, seeded(1))
    expect(g.players[0].alive).toBe(false)
    expect(g.players[1].cash).toBe(RULES.startCash + 100_000)
    expect(g.phase.name).toBe('over')
    expect(ranking(g)).toEqual([1, 0])
  })
})

describe('simulasi', () => {
  it('240 permainan bot selalu selesai dan uangnya masuk akal', () => {
    const rounds: number[] = []
    const seen = new Set<string>()
    for (let seed = 0; seed < 240; seed++) {
      const rng = seeded(seed)
      let g = newGame(seats(2 + (seed % 4)), seed % 3 === 0 ? 30 : null, rng)
      let moves = 0
      while (g.phase.name !== 'over') {
        const next = act(g, botAction(g, rng)!, rng)
        if (next === g) throw new Error(`Bot macet di ${JSON.stringify(g.phase)}`)
        g = next
        if (g.phase.name === 'card') seen.add(`${g.phase.deck}/${g.phase.id}`)
        if (g.players.some((p) => p.cash < 0 || !Number.isInteger(p.cash))) throw new Error('Uang tidak sah')
        if (++moves > 200_000) throw new Error('Permainan tidak selesai')
      }
      if (g.maxRounds === null) {
        rounds.push(g.round)
        expect(g.players.filter((p) => p.alive)).toHaveLength(1)
      }
      g.players.forEach((p, i) => {
        if (!p.alive) expect(landsOf(g, i)).toHaveLength(0)
      })
    }
    expect(seen.size).toBe(HOKI.length + APES.length)
    rounds.sort((a, b) => a - b)
    expect(rounds[Math.floor(rounds.length / 2)]).toBeLessThan(120)
  }, 120_000)
})
