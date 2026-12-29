import { CanvasTexture, SRGBColorSpace } from 'three'
import { BOARD, GROUPS, PAWNS } from '../data/board'
import { rentOf } from '../game/engine'
import type { DeckId, Game, SpecialKind } from '../game/types'
import { rupiah } from '../lib/format'
import { GAP, PLACES } from './layout'

/** Piksel per satuan papan. */
const PX = 176
const INK = '#0c2f3a'
const TITLE = '"Fredoka Variable", system-ui, sans-serif'
const BODY = '"Figtree Variable", system-ui, sans-serif'

export type Icons = Partial<Record<SpecialKind, HTMLImageElement>>

export const DECK_COLOR: Record<DeckId, string> = { hoki: '#1f9d77', apes: '#5a3d8c' }

const FILL: Record<SpecialKind, string> = {
  start: '#6fd8ab',
  lapas: '#b9c8cc',
  warkop: '#e9cfa6',
  pengadilan: '#c4e8ec',
  hoki: DECK_COLOR.hoki,
  apes: DECK_COLOR.apes,
  tol: '#cfdcdf',
  pajak: '#e8f6f4',
  pungli: '#e8f6f4',
  tilang: '#e8f6f4',
}

function canvas(w: number, h: number) {
  const el = document.createElement('canvas')
  el.width = Math.round(w)
  el.height = Math.round(h)
  return { el, ctx: el.getContext('2d')! }
}

