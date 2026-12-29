import {
  BANKRUPT_AT,
  DEBT_INTEREST,
  FLAG_COSTS,
  JOBS,
  LIVING_COST,
  ORIGINS,
} from '../data/economy'
import { pickOldAgeEnding, type EndingId } from '../data/endings'
import { EVENTS, START_EVENT_ID } from '../data/events'
import type {
  Choice,
  GameEvent,
  GameState,
  Outcome,
  Requirement,
  StatKey,
  Stats,
  StoryFlag,
  YearReport,
} from './types'

/** Engine murni: tidak menyentuh DOM, dan sumber acaknya bisa diganti saat tes. */
export type Rng = () => number

export const START_AGE = 18
export const MAX_AGE = 80

const EVENT_BY_ID = new Map(EVENTS.map((event) => [event.id, event]))

export function getEvent(id: string): GameEvent {
  const event = EVENT_BY_ID.get(id)
  if (!event) throw new Error(`Event tidak dikenal: ${id}`)
  return event
}

const clamp = (value: number) => Math.min(100, Math.max(0, value))
const flagKeys = (state: GameState) => Object.keys(state.flags) as StoryFlag[]

export function newGame(name: string, originId: string, year: number): GameState {
  const origin = ORIGINS.find((o) => o.id === originId) ?? ORIGINS[0]
  return {
    version: 1,
    name: name.trim() || 'Fulan',
    originId: origin.id,
    age: START_AGE,
    year,
    stats: { ...origin.stats },
    job: 'nganggur',
    flags: {},
    seen: { [START_EVENT_ID]: START_AGE },
    priceIndex: 1,
    wageIndex: 1,
    phase: 'event',
    eventId: START_EVENT_ID,
    result: null,
    report: null,
    log: [],
    endingId: null,
  }
}

// ───────────── Syarat ─────────────

export function meets(state: GameState, req: Requirement | undefined): boolean {
  if (!req) return true
  if (req.minAge !== undefined && state.age < req.minAge) return false
  if (req.maxAge !== undefined && state.age > req.maxAge) return false
  if (req.flags?.some((f) => state.flags[f] === undefined)) return false
  if (req.notFlags?.some((f) => state.flags[f] !== undefined)) return false
  if (req.jobs && !req.jobs.includes(state.job)) return false
  if (req.notJobs?.includes(state.job)) return false
  return Object.entries(req.minStats ?? {}).every(([key, min]) => {
    const needed = key === 'uang' ? min * state.priceIndex : min
    return state.stats[key as StatKey] >= needed
  })
}

function isEligible(state: GameState, event: GameEvent): boolean {
  const lastSeen = state.seen[event.id]
  if (lastSeen !== undefined) {
    if (event.repeatEvery === undefined) return false
    if (state.age - lastSeen < event.repeatEvery) return false
  }
  if (event.after) {
    const since = state.flags[event.after.flag]
    if (since === undefined || state.age - since < event.after.years) return false
  }
  return meets(state, event.requires)
}

export function pickEvent(state: GameState, rng: Rng): GameEvent {
  const eligible = EVENTS.filter((event) => isEligible(state, event))
  const urgent = eligible.filter((event) => event.priority)
  const pool = urgent.length > 0 ? urgent : eligible
  if (pool.length === 0) return getEvent('tahun-biasa')

  const total = pool.reduce((sum, event) => sum + (event.weight ?? 1), 0)
  let roll = rng() * total
  for (const event of pool) {
    roll -= event.weight ?? 1
    if (roll < 0) return event
  }
  return pool[pool.length - 1]
}

// ───────────── Pilihan ─────────────

export function gambleChance(state: GameState, choice: Choice): number | null {
  if (!choice.gamble) return null
  const { chance, koneksiBonus = 0 } = choice.gamble
  return Math.min(0.95, chance + (state.stats.koneksi / 100) * koneksiBonus)
}

function applyOutcome(state: GameState, outcome: Outcome) {
  const stats: Stats = { ...state.stats }
  const changes: Partial<Stats> = {}
  for (const [k, amount] of Object.entries(outcome.effects)) {
    const key = k as StatKey
    const next =
      key === 'uang'
        ? stats.uang + Math.round(amount * state.priceIndex)
        : clamp(stats[key] + amount)
    if (next !== stats[key]) changes[key] = next - stats[key]
    stats[key] = next
  }

  const flags = { ...state.flags }
  for (const flag of outcome.clearFlags ?? []) delete flags[flag]
  for (const flag of outcome.setFlags ?? []) flags[flag] = state.age

  return { stats, changes, flags, job: outcome.job ?? state.job }
}

