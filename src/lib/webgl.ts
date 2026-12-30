import { useSyncExternalStore } from 'react'

/** Three.js butuh WebGL 2. Tanpa itu permainan memakai papan 2D. */
export function hasWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return gl !== null
  } catch {
    return false
  }
}

/**
 * `lebar`: panel mengambang di kiri dan kanan. `datar`: sama, tetapi ringkas untuk HP yang direbahkan.
 * `tegak`: pemain di atas papan, dompet bisa dibuka. App menaruhnya di `data-layout` untuk index.css.
 */
export type Layout = 'lebar' | 'datar' | 'tegak'

const QUERIES = ['(orientation: landscape) and (max-height: 32rem) and (min-width: 30rem)', '(min-width: 64rem)']
const matches = (query: string) => matchMedia(query).matches
const subscribe = (changed: () => void) => {
  const media = QUERIES.map((query) => matchMedia(query))
  media.forEach((m) => m.addEventListener('change', changed))
  return () => media.forEach((m) => m.removeEventListener('change', changed))
}
const layoutNow = (): Layout => (matches(QUERIES[0]) ? 'datar' : matches(QUERIES[1]) ? 'lebar' : 'tegak')

export const useLayout = () => useSyncExternalStore(subscribe, layoutNow)
