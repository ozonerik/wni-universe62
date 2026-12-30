import { duckForEffect } from './bgm'
import { asleep } from './native'

/** Efek suara sintetis dengan Web Audio API, tanpa file audio. */
type Note = {
  freq: number
  /** Detik sejak suara dipicu. */
  at: number
  length: number
  type?: OscillatorType
  /** Frekuensi akhir untuk efek meluncur. */
  slideTo?: number
  /** Desis, bukan nada: `freq` jadi titik tengah saringannya. */
  noise?: boolean
  /** Pengali volume. */
  gain?: number
}

/** Ketukan dadu mengikuti saat dadu 3D menyentuh papan. */
const knock = (freq: number, at: number, gain = 1): Note[] => [
  { freq, at, length: 0.09, type: 'triangle', slideTo: freq * 0.6, gain: gain * 1.6 },
  { freq: freq * 4, at, length: 0.03, noise: true, gain },
]

const SOUNDS = {
  click: [{ freq: 420, at: 0, length: 0.05, type: 'square' }],
  start: [
    { freq: 392, at: 0, length: 0.12, type: 'square' },
    { freq: 523, at: 0.1, length: 0.12, type: 'square' },
    { freq: 659, at: 0.2, length: 0.22, type: 'square' },
  ],
  good: [
    { freq: 660, at: 0, length: 0.1, type: 'triangle' },
    { freq: 990, at: 0.09, length: 0.2, type: 'triangle' },
  ],
  bad: [{ freq: 260, at: 0, length: 0.32, type: 'sawtooth', slideTo: 90 }],
  dice: [
    { freq: 2600, at: 0, length: 0.12, noise: true, gain: 0.5 },
    ...knock(900, 0.36, 0.9),
    ...knock(1050, 0.42, 0.6),
    ...knock(980, 0.63, 0.6),
    ...knock(1150, 0.68, 0.4),
    ...knock(1000, 0.81, 0.35),
  ],
  // Pion melangkah: satu ketukan pendek per petak.
  step: [{ freq: 760, at: 0, length: 0.045, type: 'triangle' }],
  // Bunyi jalan tiap pion, satu kali per petak.
  ojol: [{ freq: 105, at: 0, length: 0.2, type: 'sawtooth', slideTo: 165, gain: 0.45 }],
  emak: [{ freq: 125, at: 0, length: 0.2, type: 'sawtooth', slideTo: 175, gain: 0.35 }, { freq: 1250, at: 0.02, length: 0.03, type: 'square', gain: 0.35 }],
  pakrt: [{ freq: 520, at: 0, length: 0.04, type: 'triangle', gain: 0.5 }, { freq: 480, at: 0.14, length: 0.04, type: 'triangle', gain: 0.4 }],
  oren: [{ freq: 420, at: 0, length: 0.1, type: 'triangle', slideTo: 820, gain: 0.8 }],
  sultan: [{ freq: 900, at: 0, length: 0.28, noise: true, gain: 0.55 }],
  anakkos: [{ freq: 90, at: 0, length: 0.12, type: 'sawtooth', slideTo: 130, gain: 0.45 }, { freq: 95, at: 0.16, length: 0.12, type: 'sawtooth', slideTo: 125, gain: 0.4 }],
  // Bel becak dan klakson angkot saat mulai jalan.
  bel: [0, 0.13, 0.34, 0.47].map((at): Note => ({ freq: 2350, at, length: 0.22, type: 'triangle', gain: 0.7 })),
  klakson: [{ freq: 392, at: 0, length: 0.11, type: 'square', gain: 0.55 }, { freq: 392, at: 0.17, length: 0.2, type: 'square', gain: 0.55 }],
  card: [{ freq: 300, at: 0, length: 0.14, type: 'triangle', slideTo: 900 }],
  cash: [
    { freq: 1320, at: 0, length: 0.06, type: 'square' },
    { freq: 1760, at: 0.07, length: 0.12, type: 'square' },
  ],
  over: [
    { freq: 392, at: 0, length: 0.25, type: 'triangle' },
    { freq: 349, at: 0.24, length: 0.25, type: 'triangle' },
    { freq: 311, at: 0.48, length: 0.25, type: 'triangle' },
    { freq: 262, at: 0.72, length: 0.6, type: 'triangle' },
  ],
  // Efek petak. Waktunya mengikuti animasi di src/scene/Effects.tsx.
  tol: [
    { freq: 1850, at: 0.35, length: 0.14, type: 'square', gain: 0.8 },
    { freq: 220, at: 0.6, length: 0.3, type: 'sawtooth', slideTo: 330, gain: 0.25 },
  ],
  pungli: [
    { freq: 2350, at: 0, length: 0.12, type: 'square', gain: 0.5 },
    { freq: 2500, at: 0.15, length: 0.38, type: 'square', slideTo: 2250, gain: 0.5 },
    { freq: 2900, at: 0.15, length: 0.35, noise: true, gain: 0.5 },
  ],
  lapas: [
    { freq: 420, at: 0.4, length: 0.33, type: 'sawtooth', slideTo: 120, gain: 0.35 },
    { freq: 95, at: 0.75, length: 0.5, type: 'square', slideTo: 55, gain: 1.3 },
    { freq: 1400, at: 0.75, length: 0.16, noise: true, gain: 1.6 },
    { freq: 731, at: 0.75, length: 0.6, type: 'triangle', gain: 0.6 },
    { freq: 1187, at: 0.75, length: 0.45, type: 'triangle', gain: 0.4 },
  ],
  sidang: [...knock(330, 0.3, 1.5), ...knock(330, 0.62, 1.5)],
  tilang: [
    { freq: 5200, at: 0, length: 0.04, noise: true, gain: 1.6 },
    { freq: 3400, at: 0.09, length: 0.07, noise: true, gain: 1.4 },
    { freq: 880, at: 0.35, length: 0.2, type: 'triangle', gain: 0.5 },
    { freq: 660, at: 0.6, length: 0.25, type: 'triangle', gain: 0.5 },
  ],
  pajak: [{ freq: 720, at: 0, length: 0.75, type: 'triangle', slideTo: 90, gain: 1.4 }],
  warkop: [
    { freq: 1900, at: 0, length: 0.55, noise: true, gain: 0.35 },
    { freq: 523, at: 0.1, length: 0.22, type: 'triangle' },
    { freq: 659, at: 0.28, length: 0.35, type: 'triangle' },
  ],
  gajian: [
    { freq: 3200, at: 0, length: 0.07, noise: true, gain: 1.2 },
    { freq: 2093, at: 0.1, length: 0.12, type: 'square', gain: 0.6 },
    { freq: 2637, at: 0.18, length: 0.5, type: 'triangle', gain: 1.2 },
    { freq: 3136, at: 0.2, length: 0.45, type: 'triangle', gain: 0.8 },
  ],
  // Pembuka celetukan kartu: cha-ching untuk Hoki, trombon turun untuk Apes.
  hoki: [
    { freq: 3200, at: 0, length: 0.07, noise: true, gain: 1 },
    { freq: 2093, at: 0.08, length: 0.1, type: 'square', gain: 0.5 },
    { freq: 2637, at: 0.16, length: 0.42, type: 'triangle', gain: 1 },
    ...[784, 988, 1175].map((freq, i): Note => ({ freq, at: 0.2 + i * 0.08, length: 0.2, type: 'triangle' })),
  ],
  apes: [
    { freq: 294, at: 0, length: 0.17, type: 'sawtooth', slideTo: 285, gain: 0.7 },
    { freq: 277, at: 0.18, length: 0.17, type: 'sawtooth', slideTo: 268, gain: 0.7 },
    { freq: 262, at: 0.36, length: 0.42, type: 'sawtooth', slideTo: 165, gain: 0.8 },
  ],
} satisfies Record<string, Note[]>

