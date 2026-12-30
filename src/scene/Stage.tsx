import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ICONS } from '../components/Board'
import { BOARD } from '../data/board'
import type { Game, SpecialKind } from '../game/types'
import type { Fx } from '../lib/fx'
import type { Theme } from '../lib/themes'
import type { Speech } from '../lib/voice'
import type { Layout } from '../lib/webgl'
import { Center } from './Center'
import { Dice3D } from './Dice3D'
import { Effects } from './Effects'
import { Pawns } from './Pawns'
import { Props } from './Props'
import { Ground } from './Ground'
import { Lights, Rig } from './Rig'
import { loadFonts, type Icons } from './textures'
import { Tiles } from './Tiles'

const KINDS = Object.keys(ICONS) as SpecialKind[]

type Shut = { kiri: boolean; kanan: boolean }

/** Ruang yang ditempati panel di atas kanvas. Samakan dengan ukuran panel di index.css. */
function insetsFor(width: number, layout: Layout, players: number, shut: Shut) {
  if (layout === 'datar') return { left: shut.kiri ? 8 : 148, right: shut.kanan ? 8 : 196, top: shut.kanan ? 26 : 14, bottom: 10 }
  if (layout === 'tegak') return { left: 6, right: 6, top: 100 + Math.ceil(players / 3) * 61, bottom: 136 }
  const [left, right] = width >= 1280 ? [272, 352] : [240, 304]
  return { left, right, top: 62, bottom: 146 }
}

function useIcons() {
  const box = useRef<HTMLDivElement>(null)
  const [icons, setIcons] = useState<Icons>({})
  useEffect(() => {
    let live = true
    const load = async () => {
      const entries = await Promise.all(
        KINDS.map(async (kind, i) => {
          const svg = box.current!.children[i].cloneNode(true) as SVGElement
          svg.setAttribute('stroke', kind === 'hoki' || kind === 'apes' ? '#ffffff' : '#0c2f3a')
          const image = new Image()
          image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`
          await image.decode().catch(() => {})
          return [kind, image] as const
        }),
      )
      if (live) setIcons(Object.fromEntries(entries))
    }
    void load()
    return () => {
      live = false
    }
  }, [])
  const source = (
    <div ref={box} hidden>
      {KINDS.map((kind) => {
        const Icon = ICONS[kind]
        return <Icon key={kind} size={192} strokeWidth={2} />
      })}
    </div>
  )
  return { icons, source }
}

interface Props3D {
  game: Game
  fx: Fx | null
  fast: boolean
  speech: Speech | null
  theme: Theme
  /** Bertambah setiap tombol Reset Kamera ditekan. */
  reset: number
  layout: Layout
  players: number
  /** Panel yang sedang dilipat. */
  shut: Shut
  onOpen: (tile: number) => void
  /** WebGL hilang di tengah jalan: pindah ke papan 2D. */
  onLost: () => void
}

export default function Stage({ game, fx, fast, speech, theme, reset, layout, players, shut, onOpen, onLost }: Props3D) {
  const { icons, source } = useIcons()
  const [fonts, setFonts] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const [sharp, setSharp] = useState(true)
  const [size, setSize] = useState({ width: 1000, height: 800 })
  const frame = useRef<HTMLDivElement>(null)
  const probe = useRef<HTMLDivElement>(null)
  /** Notch dan bilah gestur: atas, kanan, bawah, kiri. */
  const [safe, setSafe] = useState([0, 0, 0, 0])
  const insets = useMemo(() => {
    const { left, right, top, bottom } = insetsFor(size.width, layout, players, shut)
    return { top: top + safe[0], right: right + safe[1], bottom: bottom + safe[2], left: left + safe[3] }
  }, [size.width, layout, players, shut.kiri, shut.kanan, safe])
  const roll = game.log.find((l) => l.text.startsWith('Dadu'))?.id ?? 0

  useEffect(() => {
    void loadFonts().then(() => setFonts((n) => n + 1))
    const watcher = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    watcher.observe(frame.current!)
    const edges = new ResizeObserver(() => {
      const css = getComputedStyle(probe.current!)
      setSafe([css.paddingTop, css.paddingRight, css.paddingBottom, css.paddingLeft].map(parseFloat))
    })
    edges.observe(probe.current!, { box: 'border-box' })
    return () => {
      watcher.disconnect()
      edges.disconnect()
    }
  }, [])

  return (
    <div ref={frame} className="absolute inset-0">
      {source}
      <div ref={probe} className="area-aman" aria-hidden />
      <Canvas
        flat
        shadows="percentage"
        dpr={sharp ? [1, 2] : 1}
        camera={{ fov: 26, near: 1, far: 220, position: [20, 24, 20] }}
        style={{ cursor: hover === null ? 'grab' : 'pointer' }}
        aria-hidden
        onCreated={({ gl }) => {
          const el = gl.domElement
          let timer = 0
          el.addEventListener('webglcontextlost', () => {
            // Kanvas yang dilepas React juga memicu ini; yang itu diabaikan.
            timer = window.setTimeout(() => el.isConnected && onLost(), 2500)
          })
          el.addEventListener('webglcontextrestored', () => clearTimeout(timer))
        }}
      >
        <PerformanceMonitor onDecline={() => setSharp(false)} />
        <color attach="background" args={[theme.base]} />
        <fog attach="fog" args={[theme.base, 45, 125]} />
        <Rig insets={insets} reset={reset} />
        <Lights />
        <Ground theme={theme} />
        <Center icons={icons} fonts={fonts} />
        <Tiles game={game} icons={icons} small={size.width < 640} fonts={fonts} hover={hover} onOpen={onOpen} onHover={setHover} />
        <Props game={game} fx={fx} />
        <Dice3D dice={game.dice} roll={roll} fast={fast} />
        <Pawns game={game} fx={fx} fast={fast} speech={speech} />
        <Effects game={game} fx={fx} icons={icons} />
      </Canvas>
      {/* Kanvas tidak terbaca pembaca layar dan keyboard, jadi petaknya juga ada sebagai tombol. */}
      <ul className="sr-only" aria-label="Petak papan">
        {BOARD.map((tile, i) => (
          <li key={i}>
            <button type="button" onClick={() => onOpen(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
              {tile.name}
              {game.players.filter((p) => p.alive && p.pos === i).map((p) => `, ${p.name} di sini`)}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
