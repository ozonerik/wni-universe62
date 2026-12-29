import { BEKASI, BOARD, LAPAS, PAWNS, RULES } from '../data/board'
import { MUSIBAH, TAKDIR } from '../data/cards'
import { rupiah } from '../lib/format'
import type {
  Action,
  DeckId,
  DisasterCard,
  Effect,
  FateCard,
  Game,
  LandTile,
  Outcome,
  Payee,
  Player,
  Seat,
} from './types'

/** Engine murni: tidak menyentuh DOM, dan sumber acaknya bisa diganti saat tes. */
export type Rng = () => number

const SIZE = BOARD.length
const STEP = 50_000
const MAX_LOG = 40
const MAX_LEVEL = 3
const JAIL_TURNS = 3

const round = (value: number) => Math.round(value / STEP) * STEP
const rollDie = (rng: Rng) => 1 + Math.floor(rng() * 6)

function shuffle<T>(items: T[], rng: Rng): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// ───────────── Info untuk engine, bot, dan tampilan ─────────────

export const current = (g: Game): Player => g.players[g.turn]

export function landAt(tile: number): LandTile {
  const t = BOARD[tile]
  if (t.kind !== 'tanah') throw new Error(`Petak ${tile} bukan tanah`)
  return t
}

export const landsOf = (g: Game, player: number): number[] =>
  Object.keys(g.lands)
    .map(Number)
    .filter((tile) => g.lands[tile].owner === player && !g.lands[tile].tol)

export function isKing(g: Game, tile: number): boolean {
  const { owner } = g.lands[tile]
  if (typeof owner !== 'number') return false
  const { group } = landAt(tile)
  return landsOf(g, owner).filter((t) => landAt(t).group === group).length >= RULES.kingOfIsland
}

export const baseRent = (tile: number, level: number) => round(landAt(tile).price * RULES.rent[level])

export const rentOf = (g: Game, tile: number) =>
  baseRent(tile, g.lands[tile].level) * (isKing(g, tile) ? 2 : 1)

/** Biaya naik dari `level` ke tingkat berikutnya. */
export const buildCost = (tile: number, level: number) =>
  round(landAt(tile).price * RULES.buildCost[level])

/** Uang yang didapat kalau satu bangunan (atau tanah kosongnya) dijual ke negara. */
export function sellValue(g: Game, tile: number): number {
  const { level } = g.lands[tile]
  const worth = level > 0 ? buildCost(tile, level - 1) : landAt(tile).price
  return round(worth * RULES.sellBack)
}

function landWorth(g: Game, tile: number): number {
  let worth = landAt(tile).price
  for (let l = 0; l < g.lands[tile].level; l++) worth += buildCost(tile, l)
  return worth
}

function liquidation(g: Game, player: number): number {
  return landsOf(g, player).reduce((sum, tile) => {
    let value = round(landAt(tile).price * RULES.sellBack)
    for (let l = 0; l < g.lands[tile].level; l++) value += round(buildCost(tile, l) * RULES.sellBack)
    return sum + value
  }, 0)
}

export const wealth = (g: Game, player: number) =>
  g.players[player].cash + landsOf(g, player).reduce((sum, tile) => sum + landWorth(g, tile), 0)

export const houseCount = (g: Game, player: number) =>
  landsOf(g, player).reduce((sum, tile) => sum + g.lands[tile].level, 0)

export const isToll = (g: Game, tile: number) =>
  BOARD[tile].kind === 'tol' || Boolean(g.lands[tile]?.tol)

export const tollGates = (g: Game) => BOARD.map((_, i) => i).filter((i) => isToll(g, i))

/** Dua rumah dulu; rumah gedong baru boleh di gajian berikutnya. */
export function canBuild(g: Game, tile: number): boolean {
  if (g.phase.name !== 'build') return false
  const land = g.lands[tile]
  if (land?.owner !== g.turn || land.tol || land.level >= MAX_LEVEL) return false
  return !g.phase.maxed.includes(tile) && current(g).cash >= buildCost(tile, land.level)
}

