import { describe, expect, it } from 'vitest'
import { ORIGINS } from '../data/economy'
import { ENDINGS } from '../data/endings'
import { EVENTS } from '../data/events'
import { choose, getEvent, meets, newGame, nextYear, type Rng } from './engine'
import type { GameState, Outcome, StoryFlag } from './types'

/** Generator acak dengan seed supaya tes selalu menghasilkan hal yang sama. */
function seeded(seed: number): Rng {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function playLife(seed: number, onEvent?: (state: GameState) => void): GameState {
  const rng = seeded(seed)
  let state = newGame('Budi', ORIGINS[seed % ORIGINS.length].id, 2026)
  while (state.phase !== 'over') {
    if (state.phase === 'event') {
      onEvent?.(state)
      const current = state
      const open = getEvent(state.eventId)
        .choices.map((choice, i) => ({ choice, i }))
        .filter(({ choice }) => meets(current, choice.requires))
      state = choose(state, open[Math.floor(rng() * open.length)].i, rng)
    } else {
      state = nextYear(state, rng)
    }
  }
  return state
}

const outcomes: Outcome[] = EVENTS.flatMap((e) =>
  e.choices.flatMap((c) => (c.gamble ? [c.gamble.win, c.gamble.lose] : [c.outcome])),
)

describe('data event', () => {
  it('punya id unik dan minimal 15 event', () => {
    expect(EVENTS.length).toBeGreaterThanOrEqual(15)
    expect(new Set(EVENTS.map((e) => e.id)).size).toBe(EVENTS.length)
  })

  it('selalu menyisakan minimal satu pilihan tanpa syarat', () => {
    const stuck = EVENTS.filter((e) => e.choices.every((c) => c.requires)).map((e) => e.id)
    expect(stuck).toEqual([])
  })

  it('setiap flag yang dibaca pasti bisa didapat', () => {
    const set = new Set<StoryFlag>(outcomes.flatMap((o) => o.setFlags ?? []))
    const read = EVENTS.flatMap((e) => [
      ...(e.after ? [e.after.flag] : []),
      ...[e.requires, ...e.choices.map((c) => c.requires)].flatMap((r) => r?.flags ?? []),
    ])
    expect(read.filter((f) => !set.has(f))).toEqual([])
  })
})

describe('simulasi hidup', () => {
  it('3000 kehidupan selesai tanpa macet dan semua event serta ending bisa dicapai', () => {
    const seen = new Set<string>()
    const endings = new Set<string>()
    const broken: string[] = []
    for (let seed = 0; seed < 3000; seed++) {
      const end = playLife(seed, (s) => {
        seen.add(s.eventId)
        for (const key of ['kesehatan', 'kewarasan', 'reputasi', 'koneksi'] as const) {
          if (!(s.stats[key] >= 0 && s.stats[key] <= 100)) broken.push(`${key}@${seed}`)
        }
        if (!Number.isFinite(s.stats.uang)) broken.push(`uang@${seed}`)
      })
      endings.add(end.endingId!)
    }
    expect(broken).toEqual([])
    expect(EVENTS.map((e) => e.id).filter((id) => !seen.has(id))).toEqual([])
    expect(Object.keys(ENDINGS).filter((id) => !endings.has(id))).toEqual([])
  }, 30_000)
})

describe('mekanik', () => {
  it('biaya event mengikuti inflasi', () => {
    const state = { ...newGame('Budi', 'kos', 2026), eventId: 'reuni', priceIndex: 2 }
    expect(choose(state, 0, () => 0).result?.changes.uang).toBe(-10_000_000)
  })

  it('event berantai muncul setelah jedanya lewat', () => {
    const base = newGame('Budi', 'kos', 2026)
    const state: GameState = {
      ...base,
      age: 25,
      job: 'ojol',
      phase: 'result',
      flags: { korbanCalo: 25 },
    }
    expect(nextYear(state, () => 0.5).eventId).toBe('sk-palsu')
  })

  it('pilihan terkunci tidak bisa dipilih', () => {
    const state = { ...newGame('Budi', 'kos', 2026), eventId: 'cpns' }
    expect(choose(state, 1, () => 0)).toBe(state)
  })

  it('kesehatan nol mengakhiri permainan setelah hasil dibaca', () => {
    const base = newGame('Budi', 'kos', 2026)
    const state = {
      ...base,
      eventId: 'masuk-rs',
      stats: { ...base.stats, kesehatan: 5 },
    }
    const result = choose(state, 2, () => 0)
    expect(result.phase).toBe('result')
    expect(nextYear(result, () => 0)).toMatchObject({ phase: 'over', endingId: 'sakit' })
  })
})
