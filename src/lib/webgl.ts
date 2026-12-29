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

const query = () => matchMedia('(min-width: 64rem)')
const subscribe = (changed: () => void) => {
  const media = query()
  media.addEventListener('change', changed)
  return () => media.removeEventListener('change', changed)
}

/** Layar cukup lebar untuk panel yang mengambang di kiri dan kanan. */
export const useWide = () => useSyncExternalStore(subscribe, () => query().matches)