function finish(el: HTMLCanvasElement) {
  const texture = new CanvasTexture(el)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function mix(color: string, amount: number) {
  const n = parseInt(color.slice(1), 16)
  const part = (shift: number) => Math.round(((n >> shift) & 255) * amount + 255 * (1 - amount))
  return `rgb(${part(16)} ${part(8)} ${part(0)})`
}

/** Tulis sebaris teks, dikecilkan kalau tidak muat. */
function line(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, font = BODY, weight = 700) {
  ctx.font = `${weight} ${size}px ${font}`
  const width = ctx.measureText(text).width
  if (width > max) ctx.font = `${weight} ${(size * max) / width}px ${font}`
  ctx.fillText(text, x, y)
}

/** Yang menentukan gambar satu petak, supaya petak yang tidak berubah tidak digambar ulang. */
export function tileKey(game: Game, i: number) {
  const land = game.lands[i]
  if (!land) return ''
  const pawn = typeof land.owner === 'number' ? game.players[land.owner].pawn : land.owner
  return `${pawn}|${land.tol}|${land.owner === null || land.tol ? 0 : rentOf(game, i)}`
}

export function drawTile(game: Game, i: number, icons: Icons, small: boolean) {
  const { w, d, inX, inZ, corner } = PLACES[i]
  const tile = BOARD[i]
  const land = game.lands[i]
  const W = (w - GAP) * PX
  const H = (d - GAP) * PX
  const { el, ctx } = canvas(W, H)
  ctx.beginPath()
  ctx.roundRect(0, 0, W, H, 20)
  ctx.clip()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  if (tile.kind !== 'tanah' || land.tol) {
    const kind = tile.kind === 'tanah' ? 'tol' : tile.kind
    const label = tile.kind === 'tanah' ? `Tol ${tile.name}` : corner ? tile.name : tile.name.split(' ')[0]
    const icon = icons[kind]
    const size = corner ? 92 : 72
    ctx.fillStyle = FILL[kind]
    ctx.fillRect(0, 0, W, H)
    // Isi sudut digeser keluar karena benda 3D berdiri di sisi dalamnya.
    const cx = W / 2 - (corner || inX ? inX * W * 0.12 : 0)
    const cy = H / 2 - (corner || inZ ? inZ * H * 0.1 : 0)
    if (icon) ctx.drawImage(icon, cx - size / 2, cy - size * 0.72, size, size)
    ctx.fillStyle = kind === 'hoki' || kind === 'apes' ? '#fff' : INK
    line(ctx, label, cx, cy + size * 0.55, W - 18, corner ? 46 : 38)
    return finish(el)
  }

  const owner = typeof land.owner === 'number' ? game.players[land.owner] : null
  ctx.fillStyle = owner ? mix(PAWNS[owner.pawn].color, 0.42) : '#fffdf8'
  ctx.fillRect(0, 0, W, H)
  if (land.owner === 'negara') {
    ctx.strokeStyle = '#bccacd'
    ctx.lineWidth = 14
    for (let x = -H; x < W; x += 40) {
      ctx.beginPath()
      ctx.moveTo(x, H)
      ctx.lineTo(x + H, 0)
      ctx.stroke()
    }
  }

  // Pita warna pulau ada di sisi dalam; teksnya memakai sisa petak.
  const strip = 0.36 * PX
  ctx.fillStyle = GROUPS[tile.group].color
  if (inX) ctx.fillRect(inX > 0 ? W - strip : 0, 0, strip, H)
  else ctx.fillRect(0, inZ > 0 ? H - strip : 0, W, strip)
  const cx = W / 2 - (inX * strip) / 2
  const cy = H / 2 - (inZ * strip) / 2
  const room = (inX ? W - strip : W) - 14

  ctx.fillStyle = INK
  if (small) {
    line(ctx, tile.code, cx, cy, room, 74, TITLE, 700)
    return finish(el)
  }
  const words = tile.name.split(' ')
  const price = rupiah(land.owner === null ? tile.price : rentOf(game, i)).replace('Rp', '')
  const rows = words.length > 1 ? words : [tile.name]
  const top = cy - (inX ? 22 : 34) - (rows.length - 1) * 20
  rows.forEach((word, k) => line(ctx, word, cx, top + k * 44, room, inX ? 54 : 45))
  line(ctx, price, cx, top + rows.length * 44 + 4, room, 35, BODY, 600)
  return finish(el)
}

export function drawDeck(deck: DeckId, icons: Icons) {
  const { el, ctx } = canvas(300, 410)
  ctx.fillStyle = '#fffdf8'
  ctx.beginPath()
  ctx.roundRect(0, 0, 300, 410, 34)
  ctx.fill()
  ctx.fillStyle = DECK_COLOR[deck]
  ctx.beginPath()
  ctx.roundRect(16, 16, 268, 378, 24)
  ctx.fill()
  const icon = icons[deck]
  if (icon) ctx.drawImage(icon, 75, 85, 150, 150)
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  line(ctx, deck === 'hoki' ? 'Hoki' : 'Apes', 150, 295, 240, 72, TITLE, 600)
  return finish(el)
}

/** Sisi depan kartu yang sedang terbang. */
export function drawFace(deck: DeckId, title: string) {
  const { el, ctx } = canvas(300, 410)
  ctx.fillStyle = '#fffdf8'
  ctx.beginPath()
  ctx.roundRect(0, 0, 300, 410, 34)
  ctx.fill()
  ctx.save()
  ctx.clip()
  ctx.fillStyle = DECK_COLOR[deck]
  ctx.fillRect(0, 0, 300, 84)
  ctx.restore()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#fff'
  line(ctx, deck === 'hoki' ? 'Hoki' : 'Apes', 150, 44, 240, 44, TITLE, 600)

  ctx.fillStyle = INK
  ctx.font = `600 38px ${TITLE}`
  const rows: string[] = []
  for (const word of title.split(' ')) {
    const last = rows[rows.length - 1]
    if (last && ctx.measureText(`${last} ${word}`).width < 256) rows[rows.length - 1] = `${last} ${word}`
    else rows.push(word)
  }
  rows.forEach((row, i) => line(ctx, row, 150, 245 + (i - (rows.length - 1) / 2) * 46, 264, 38, TITLE, 600))
  return finish(el)
}

export function drawTitle() {
  const { el, ctx } = canvas(900, 150)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'right'
  ctx.fillStyle = '#ff7a5c'
  ctx.beginPath()
  ctx.roundRect(690, 14, 200, 122, 61)
  ctx.fill()
  ctx.fillStyle = INK
  ctx.font = `600 92px ${TITLE}`
  ctx.fillText('+62', 868, 80)
  ctx.fillStyle = '#fff'
  ctx.fillText('WNI Universe', 660, 80)
  return finish(el)
}

export const loadFonts = () =>
  Promise.all([
    document.fonts.load(`700 40px ${BODY}`),
    document.fonts.load(`600 40px ${TITLE}`),
  ]).catch(() => [])
