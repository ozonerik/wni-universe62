import { TextToSpeech } from '@capacitor-community/text-to-speech'
import type { PawnId } from '../game/types'
import { duckForVoice } from './bgm'
import { naturalVoice } from './elevenlabs'
import { asleep, NATIVE } from './native'

/** Celetukan yang sedang tampil di balon dialog. */
export interface Speech {
  id: number
  player: number
  text: string
}

/** Lama balon dialog tampil kalau kalimatnya tidak dibacakan. */
export const BUBBLE_MS = 2800

/** Watak tiap pion untuk suara browser. Suara ElevenLabs sama untuk semua pion. */
const TONE: Record<PawnId, { pitch: number; rate: number }> = {
  ojol: { pitch: 0.95, rate: 1.15 },
  emak: { pitch: 1.3, rate: 1.15 },
  pakrt: { pitch: 0.8, rate: 0.9 },
  oren: { pitch: 1.5, rate: 1.2 },
  sultan: { pitch: 0.85, rate: 0.95 },
  anakkos: { pitch: 1.15, rate: 0.95 },
}

/** `loading`: suaranya sedang disiapkan. */
export type VoiceState = 'idle' | 'loading' | 'playing'
/** `heard` benar kalau kalimatnya selesai dibacakan sampai habis. */
type Report = (state: VoiceState, heard: boolean) => void

/** ElevenLabs lebih lama dari ini dianggap gagal untuk kartu itu. */
const FETCH_LIMIT_MS = 8000
/** Pengaman untuk audio ElevenLabs yang macet di tengah jalan. */
const AUDIO_LIMIT_MS = 25_000
/** Daftar suara Chrome dan Edge sering muncul terlambat, jadi ditunggu sebentar. */
const LIST_LIMIT_MS = 1200
/** Suara browser yang tidak kunjung mulai dianggap tidak ada. */
const START_LIMIT_MS = 3500
/** Browser HP kadang lupa mengirim `onend`. Setelah selama ini popup tetap boleh menutup. */
const SPEECH_LIMIT_MS = 10_000

const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA=='

const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null)

// Panggilan pertama membuat Chrome dan Edge mulai memuat daftar suaranya, jauh sebelum kartu pertama terbuka.
synth()?.getVoices()

/** Satu elemen untuk semua kalimat: iPhone hanya mengizinkan elemen yang pernah diputar lewat ketukan. */
let player: HTMLAudioElement | null = null
/** Ditahan di sini karena Chrome bisa membuang ucapan yang tidak dipegang, lalu `onend` tidak pernah datang. */
let line: SpeechSynthesisUtterance | null = null
let session = 0
let timers: number[] = []
let report: Report | null = null
/** Mesin suara Android sedang membaca. */
let reading = false

function later(run: () => void, ms: number) {
  const timer = window.setTimeout(run, ms)
  timers.push(timer)
  return timer
}

function finish(heard: boolean) {
  session += 1
  timers.forEach(clearTimeout)
  timers = []
  if (player) {
    player.onended = player.onerror = null
    player.pause()
  }
  if (line) line.onstart = line.onend = line.onerror = null
  line = null
  synth()?.cancel()
  if (reading) TextToSpeech.stop().catch(() => {})
  reading = false
  const tell = report
  report = null
  tell?.('idle', heard)
}

/** Diam, termasuk kalimat yang belum sempat mulai. */
export const hush = () => finish(false)

if (NATIVE) document.addEventListener('visibilitychange', () => asleep() && hush())

/** Panggil dari ketukan pertama: browser HP memblokir suara otomatis sebelum itu. */
export function unlockVoice() {
  if (!player && typeof Audio !== 'undefined') {
    player = new Audio(SILENCE)
    player.play().catch(() => {})
  }
  const engine = synth()
  if (!engine || report) return
  engine.getVoices()
  const silent = new SpeechSynthesisUtterance(' ')
  silent.volume = 0
  engine.speak(silent)
}

type VoiceInfo = Pick<SpeechSynthesisVoice, 'name' | 'lang'>

/** Makin kecil makin natural. Null kalau bukan suara Indonesia. Android lama menulis kodenya `in`. */
function rank({ name, lang }: VoiceInfo): number | null {
  if (!/^(id|in)([-_]|$)/i.test(lang)) return null
  if (/natural/i.test(name)) return 0
  if (/ardi|gadis/i.test(name)) return 1
  if (/google/i.test(name)) return 2
  return /enhanced|premium|online/i.test(name) ? 3 : 4
}

/**
 * Suara Indonesia paling natural di perangkat ini: Microsoft Natural (Edge), Google (Chrome), lalu yang lain.
 * Emak memakai Gadis dan pion lain memakai Ardi kalau dua-duanya tersedia. Null kalau tidak ada suara Indonesia.
 */
