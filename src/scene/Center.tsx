import { useEffect, useMemo } from 'react'
import { ExtrudeGeometry, Shape, type CanvasTexture } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ISLANDS } from '../components/Archipelago'
import { GROUPS } from '../data/board'
import type { DeckId } from '../game/types'
import { DECKS } from './layout'
import { DECK_COLOR, drawDeck, drawTitle, type Icons } from './textures'

const BASE = new RoundedBoxGeometry(12.42, 0.6, 12.42, 4, 0.28)
const FIELD = new RoundedBoxGeometry(8.75, 0.1, 8.75, 3, 0.05)

const SCALE = 0.168
function island(coords: string, depth: number, grow: number) {
  const shape = new Shape()
  coords.split(' ').forEach((pair, i) => {
    const [lon, lat] = pair.split(',').map(Number)
    const x = (lon - 118) * SCALE
    const y = (lat + 2.4) * SCALE
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  })
  return new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: grow,
    bevelSegments: 2,
  }).rotateX(-Math.PI / 2)
}

const LAND = ISLANDS.map(([group, coords]) => ({ color: GROUPS[group].color, geometry: island(coords, 0.16, 0.035) }))
const SHORE = ISLANDS.map(([, coords]) => island(coords, 0.01, 0.13))

function useTexture(make: () => CanvasTexture, deps: unknown[]) {
  const texture = useMemo(make, deps)
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

const CARD = new RoundedBoxGeometry(1.5, 0.42, 2.05, 3, 0.05)

function Deck({ deck, icons, fonts }: { deck: DeckId; icons: Icons; fonts: number }) {
  const texture = useTexture(() => drawDeck(deck, icons), [deck, icons, fonts])
  const [x, z] = DECKS[deck]
  return (
    <group position={[x, 0, z]} rotation-y={deck === 'hoki' ? 0.09 : -0.09}>
      <mesh geometry={CARD} position-y={0.25} castShadow receiveShadow>
        <meshStandardMaterial color="#fffaf0" />
      </mesh>
      {[0.14, 0.22, 0.3, 0.38].map((y) => (
        <mesh key={y} position-y={y}>
          <boxGeometry args={[1.51, 0.014, 2.06]} />
          <meshStandardMaterial color={DECK_COLOR[deck]} />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position-y={0.465} receiveShadow>
        <planeGeometry args={[1.5, 2.05]} />
        <meshStandardMaterial map={texture} alphaTest={0.5} />
      </mesh>
    </group>
  )
}

/** Alas papan dengan peta Nusantara timbul, judul, dan dua tumpukan kartu. */
export function Center({ icons, fonts }: { icons: Icons; fonts: number }) {
  const title = useTexture(drawTitle, [fonts])
  return (
    <>
      <mesh geometry={BASE} position-y={-0.31} castShadow receiveShadow>
        <meshStandardMaterial color="#083a47" roughness={0.7} />
      </mesh>
      <mesh geometry={FIELD} position-y={-0.02} receiveShadow>
        <meshStandardMaterial color="#1a8191" roughness={0.75} />
      </mesh>
      <group position={[0, 0.03, -1.35]}>
        {SHORE.map((geometry, i) => (
          <mesh key={i} geometry={geometry} receiveShadow><meshStandardMaterial color="#6cc9cd" /></mesh>
        ))}
        {LAND.map(({ color, geometry }, i) => (
          <mesh key={i} geometry={geometry} position-y={0.05} castShadow receiveShadow>
            <meshStandardMaterial color={color} roughness={0.7} />
          </mesh>
        ))}
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[1.95, 0.04, -3.75]}>
        <planeGeometry args={[4.3, 0.717]} />
        <meshBasicMaterial map={title} transparent />
      </mesh>
      <Deck deck="hoki" icons={icons} fonts={fonts} />
      <Deck deck="apes" icons={icons} fonts={fonts} />
    </>
  )
}