const FATE = new Map(TAKDIR.map((card) => [card.id, card]))
const DISASTER = new Map(MUSIBAH.map((card) => [card.id, card]))

export function getCard(deck: 'takdir', id: string): FateCard
export function getCard(deck: 'musibah', id: string): DisasterCard
export function getCard(deck: DeckId, id: string): FateCard | DisasterCard
export function getCard(deck: DeckId, id: string) {
  const card = deck === 'takdir' ? FATE.get(id) : DISASTER.get(id)
  if (!card) throw new Error(`Kartu tidak dikenal: ${deck}/${id}`)
  return card
}

export const disasterLevel = (die: number) => (die >= 5 ? 'ringan' : die >= 3 ? 'sedang' : 'brutal')

/** Hasil kartu setelah dadu, atau null kalau dadunya belum dikocok. */
export function cardOutcome(deck: DeckId, id: string, die: number | null): Outcome | null {
  if (deck === 'musibah') return die === null ? null : getCard('musibah', id)[disasterLevel(die)]
  const card = getCard('takdir', id)
  if (card.effect) return { text: card.text, effect: card.effect }
  if (die === null) return null
  return die % 2 === 0 ? card.even : card.odd
}

/** Peringkat akhir: yang bertahan diurutkan dari kekayaan, sisanya dari yang paling lama tumbang. */
export function ranking(g: Game): number[] {
  const score = (i: number) => {
    const p = g.players[i]
    return p.alive ? 1e12 + wealth(g, i) : (p.outAt ?? 0)
  }
  return g.players.map((_, i) => i).sort((a, b) => score(b) - score(a))
}

// ───────────── Mulai ─────────────

const deckIds = (deck: DeckId, late: boolean) =>
  (deck === 'takdir' ? TAKDIR : MUSIBAH).filter((c) => late || !c.late).map((c) => c.id)

export function newGame(seats: Seat[], maxRounds: number | null, rng: Rng): Game {
  const lands: Game['lands'] = {}
  BOARD.forEach((tile, i) => {
    if (tile.kind === 'tanah') lands[i] = { owner: null, level: 0, tol: false }
  })
  return {
    version: 1,
    players: seats.map((seat) => ({
      name: seat.name.trim() || PAWNS[seat.pawn].name,
      pawn: seat.pawn,
      bot: seat.bot,
      cash: RULES.startCash,
      pos: 0,
      jail: 0,
      laps: 0,
      doa: 0,
      ordal: 0,
      alive: true,
      outAt: null,
    })),
    turn: 0,
    round: 1,
    maxRounds,
    lands,
    dice: [6, 2],
    doubles: false,
    payday: false,
    phase: { name: 'roll' },
    decks: {
      takdir: shuffle(deckIds('takdir', false), rng),
      musibah: shuffle(deckIds('musibah', false), rng),
    },
    lateCards: false,
    negara: 0,
    log: [
      { id: 0, player: null, text: `Bansos awal ${rupiah(RULES.startCash)} dibagikan ke semua WNI.` },
    ],
  }
}

// ───────────── Bagian dalam: semua fungsi ini mengubah salinan `g` ─────────────

function note(g: Game, text: string, player: number | null = g.turn) {
  const id = (g.log[0]?.id ?? 0) + 1
  g.log = [{ id, player, text }, ...g.log].slice(0, MAX_LOG)
}

function give(g: Game, amount: number, to: Payee) {
  if (to === 'negara') {
    g.negara += amount
  } else if (to === 'semua') {
    const others = g.players.filter((p, i) => p.alive && i !== g.turn)
    for (const p of others) p.cash += Math.floor(amount / others.length)
  } else {
    g.players[to].cash += amount
  }
}

function toState(g: Game, tile: number) {
  g.lands[tile] = { owner: 'negara', level: 0, tol: false }
}

