import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ICONS } from '../components/Board'
import { BOARD } from '../data/board'
import type { Game, SpecialKind } from '../game/types'
import type { Fx } from '../lib/fx'
import { Center } from './Center'
import { Dice3D } from './Dice3D'
import { Effects } from './Effects'
import { Pawns } from './Pawns'
import { Props } from './Props'
import { Lights, Rig, view } from './Rig'
import { Sea } from './Sea'
import { loadFonts, type Icons } from './textures'
import { Tiles } from './Tiles'

const KINDS = Object.keys(ICONS) as SpecialKind[]

/** Ruang yang ditempati panel di atas kanvas. Samakan dengan kelas `panggung` di index.css. */
function insetsFor(width: number, wide: boolean) {
  if (!wide) return { left: 6, right: 6, top: 10, bottom: 124 }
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
  wide: boolean
  onOpen: (tile: number) => void
  /** WebGL hilang di tengah jalan: pindah ke papan 2D. */
  onLost: () => void
}

export default function Stage({ game, fx, fast, wide, onOpen, onLost }: Props3D) {
  const { icons, source } = useIcons()
  const [fonts, setFonts] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const [sharp, setSharp] = useState(true)
  const [size, setSize] = useState({ width: 1000, height: 800 })
  const frame = useRef<HTMLDivElement>(null)
  const insets = useMemo(() => insetsFor(size.width, wide), [size.width, wide])
  const roll = game.log.find((l) => l.text.startsWith('Dadu'))?.id ?? 0

  useEffect(() => {
    void loadFonts().then(() => setFonts((n) => n + 1))
    const watcher = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    watcher.observe(frame.current!)
    return () => watcher.disconnect()
  }, [])

  return (
    <div ref={frame} className="absolute inset-0">
      {source}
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
        <color attach="background" args={['#0d5566']} />
        <fog attach="fog" args={['#0d5566', 45, 130]} />
        <Rig insets={insets} wide={wide} />
        <Lights />
        <Sea />
        <Center icons={icons} fonts={fonts} />
        <Tiles game={game} icons={icons} small={size.width < 640} fonts={fonts} hover={hover} onOpen={onOpen} onHover={setHover} />
        <Props game={game} fx={fx} />
        <Dice3D dice={game.dice} roll={roll} fast={fast} />
        <Pawns game={game} fx={fx} fast={fast} facing={view(size.width, size.height).turn} />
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