export type SoundName = keyof typeof SOUNDS

/** Efek penting: musik latar mengecil selama bunyinya. */
const LOUD = new Set<SoundName>(['tol', 'lapas', 'sidang', 'gajian', 'pungli', 'tilang', 'pajak', 'warkop', 'hoki', 'apes', 'over'])

const VOLUME = 0.12
let context: AudioContext | null = null
/** Semua nada lewat sini supaya bisa diputus sekaligus. */
let output: GainNode | null = null
let hiss: AudioBuffer | null = null

function noiseBuffer(ctx: AudioContext): AudioBuffer {
  if (hiss) return hiss
  hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = hiss.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return hiss
}

/**
 * Panggil dari event klik: browser memblokir audio sebelum ada interaksi.
 * `pace` di bawah 1 memadatkan jarak antar nada untuk mode cepat.
 */
export function playSound(name: SoundName, pace = 1) {
  if (typeof AudioContext === 'undefined' || asleep()) return
  context ??= new AudioContext()
  // Selain 'suspended', Safari di iOS memakai 'interrupted' setelah pindah aplikasi atau telepon.
  if (context.state !== 'running') context.resume().catch(() => {})
  if (!output) {
    output = context.createGain()
    output.connect(context.destination)
  }

  const notes: Note[] = SOUNDS[name]
  if (LOUD.has(name)) duckForEffect(Math.max(...notes.map(({ at, length }) => at * pace + length)) * 1000)
  for (const { freq, at, length, type = 'sine', slideTo, noise, gain: level = 1 } of notes) {
    const start = context.currentTime + at * pace
    const end = start + length
    const gain = context.createGain()
    gain.gain.setValueAtTime(VOLUME * level, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    gain.connect(output)

    if (noise) {
      const source = context.createBufferSource()
      const filter = context.createBiquadFilter()
      source.buffer = noiseBuffer(context)
      filter.type = 'bandpass'
      filter.frequency.value = freq
      source.connect(filter).connect(gain)
      source.start(start)
      source.stop(end)
      continue
    }
    const osc = context.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(freq, start)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, end)
    osc.connect(gain)
    osc.start(start)
    osc.stop(end)
  }
}

/** Hentikan semua suara yang sedang atau akan berbunyi. */
export function stopSound() {
  output?.disconnect()
  output = null
}