/** Tagih pemain yang sedang jalan: bayar, jual aset dulu, atau bangkrut. */
function charge(g: Game, amount: number, to: Payee, title: string) {
  const p = current(g)
  if (amount <= 0) return afterTile(g)
  if (p.cash >= amount) {
    p.cash -= amount
    give(g, amount, to)
    note(g, `${title}: bayar ${rupiah(amount)}.`)
    return afterTile(g)
  }
  if (p.cash + liquidation(g, g.turn) >= amount) {
    g.phase = { name: 'debt', title, amount, to }
    return
  }
  // Tidak tertolong: sisa uang ke penagih, semua tanah ke negara.
  give(g, p.cash, to)
  p.cash = 0
  for (const tile of landsOf(g, g.turn)) toState(g, tile)
  p.alive = false
  p.jail = 0
  p.outAt = g.players.filter((x) => !x.alive).length
  note(g, `Bangkrut gara-gara ${title}. Semua tanahnya disita negara.`)
  g.phase = { name: 'end' }
  checkOver(g)
}

function checkOver(g: Game) {
  const alive = g.players.filter((p) => p.alive)
  const hadHuman = g.players.some((p) => !p.bot)
  if (alive.length <= 1 || (hadHuman && alive.every((p) => p.bot))) g.phase = { name: 'over' }
}

function sendToJail(g: Game) {
  const p = current(g)
  p.pos = LAPAS
  p.jail = 1
  g.doubles = false
  note(g, 'Masuk Lapas.')
}

/** Selesai dengan satu petak. Dadu kembar ditebus dengan satu kartu Takdir. */
function afterTile(g: Game) {
  if (g.doubles && current(g).jail === 0) {
    g.doubles = false
    note(g, 'Dadu kembar! Ambil satu kartu Takdir.')
    return draw(g, 'takdir')
  }
  g.phase = { name: 'end' }
}

let deckRng: Rng = Math.random

function draw(g: Game, deck: DeckId) {
  if (!g.lateCards && g.players.every((p) => !p.alive || p.laps >= 2)) {
    g.lateCards = true
    g.decks = {
      takdir: shuffle(deckIds('takdir', true), deckRng),
      musibah: shuffle(deckIds('musibah', true), deckRng),
    }
    note(g, 'Semua sudah dua putaran. Kartu-kartu kejam ikut dikocok.', null)
  }
  if (g.decks[deck].length === 0) g.decks[deck] = shuffle(deckIds(deck, g.lateCards), deckRng)
  const id = g.decks[deck].shift()!
  g.phase = { name: 'card', deck, id, die: null }
}

function arrive(g: Game) {
  if (g.payday) {
    g.payday = false
    const lands = landsOf(g, g.turn)
    const maxed = lands.filter((tile) => g.lands[tile].level >= MAX_LEVEL)
    g.phase = { name: 'build', maxed }
    if (lands.some((tile) => canBuild(g, tile))) return
  }
  resolveTile(g)
}