export function choose(state: GameState, index: number, rng: Rng): GameState {
  if (state.phase !== 'event') return state
  const event = getEvent(state.eventId)
  const choice = event.choices[index]
  if (!choice || !meets(state, choice.requires)) return state

  let outcome: Outcome
  let gamble: 'win' | 'lose' | undefined
  if (choice.gamble) {
    gamble = rng() < gambleChance(state, choice)! ? 'win' : 'lose'
    outcome = choice.gamble[gamble]
  } else {
    outcome = choice.outcome
  }

  const { stats, changes, flags, job } = applyOutcome(state, outcome)
  const next: GameState = {
    ...state,
    stats,
    flags,
    job,
    phase: 'result',
    result: { choice: choice.label, text: outcome.text, changes, gamble },
    log: [...state.log, { age: state.age, title: event.title, choice: choice.label }],
  }
  // Ending baru ditampilkan setelah pemain membaca hasil pilihannya.
  return { ...next, endingId: outcome.ending ?? findEnding(next) }
}

function findEnding(state: GameState): EndingId | null {
  const { stats, priceIndex } = state
  if (stats.kesehatan <= 0) return 'sakit'
  if (stats.kewarasan <= 0) return 'waras'
  if (stats.reputasi <= 0) return 'cancel'
  if (stats.uang <= BANKRUPT_AT * priceIndex) return 'bangkrut'
  return null
}

// ───────────── Pergantian tahun ─────────────

function rollInflation(rng: Rng): number {
  // Sekitar satu dari sepuluh tahun harga cabai benar-benar lepas kendali.
  const crisis = rng() < 0.1
  return crisis ? 0.09 + rng() * 0.05 : 0.025 + rng() * 0.045
}

function yearlyHealthLoss(age: number): number {
  if (age >= 70) return 3.5
  if (age >= 55) return 2.5
  if (age >= 40) return 1.5
  return 0.5
}

function livingCost(age: number): number {
  if (age < 23) return LIVING_COST.muda
  if (age >= 60) return LIVING_COST.lansia
  return LIVING_COST.dewasa
}

/** Keuangan setahun, dihitung dengan harga dan gaji tahun yang baru. */
function settleYear(state: GameState, inflation: number, rng: Rng): YearReport {
  const { income, swing } = JOBS[state.job]
  const luck = 1 + (rng() * 2 - 1) * swing
  const lines: YearReport['lines'] = [
    { label: 'Pemasukan', amount: income * luck * state.wageIndex },
    {
      label: 'Biaya hidup',
      amount: -livingCost(state.age) * state.priceIndex,
    },
  ]
  for (const flag of flagKeys(state)) {
    const cost = FLAG_COSTS[flag]
    if (!cost) continue
    if (cost.years !== undefined && state.age - state.flags[flag]! > cost.years) continue
    lines.push({ label: cost.label, amount: -cost.amount * state.priceIndex })
  }
  if (state.stats.uang < 0) {
    lines.push({ label: 'Bunga utang', amount: state.stats.uang * DEBT_INTEREST })
  }
  return {
    inflation,
    lines: lines.map((line) => ({ ...line, amount: Math.round(line.amount) })),
  }
}

export function nextYear(state: GameState, rng: Rng): GameState {
  if (state.phase !== 'result') return state
  if (state.endingId) return { ...state, phase: 'over' }

  const inflation = rollInflation(rng)
  // Kenaikan gaji kalah dari inflasi, kecuali kalau punya orang dalam.
  const raise = inflation * (0.85 + (state.stats.koneksi / 100) * 0.3)

  const aged: GameState = {
    ...state,
    age: state.age + 1,
    year: state.year + 1,
    priceIndex: state.priceIndex * (1 + inflation),
    wageIndex: state.wageIndex * (1 + raise),
    result: null,
  }

  const report = settleYear(aged, inflation, rng)
  const balance = report.lines.reduce((sum, line) => sum + line.amount, 0)
  const uang = aged.stats.uang + balance
  const next: GameState = {
    ...aged,
    report,
    stats: {
      ...aged.stats,
      uang,
      kesehatan: clamp(aged.stats.kesehatan - yearlyHealthLoss(aged.age)),
      kewarasan: clamp(aged.stats.kewarasan - (uang < 0 ? 5 : 1)),
      // Kenalan pindah nomor, warga lupa jasa. Dua-duanya harus dirawat.
      koneksi: clamp(aged.stats.koneksi - 2),
      reputasi: clamp(aged.stats.reputasi - 0.5),
    },
  }

  const endingId = findEnding(next) ?? (next.age >= MAX_AGE ? pickOldAgeEnding(next) : null)
  if (endingId) return { ...next, phase: 'over', endingId }

  const event = pickEvent(next, rng)
  return {
    ...next,
    phase: 'event',
    eventId: event.id,
    seen: { ...next.seen, [event.id]: next.age },
  }
}
