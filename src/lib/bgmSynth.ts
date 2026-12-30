import type { TrackId } from './bgmTracks'

/** Musik cadangan dari kode, dipakai kalau berkas .mp3-nya tidak bisa dimuat. */
type Voice = 'gamelan' | 'gong' | 'piano' | 'bass' | 'kotak' | 'kick' | 'snare' | 'hat' | 'tak'

interface Layer {
  voice: Voice
  gain: number
  /** Lama satu nada dalam ketukan. */
  length: number
  /**
   * Satu string per birama, diulang dari awal kalau habis. Isinya dibagi rata ke empat ketukan:
   * nama nada, `+` untuk akor, `x` untuk perkusi, dan `.` untuk diam.
   */
  bars: string[]
}

interface Tune {
  bpm: number
  /** Not seperdelapan kedua dimundurkan sekian bagian ketukan. */
  swing?: number
  layers: Layer[]
}

export const TUNES: Record<TrackId, Tune> = {
  santai: {
    bpm: 96,
    layers: [
      {
        voice: 'gamelan', gain: 0.5, length: 1.2,
        bars: [
          'G4 . A4 C5 . A4 G4 .', 'E4 . G4 A4 . G4 E4 D4', 'C4 . D4 E4 . G4 A4 G4', 'E4 . D4 . C4 . . .',
          'C5 . D5 E5 . D5 C5 A4', 'G4 . A4 C5 . A4 G4 E4', 'D4 . E4 G4 . A4 G4 E4', 'D4 E4 D4 . C4 . . .',
        ],
      },
      { voice: 'gamelan', gain: 0.25, length: 0.6, bars: ['C5 G4 E5 G4 C5 G4 E5 G4', 'A4 E4 C5 E4 A4 E4 C5 E4'] },
      { voice: 'gong', gain: 0.6, length: 3, bars: ['C2 . . .', 'A2 . G2 .'] },
      { voice: 'bass', gain: 0.45, length: 0.8, bars: ['C3 . G2 .', 'A2 . E3 .'] },
      { voice: 'tak', gain: 0.3, length: 0.1, bars: ['. . x . . x . x'] },
    ],
  },
  warkop: {
    bpm: 74, swing: 0.12,
    layers: [
      { voice: 'piano', gain: 0.32, length: 3.4, bars: ['F3+A3+C4+E4 . . .', 'E3+G3+B3+D4 . . .', 'D3+F3+A3+C4 . . .', 'C3+E3+G3+B3 . . .'] },
      { voice: 'piano', gain: 0.3, length: 0.9, bars: ['. . . C5 . A4 . G4', '. . B4 . . G4 . .', '. . . A4 . F4 . E4', '. . G4 . . . . .'] },
      { voice: 'bass', gain: 0.6, length: 1.4, bars: ['F2 . . F2 . . C3 .', 'E2 . . E2 . . B2 .', 'D2 . . D2 . . A2 .', 'C2 . . C2 . G2 . .'] },
      { voice: 'kick', gain: 0.8, length: 0.3, bars: ['x . . . . x . .'] },
      { voice: 'snare', gain: 0.35, length: 0.2, bars: ['. x . x'] },
      { voice: 'hat', gain: 0.14, length: 0.06, bars: ['x x x x x x x x'] },
    ],
  },
  arcade: {
    bpm: 140,
    layers: [
      {
        voice: 'kotak', gain: 0.2, length: 0.4,
        bars: [
          'A4 . C5 A4 E5 . D5 C5', 'B4 . D5 B4 G4 . A4 B4', 'C5 . E5 C5 A5 . G5 E5', 'D5 C5 B4 G4 A4 . . .',
          'F5 . E5 D5 E5 . C5 A4', 'G4 . B4 D5 G5 . F5 D5', 'E5 . C5 A4 F5 . E5 D5', 'C5 B4 G#4 B4 A4 . A4 .',
        ],
      },
      { voice: 'bass', gain: 0.6, length: 0.4, bars: ['A2 A2 E3 A2', 'G2 G2 D3 G2', 'F2 F2 C3 F2', 'E2 E2 B2 E2'] },
      // Pola kendang koplo: dut di ketukan, tak di sela-selanya.
      { voice: 'kick', gain: 0.8, length: 0.2, bars: ['x . . x . . x .'] },
      { voice: 'tak', gain: 0.4, length: 0.1, bars: ['. x x . x x . x', '. x x . x x x x'] },
      { voice: 'snare', gain: 0.25, length: 0.12, bars: ['. x . x'] },
    ],
  },
  jazz: {
    bpm: 112, swing: 0.16,
    layers: [
      { voice: 'piano', gain: 0.24, length: 0.8, bars: ['. F3+C4+E4 . . . F3+C4+E4 . .', '. F3+B3+E4 . . . . F3+B3+E4 .', '. E3+B3+D4 . . . E3+B3+D4 . .', '. G3+C#4+E4 . . . . G3+C#4+E4 .'] },
      { voice: 'piano', gain: 0.28, length: 0.7, bars: ['. . A4 . C5 . E5 D5', '. B4 . . G4 . . .', '. . G4 . B4 . D5 C5', '. A4 . G4 E4 . . .'] },
      { voice: 'bass', gain: 0.65, length: 0.85, bars: ['D2 F2 A2 C3', 'G2 B2 D3 F2', 'C2 E2 G2 B2', 'A2 G2 E2 C#2'] },
      { voice: 'hat', gain: 0.16, length: 0.12, bars: ['x . x x x . x x'] },
      { voice: 'snare', gain: 0.1, length: 0.15, bars: ['. x . x'] },
    ],
  },
  setoran: {
    bpm: 152,
    layers: [
      {
        voice: 'kotak', gain: 0.14, length: 0.16,
        bars: ['D4 D4 F4 D4 A4 D4 F4 D4 D4 D4 F4 D4 G4 D4 F4 D4', 'C4 C4 E4 C4 G4 C4 E4 C4 C4 C4 E4 C4 F4 C4 E4 C4', 'A#3 A#3 D4 A#3 F4 A#3 D4 A#3 A#3 A#3 D4 A#3 G4 A#3 D4 A#3', 'A3 A3 C#4 A3 E4 A3 C#4 A3 A3 C#4 E4 G4 A4 G4 E4 C#4'],
      },
      { voice: 'piano', gain: 0.3, length: 0.3, bars: ['D5 . . A4 . . D5 E5', 'E5 . . C5 . . G4 .', 'F5 . . D5 . . A#4 D5', 'E5 . C#5 . A4 . . .'] },
      { voice: 'bass', gain: 0.6, length: 0.35, bars: ['D2 D2 D2 D2 D2 D2 F2 D2', 'C2 C2 C2 C2 C2 C2 E2 C2', 'A#1 A#1 A#1 A#1 A#1 A#1 D2 A#1', 'A1 A1 A1 A1 A1 A1 C#2 E2'] },
      { voice: 'kick', gain: 0.75, length: 0.2, bars: ['x x x x'] },
      { voice: 'hat', gain: 0.18, length: 0.05, bars: ['. x . x . x . x'] },
      { voice: 'snare', gain: 0.25, length: 0.12, bars: ['. x . x', '. x . x', '. x . x', '. x x x'] },
    ],
  },
}