function resolveTile(g: Game) {
  const p = current(g)
  const tile = BOARD[p.pos]
  const bill = (title: string, text: string, amount: number, to: Payee = 'negara') => {
    g.phase = { name: 'bill', title, text, amount, to }
  }

  if (isToll(g, p.pos)) {
    if (p.cash >= RULES.toll) {
      g.phase = { name: 'tol' }
      return
    }
    note(g, 'Saldo kartu tol tidak cukup.')
    return afterTile(g)
  }

  switch (tile.kind) {
    case 'tanah': {
      const { owner } = g.lands[p.pos]
      if (owner === null) {
        g.phase = { name: 'buy' }
        return
      }
      if (owner === g.turn) {
        note(g, `Mampir ke tanah sendiri di ${tile.name}.`)
        return afterTile(g)
      }
      const rent = rentOf(g, p.pos)
      if (owner === 'negara') return bill(`Sewa ${tile.name}`, 'Tanah ini sudah disita negara, jadi sewanya juga.', rent)
      const host = g.players[owner]
      if (host.jail > 0) {
        return bill(`Sewa ${tile.name}`, `${host.name} sedang di Lapas, jadi uang sewanya disita negara.`, rent)
      }
      return bill(`Sewa ${tile.name}`, `Tanah ini milik ${host.name}. ${tile.blurb}`, rent, owner)
    }
    case 'takdir':
    case 'musibah':
      return draw(g, tile.kind)
    case 'pengadilan':
      g.phase = { name: 'court', die: null }
      return
    case 'pajak': {
      const count = landsOf(g, g.turn).length
      if (count === 0) {
        note(g, 'Bebas pajak, karena memang tidak punya apa-apa.')
        return afterTile(g)
      }
      return bill('Pajak tahunan', `Kamu punya ${count} tanah, masing-masing kena ${rupiah(RULES.taxPerLand)}.`, count * RULES.taxPerLand)
    }
    case 'pungli':
      if (g.lands[BEKASI].owner === g.turn) {
        note(g, 'Lolos pungli karena punya kenalan di Bekasi.')
        return afterTile(g)
      }
      return bill('Pungli', '"Seikhlasnya, Bos." Lalu ia menyebutkan angkanya.', RULES.pungli)
    case 'tilang':
      return bill('Tilang', 'Lampu utama mati di siang bolong. Kameranya tidak pernah cuti.', RULES.tilang)
    case 'start':
      note(g, 'Tepat di petak Gajian.')
      return afterTile(g)
    case 'lapas':
      note(g, 'Cuma menjenguk ke Lapas.')
      return afterTile(g)
    case 'warkop':
      note(g, 'Ngopi di warkop. Gratis numpang Wi-Fi.')
      return afterTile(g)
  }
}

function walk(g: Game, steps: number) {
  if (steps === 0) return arrive(g)
  g.phase = { name: 'moving', left: Math.abs(steps), dir: steps > 0 ? 1 : -1, first: true }
}

const byPrice = (a: number, b: number) => landAt(a).price - landAt(b).price

function applyEffect(g: Game, effect: Effect, title: string) {
  const p = current(g)
  const mine = landsOf(g, g.turn).sort(byPrice)

  if (effect.item) {
    p[effect.item] += 1
    note(g, `Menyimpan kartu ${effect.item === 'doa' ? 'Doa Ibu' : 'Orang Dalam'}.`)
  }
  if (effect.seize && mine.length > 0) {
    const tile = effect.seize === 'termurah' ? mine[0] : mine[mine.length - 1]
    toState(g, tile)
    note(g, `${landAt(tile).name} disita negara.`)
  }
  if (effect.loseHouse) {
    const tile = mine.filter((t) => g.lands[t].level > 0).pop()
    if (tile !== undefined) {
      g.lands[tile].level -= 1
      note(g, `Satu bangunan di ${landAt(tile).name} hilang.`)
    }
  }
  if (effect.freeHouse) {
    const tile = mine.filter((t) => g.lands[t].level < 2).pop()
    if (tile !== undefined) {
      g.lands[tile].level += 1
      note(g, `Dapat rumah gratis di ${landAt(tile).name}.`)
    }
  }
  if (effect.toll && mine.length > 0) {
    const tile = mine[0]
    g.lands[tile] = { owner: null, level: 0, tol: true }
    p.cash += landAt(tile).price
    note(g, `${landAt(tile).name} jadi gerbang tol. Ganti rugi ${rupiah(landAt(tile).price)}.`)
  }
  if (effect.halfCash) {
    const cut = round(p.cash / 2)
    p.cash -= cut
    g.negara += cut
    note(g, `${rupiah(cut)} disita negara.`)
  }
  if (effect.jail) sendToJail(g)
  if (effect.court) {
    g.phase = { name: 'court', die: null }
    return
  }
  if (effect.goTo !== undefined) return walk(g, (effect.goTo - p.pos + SIZE) % SIZE)
  if (effect.steps !== undefined) return walk(g, effect.steps)

  const { cash = 0, eachPlayer = 0, perLand = 0, perHouse = 0 } = effect
  if (cash > 0) {
    p.cash += cash
    note(g, `${title}: terima ${rupiah(cash)}.`)
  }
  if (eachPlayer > 0) {
    let total = 0
    g.players.forEach((other, i) => {
      if (i === g.turn || !other.alive) return
      // Pemain lain menyumbang semampunya supaya tidak bangkrut di luar gilirannya.
      const paid = Math.min(other.cash, eachPlayer)
      other.cash -= paid
      total += paid
    })
    p.cash += total
    note(g, `${title}: terkumpul ${rupiah(total)} dari pemain lain.`)
  }
  if (eachPlayer < 0) {
    const others = g.players.filter((x) => x.alive).length - 1
    return charge(g, -eachPlayer * others, 'semua', title)
  }
  const due = Math.max(0, -cash) + perLand * mine.length + perHouse * houseCount(g, g.turn)
  charge(g, due, 'negara', title)
}