export function getBestIndonesianVoice<V extends VoiceInfo>(voices: V[], pawn?: PawnId): V | null {
  const favorite = pawn === 'emak' ? /gadis/i : /ardi/i
  const score = (v: V) => rank(v)! + (favorite.test(v.name) ? 0 : 0.5)
  return voices.filter((v) => rank(v) !== null).sort((a, b) => score(a) - score(b))[0] ?? null
}

/** Mesin suara membaca `...` dan `!` beruntun dengan kaku. Titik dan koma memberi jeda napas yang lebih luwes. */
export const breathe = (text: string) =>
  text
    .replace(/(\.{2,}|…)$/, '.')
    .replace(/\s*(\.{2,}|…)\s*(?=\S)/g, ', ')
    .replace(/!+(?=\s)/g, '.')

function voiceList(engine: SpeechSynthesis): Promise<SpeechSynthesisVoice[]> {
  const ready = engine.getVoices()
  if (ready.length > 0) return Promise.resolve(ready)
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer)
      engine.removeEventListener?.('voiceschanged', done)
      resolve(engine.getVoices())
    }
    const timer = window.setTimeout(done, LIST_LIMIT_MS)
    engine.addEventListener?.('voiceschanged', done)
  })
}

/** WebView Android tidak punya Web Speech API, jadi aplikasinya memakai mesin suara bawaan HP. */
async function androidVoice(text: string, pawn: PawnId) {
  const mine = session
  reading = true
  later(() => finish(false), SPEECH_LIMIT_MS)
  report?.('playing', false)
  // Gagal kalau HP belum punya suara Indonesia. Celetukannya tetap tampil sebagai teks.
  const heard = await TextToSpeech.speak({ text: breathe(text), lang: 'id-ID', ...TONE[pawn] }).then(() => true, () => false)
  if (mine === session) finish(heard)
}

async function browserVoice(text: string, pawn: PawnId) {
  const engine = synth()
  if (!engine) return finish(false)
  const mine = session
  const voice = getBestIndonesianVoice(await voiceList(engine), pawn)
  if (mine !== session) return

  engine.cancel()
  line = new SpeechSynthesisUtterance(breathe(text))
  // Tanpa suara Indonesia, browser memakai suara bawaannya dengan petunjuk bahasa ini.
  line.lang = voice?.lang.replace('_', '-') ?? 'id-ID'
  if (voice) line.voice = voice
  Object.assign(line, TONE[pawn])

  let started = false
  let guard = 0
  const watch = () => {
    clearTimeout(guard)
    guard = later(() => finish(started), SPEECH_LIMIT_MS)
  }
  line.onstart = () => {
    started = true
    watch()
    report?.('playing', false)
  }
  line.onend = () => finish(true)
  line.onerror = () => finish(false)
  engine.speak(line)
  watch()
  // Sebagian HP tidak mengirim `onstart` walaupun suaranya sudah berbunyi.
  later(() => {
    if (started) return
    if (!engine.speaking) return finish(false)
    started = true
    report?.('playing', false)
  }, START_LIMIT_MS)
}

function play(url: string, failed: () => void) {
  const mine = session
  const giveUp = () => {
    if (mine !== session || !player) return
    player.onended = player.onerror = null
    clearTimeout(guard)
    failed()
  }
  const guard = later(() => finish(false), AUDIO_LIMIT_MS)
  player ??= new Audio()
  player.onended = () => finish(true)
  player.onerror = giveUp
  player.src = url
  player.play().then(() => mine === session && report?.('playing', false), giveUp)
}

/**
 * Bacakan satu celetukan setelah bunyi pembukanya lewat: ElevenLabs dulu, lalu suara browser atau HP.
 * `onState` selalu berakhir dengan 'idle', apa pun yang terjadi.
 */
export function speak(text: string, pawn: PawnId, delay: number, onState: Report) {
  finish(false)
  if (asleep()) return onState('idle', false)
  const mine = session
  const freeVoice = NATIVE ? androidVoice : browserVoice
  // Semua jalur suara (ElevenLabs, browser, dan Android) melapor lewat sini.
  report = (state, heard) => {
    duckForVoice(state === 'playing')
    onState(state, heard)
  }
  onState('loading', false)
  const opening = new Promise((done) => later(() => done(null), delay))
  const limit = new Promise<null>((done) => later(() => done(null), FETCH_LIMIT_MS))
  void Promise.all([Promise.race([naturalVoice(text), limit]), opening]).then(([url]) => {
    if (mine !== session) return
    if (url) play(url, () => void freeVoice(text, pawn))
    else void freeVoice(text, pawn)
  })
}