const SEMITONES: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }

/** Frekuensi nada seperti `C#4`, dengan A4 = 440 Hz. */
export function pitch(note: string): number {
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(note) ?? []
  if (!letter) throw new Error(`Nada tidak dikenal: ${note}`)
  return 440 * 2 ** ((SEMITONES[letter] + (sharp ? 1 : 0)) / 12 + Number(octave) - 4)
}

function noise(ctx: BaseAudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buffer
}

/** Satu nada: gelombang dengan volume yang meluruh. Node-nya lepas sendiri setelah `stop`. */
function tone(ctx: AudioContext, out: AudioNode, type: OscillatorType, freq: number, at: number, length: number, level: number, slideTo?: number) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, at)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + length)
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(level, at + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(out)
  osc.start(at)
  osc.stop(at + length)
}

function hit(ctx: AudioContext, out: AudioNode, buffer: AudioBuffer, type: BiquadFilterType, freq: number, at: number, length: number, level: number) {
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = buffer
  filter.type = type
  filter.frequency.value = freq
  gain.gain.setValueAtTime(level, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  source.connect(filter).connect(gain).connect(out)
  source.start(at)
  source.stop(at + length)
}

const AHEAD_S = 0.6
const TICK_MS = 150
/** Menyamakan kerasnya dengan berkas .mp3. */
const LEVEL = 0.62

/** Mainkan lagu berulang-ulang ke `out`. Panggil hasilnya untuk berhenti. */
export function playTune(ctx: AudioContext, out: AudioNode, id: TrackId): () => void {
  const { bpm, swing = 0, layers } = TUNES[id]
  const beat = 60 / bpm
  const hiss = noise(ctx)

  const strike = (voice: Voice, token: string, at: number, length: number, level: number) => {
    if (voice === 'kick') return tone(ctx, out, 'sine', 130, at, length, level, 45)
    if (voice === 'snare') return hit(ctx, out, hiss, 'bandpass', 1900, at, length, level)
    if (voice === 'hat') return hit(ctx, out, hiss, 'highpass', 7000, at, length, level)
    if (voice === 'tak') return tone(ctx, out, 'triangle', 420, at, length, level, 260)
    const notes = token.split('+')
    for (const note of notes) {
      const freq = pitch(note)
      const each = level / Math.sqrt(notes.length)
      if (voice === 'gamelan' || voice === 'gong') {
        tone(ctx, out, 'sine', freq, at, length, each)
        // Nada atas yang tidak bulat memberi warna logam.
        tone(ctx, out, 'sine', freq * 2.76, at, length * 0.4, each * 0.3)
      } else if (voice === 'piano') {
        tone(ctx, out, 'sine', freq, at, length, each)
        tone(ctx, out, 'triangle', freq * 2, at, length * 0.5, each * 0.2)
      } else tone(ctx, out, voice === 'bass' ? 'triangle' : 'square', freq, at, length, each)
    }
  }

  let bar = 0
  let barAt = ctx.currentTime + 0.05
  /** Jadwalkan birama yang mulai sebentar lagi. Jamnya mengikuti AudioContext, jadi ikut berhenti saat ditangguhkan. */
  const fill = () => {
    while (barAt < ctx.currentTime + AHEAD_S) {
      for (const { voice, gain, length, bars } of layers) {
        const steps = bars[bar % bars.length].split(' ')
        steps.forEach((token, i) => {
          if (token === '.') return
          const position = (i * 4) / steps.length
          const late = position % 1 === 0.5 ? swing : 0
          strike(voice, token, barAt + (position + late) * beat, length * beat, gain * LEVEL)
        })
      }
      bar += 1
      barAt += 4 * beat
    }
  }
  fill()
  const timer = setInterval(fill, TICK_MS)
  return () => clearInterval(timer)
}
