import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { calmMotion } from '../lib/fx'

export const CALM = calmMotion()

/** Dibaca kamera dan lampu setiap frame, ditulis oleh efek yang sedang berjalan. */
export const mood = {
  shake: 0,
  /** 0 terang biasa, 1 paling redup. */
  dim: 0,
  glow: { color: '#ffffff', power: 0, x: 0, y: 1.5, z: 0 },
}

/** Titik tengah area papan yang tidak tertutup panel, dalam koordinat layar -1..1. */
export const focus = { x: 0, y: 0 }

/** Jalankan `step` tiap frame dengan kemajuan 0..1 dan detik sejak komponen tampil. */
export function useTimeline(ms: number, step: (t: number, seconds: number) => void) {
  const start = useRef<number | null>(null)
  useFrame(() => {
    const now = performance.now()
    start.current ??= now
    const passed = now - start.current
    step(Math.min(1, passed / ms), passed / 1000)
  })
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
/** Kemajuan 0..1 di dalam rentang a..b. */
export const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
export const easeOut = (t: number) => 1 - (1 - t) ** 3
export const easeInOut = (t: number) => t * t * (3 - 2 * t)
/** Melewati 1 sedikit lalu kembali, untuk benda yang muncul mendadak. */
export const pop = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2
