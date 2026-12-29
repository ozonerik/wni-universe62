/** Efek suara sintetis dengan Web Audio API, tanpa file audio. */
type Note = {
  freq: number
  /** Detik sejak suara dipicu. */
  at: number
  length: number
  type?: OscillatorType
  /** Frekuensi akhir untuk efek meluncur. */
  slideTo?: number
}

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
  // Ketukan "tek tek tek" ala tukang nasi goreng lewat.
  year: [
    { freq: 1250, at: 0, length: 0.04, type: 'triangle' },
    { freq: 1250, at: 0.11, length: 0.04, type: 'triangle' },
    { freq: 1600, at: 0.22, length: 0.07, type: 'triangle' },
  ],
  over: [
    { freq: 392, at: 0, length: 0.25, type: 'triangle' },
    { freq: 349, at: 0.24, length: 0.25, type: 'triangle' },
    { freq: 311, at: 0.48, length: 0.25, type: 'triangle' },
    { freq: 262, at: 0.72, length: 0.6, type: 'triangle' },
  ],
} satisfies Record<string, Note[]>

export type SoundName = keyof typeof SOUNDS

const VOLUME = 0.12
let context: AudioContext | null = null
/** Semua nada lewat sini supaya bisa diputus sekaligus. */
let output: GainNode | null = null

/** Panggil dari event klik: browser memblokir audio sebelum ada interaksi. */
export function playSound(name: SoundName) {
  if (typeof AudioContext === 'undefined') return
  context ??= new AudioContext()
  // Selain 'suspended', Safari di iOS memakai 'interrupted' setelah pindah aplikasi atau telepon.
  if (context.state !== 'running') context.resume().catch(() => {})
  if (!output) {
    output = context.createGain()
    output.connect(context.destination)
  }

  const notes: Note[] = SOUNDS[name]
  for (const { freq, at, length, type = 'sine', slideTo } of notes) {
    const start = context.currentTime + at
    const end = start + length
    const osc = context.createOscillator()
    const gain = context.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, start)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, end)
    gain.gain.setValueAtTime(VOLUME, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    osc.connect(gain).connect(output)
    osc.start(start)
    osc.stop(end)
  }
}

/** Hentikan semua suara yang sedang atau akan berbunyi. */
export function stopSound() {
  output?.disconnect()
  output = null
}