function nextTurn(g: Game) {
  let next = g.turn
  do {
    next += 1
    if (next === g.players.length) {
      next = 0
      g.round += 1
    }
  } while (!g.players[next].alive)
  g.turn = next
  g.doubles = false
  g.payday = false
  if (g.maxRounds !== null && g.round > g.maxRounds) {
    g.round = g.maxRounds
    g.phase = { name: 'over' }
    return
  }
  g.phase = { name: g.players[next].jail > 0 ? 'lapas' : 'roll' }
}

/** Jalankan satu aksi pada `g`. Mengembalikan false kalau aksinya tidak berlaku. */
function run(g: Game, action: Action, rng: Rng): boolean {
  const { phase } = g
  const p = current(g)

  switch (action.type) {
    case 'roll': {
      if (phase.name !== 'roll' && phase.name !== 'lapas') return false
      g.dice = [rollDie(rng), rollDie(rng)]
      const [a, b] = g.dice
      if (phase.name === 'lapas') {
        if (a !== b && p.jail < JAIL_TURNS) {
          note(g, `Dadu ${a} dan ${b}, belum kembar. Tetap di Lapas.`)
          p.jail += 1
          g.phase = { name: 'end' }
          return true
        }
        note(g, a === b ? 'Dadu kembar! Bebas dari Lapas.' : 'Masa tahanan habis. Bebas dari Lapas.')
        p.jail = 0
      } else {
        g.doubles = a === b
        note(g, `Dadu ${a} dan ${b}, jalan ${a + b} petak.`)
      }
      walk(g, a + b)
      return true
    }
    case 'step': {
      if (phase.name !== 'moving') return false
      p.pos = (p.pos + phase.dir + SIZE) % SIZE
      if (p.pos === 0 && phase.dir === 1) {
        p.cash += RULES.salary
        p.laps += 1
        g.payday = true
        note(g, `Gajian ${rupiah(RULES.salary)}.`)
      }
      if (phase.left > 1) g.phase = { ...phase, left: phase.left - 1, first: false }
      else arrive(g)
      return true
    }
    case 'bail':
      if (phase.name !== 'lapas' || p.cash < RULES.bail) return false
      p.cash -= RULES.bail
      g.negara += RULES.bail
      p.jail = 0
      note(g, `Bayar ${rupiah(RULES.bail)} untuk keluar dari Lapas.`)
      g.phase = { name: 'roll' }
      return true
    case 'useOrdal':
      if (p.ordal < 1) return false
      if (phase.name === 'lapas') {
        p.jail = 0
        g.phase = { name: 'roll' }
        note(g, 'Telepon orang dalam. Pintu Lapas terbuka sendiri.')
      } else if (phase.name === 'court' && phase.die === null) {
        note(g, 'Telepon orang dalam. Berkas perkaranya mendadak hilang.')
        afterTile(g)
      } else return false
      p.ordal -= 1
      return true
    case 'useDoa':
      if (phase.name !== 'card' || phase.deck !== 'musibah' || phase.die !== null || p.doa < 1) return false
      p.doa -= 1
      note(g, `Doa Ibu menolak "${getCard('musibah', phase.id).title}".`)
      afterTile(g)
      return true
    case 'build': {
      if (phase.name !== 'build' || !canBuild(g, action.tile)) return false
      const land = g.lands[action.tile]
      p.cash -= buildCost(action.tile, land.level)
      land.level += 1
      if (land.level >= 2) phase.maxed.push(action.tile)
      note(g, `Membangun ${land.level === MAX_LEVEL ? 'rumah gedong' : 'rumah subsidi'} di ${landAt(action.tile).name}.`)
      return true
    }
    case 'doneBuild':
      if (phase.name !== 'build') return false
      resolveTile(g)
      return true
    case 'buy': {
      if (phase.name !== 'buy') return false
      const { price, name } = landAt(p.pos)
      if (p.cash < price) return false
      p.cash -= price
      g.lands[p.pos].owner = g.turn
      note(g, `Membeli ${name} seharga ${rupiah(price)}.`)
      afterTile(g)
      return true
    }
    case 'skip':
      if (phase.name !== 'buy' && phase.name !== 'tol') return false
      note(g, phase.name === 'buy' ? `Tidak jadi membeli ${landAt(p.pos).name}.` : 'Tidak jadi masuk tol.')
      afterTile(g)
      return true
    case 'tol':
      if (phase.name !== 'tol' || action.tile === p.pos || !isToll(g, action.tile)) return false
      p.cash -= RULES.toll
      g.negara += RULES.toll
      p.pos = action.tile
      note(g, `Lewat tol, keluar di ${BOARD[action.tile].name}.`)
      afterTile(g)
      return true
    case 'cardRoll':
      if (phase.name !== 'card' || cardOutcome(phase.deck, phase.id, phase.die)) return false
      phase.die = rollDie(rng)
      return true
    case 'cardOk': {
      if (phase.name !== 'card') return false
      const outcome = cardOutcome(phase.deck, phase.id, phase.die)
      if (!outcome) return false
      applyEffect(g, outcome.effect, getCard(phase.deck, phase.id).title)
      return true
    }
    case 'courtRoll':
      if (phase.name !== 'court' || phase.die !== null) return false
      phase.die = rollDie(rng)
      return true
    case 'courtOk': {
      if (phase.name !== 'court' || phase.die === null) return false
      const verdict = disasterLevel(phase.die)
      if (verdict === 'ringan') {
        p.cash += RULES.courtWin
        note(g, `Menang sidang, dapat ganti rugi ${rupiah(RULES.courtWin)}.`)
        afterTile(g)
        return true
      }
      sendToJail(g)
      if (verdict === 'brutal') applyEffect(g, { halfCash: true }, 'Sidang')
      else charge(g, RULES.courtFine, 'negara', 'Denda sidang')
      return true
    }
    case 'pay':
      if (phase.name !== 'bill') return false
      charge(g, phase.amount, phase.to, phase.title)
      return true
    case 'sell': {
      if (phase.name !== 'debt' || g.lands[action.tile]?.owner !== g.turn) return false
      const value = sellValue(g, action.tile)
      p.cash += value
      if (g.lands[action.tile].level > 0) g.lands[action.tile].level -= 1
      else toState(g, action.tile)
      note(g, `Menjual aset di ${landAt(action.tile).name}, dapat ${rupiah(value)}.`)
      return true
    }
    case 'settle':
      if (phase.name !== 'debt' || p.cash < phase.amount) return false
      charge(g, phase.amount, phase.to, phase.title)
      return true
    case 'end':
      if (phase.name !== 'end') return false
      nextTurn(g)
      return true
  }
}

/** Satu-satunya pintu masuk perubahan. State lama tidak pernah diubah. */
export function act(state: Game, action: Action, rng: Rng): Game {
  const next = structuredClone(state)
  deckRng = rng
  return run(next, action, rng) ? next : state
}
