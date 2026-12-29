import {
  buildCost,
  canBuild,
  cardOutcome,
  current,
  landAt,
  landsOf,
  rentOf,
  sellValue,
  tollGates,
  type Rng,
} from './engine'
import type { Action, Game } from './types'

const jt = 1_000_000
/** Uang jaga-jaga yang tidak dipakai belanja. */
const RESERVE = 2.5 * jt

/** Keputusan pemain komputer. Null kalau tidak ada yang perlu dilakukan. */
export function botAction(g: Game, rng: Rng): Action | null {
  const p = current(g)
  const { phase } = g

  switch (phase.name) {
    case 'roll':
      return { type: 'roll' }
    case 'moving':
      return { type: 'step' }
    case 'lapas':
      if (p.ordal > 0) return { type: 'useOrdal' }
      // Di awal permainan lebih untung keluar dan berburu tanah.
      return p.cash > 7 * jt && Object.values(g.lands).some((l) => l.owner === null)
        ? { type: 'bail' }
        : { type: 'roll' }
    case 'build': {
      const [best] = landsOf(g, g.turn)
        .filter((tile) => canBuild(g, tile))
        .filter((tile) => p.cash - buildCost(tile, g.lands[tile].level) >= RESERVE)
        .sort((a, b) => rentOf(g, b) - rentOf(g, a))
      return best === undefined ? { type: 'doneBuild' } : { type: 'build', tile: best }
    }
    case 'buy': {
      const tile = landAt(p.pos)
      const siblings = landsOf(g, g.turn).filter((t) => landAt(t).group === tile.group).length
      const reserve = siblings > 0 ? RESERVE / 2 : RESERVE
      return { type: p.cash - tile.price >= reserve ? 'buy' : 'skip' }
    }
    case 'tol': {
      const others = tollGates(g).filter((tile) => tile !== p.pos)
      return p.cash > 5 * jt && rng() < 0.35
        ? { type: 'tol', tile: others[Math.floor(rng() * others.length)] }
        : { type: 'skip' }
    }
    case 'bill':
      return { type: 'pay' }
    case 'card':
      if (cardOutcome(phase.deck, phase.id, phase.die)) return { type: 'cardOk' }
      return { type: phase.deck === 'apes' && p.payung > 0 ? 'usePayung' : 'cardRoll' }
    case 'court':
      if (phase.die !== null) return { type: 'courtOk' }
      return { type: p.ordal > 0 ? 'useOrdal' : 'courtRoll' }
    case 'debt': {
      if (p.cash >= phase.amount) return { type: 'settle' }
      const need = phase.amount - p.cash
      const options = landsOf(g, g.turn).sort((a, b) => sellValue(g, a) - sellValue(g, b))
      const tile = options.find((t) => sellValue(g, t) >= need) ?? options[options.length - 1]
      return { type: 'sell', tile }
    }
    case 'end':
      return { type: 'end' }
    case 'over':
      return null
  }
}

