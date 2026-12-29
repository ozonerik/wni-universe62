import { useEffect, useRef, useState } from 'react'

/** Titik tiap mata dadu pada kisi 3x3. */
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

/** Putaran kubus supaya mata tertentu menghadap depan. */
const TURN: Record<number, [number, number]> = {
  1: [0, 0],
  2: [0, -90],
  3: [-90, 0],
  4: [90, 0],
  5: [0, 90],
  6: [0, 180],
}

const FACES = [
  [1, 'rotateY(0deg)'],
  [2, 'rotateY(90deg)'],
  [3, 'rotateX(90deg)'],
  [4, 'rotateX(-90deg)'],
  [5, 'rotateY(-90deg)'],
  [6, 'rotateY(180deg)'],
] as const

/** Dadu 3D. Berputar setiap `rollKey` berganti, meskipun angkanya sama. */
export function Die({ value, rollKey }: { value: number; rollKey: string | number }) {
  const [spin, setSpin] = useState(0)
  const last = useRef(rollKey)

  useEffect(() => {
    if (last.current === rollKey) return
    last.current = rollKey
    setSpin((s) => s + 1)
  }, [rollKey])

  const [x, y] = TURN[value]
  return (
    <span className="dadu-panggung" role="img" aria-label={`Dadu ${value}`}>
      <span
        className="dadu"
        style={{ transform: `rotateX(${x + spin * 360}deg) rotateY(${y + spin * 720}deg)` }}
      >
        {FACES.map(([face, turn]) => (
          <span key={face} className="dadu-sisi" style={{ transform: `${turn} translateZ(calc(var(--dadu) / 2))` }}>
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} className={PIPS[face].includes(i) ? (face === 1 ? 'titik bg-cabai' : 'titik bg-tinta') : ''} />
            ))}
          </span>
        ))}
      </span>
    </span>
  )
}
