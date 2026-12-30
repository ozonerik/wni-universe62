import { useSyncExternalStore } from 'react'
import { playTune } from './bgmSynth'
import { trackOf, type Track, type TrackId } from './bgmTracks'
import { loadBgm, saveBgm } from './storage'

/**
 * Pemutar musik latar. Jalurnya: lagu (pudar masuk dan keluar) → volume pemain → peredam saat ada suara lain.
 * Semua volume diatur lewat GainNode, karena iPhone mengabaikan `volume` milik elemen audio.
 */

const CROSSFADE_S = 1.2
/** Volume musik selama dialog kartu atau efek penting berbunyi. */
const DUCK_LEVEL = 0.25
const DUCK_DOWN_S = 0.25
const DUCK_UP_S = 0.9

export interface BgmState {
  track: TrackId
  muted: boolean
  /** 0 sampai 1. */
  volume: number
}

let state: BgmState = loadBgm()
const listeners = new Set<() => void>()

/** Satu lagu yang sedang berbunyi atau sedang memudar. */
interface Deck {
  track: Track
  fade: GainNode
  audio: HTMLAudioElement | null
  source: MediaElementAudioSourceNode | null
  stopTune: (() => void) | null
}

let ctx: AudioContext | null = null
let volume: GainNode
let duck: GainNode
let deck: Deck | null = null
/** Browser menolak suara sebelum pemain menyentuh layar. */
let touched = false
let voiceOn = false
let effectUntil = 0
let effectTimer = 0

/** Telinga mendengar volume secara logaritmis, jadi geserannya dikuadratkan. */
const loudness = (value: number) => value * value

function glide(param: AudioParam, to: number, seconds: number) {
  if (!ctx) return
  const now = ctx.currentTime
  const from = param.value
  param.cancelScheduledValues(now)
  param.setValueAtTime(from, now)
  param.linearRampToValueAtTime(to, now + seconds)
}

function build(): AudioContext | null {
  if (ctx || typeof AudioContext === 'undefined') return ctx
  ctx = new AudioContext()
  volume = ctx.createGain()
  duck = ctx.createGain()
  volume.gain.value = loudness(state.volume)
  duck.gain.value = ducked() ? DUCK_LEVEL : 1
  volume.connect(duck).connect(ctx.destination)
  return ctx
}

/** Lepas semua yang dipakai sebuah lagu, supaya tidak menumpuk di memori. */
function dispose(old: Deck) {
  old.stopTune?.()
  old.stopTune = null
  if (old.audio) {
    old.audio.onerror = null
    old.audio.pause()
    old.audio.removeAttribute('src')
    old.audio.load()
    old.audio = null
  }
  old.source?.disconnect()
  old.fade.disconnect()
}

function fadeOut(old: Deck) {
  glide(old.fade.gain, 0, CROSSFADE_S)
  setTimeout(() => dispose(old), CROSSFADE_S * 1000 + 50)
}

/** Berkasnya tidak ada atau rusak: lanjut dengan lagu dari kode. */
function playBackup(target: Deck, why: string) {
  if (!ctx || target !== deck || target.stopTune) return
  console.warn(`Musik ${target.track.file} tidak bisa diputar (${why}). Memakai musik cadangan.`)
  if (target.audio) {
    target.audio.onerror = null
    target.audio.pause()
    target.audio = null
  }
  target.stopTune = playTune(ctx, target.fade, target.track.id)
}

function startAudio(target: Deck) {
  target.audio?.play().catch((error: DOMException) => {
    // Ditolak karena belum ada sentuhan, atau dijeda saat masih memuat: dicoba lagi di sentuhan berikutnya.
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') playBackup(target, error.name)
  })
}

function open(track: Track): Deck {
  const context = ctx!
  const fade = context.createGain()
  fade.gain.value = 0
  fade.connect(volume)
  const audio = new Audio()
  const next: Deck = { track, fade, audio, source: context.createMediaElementSource(audio), stopTune: null }
  next.source!.connect(fade)
  audio.loop = true
  audio.preload = 'auto'
  audio.onerror = () => playBackup(next, 'berkas gagal dimuat')
  audio.src = `${import.meta.env.BASE_URL}assets/audio/bgm/${track.file}`
  return next
}

/** Samakan yang berbunyi dengan pilihan pemain. Aman dipanggil berkali-kali. */
function sync() {
  if (!touched || document.hidden) return
  const wanted = state.muted ? null : trackOf(state.track)
  if (deck && deck.track !== wanted) {
    fadeOut(deck)
    deck = null
  }
  if (!wanted || !build()) return
  // Selain 'suspended', Safari di iOS memakai 'interrupted' setelah telepon masuk.
  if (ctx!.state !== 'running') ctx!.resume().catch(() => {})
  if (!deck) {
    deck = open(wanted)
    glide(deck.fade.gain, 1, CROSSFADE_S)
  }
  if (deck.audio?.paused) startAudio(deck)
}

function set(change: Partial<BgmState>) {
  state = { ...state, ...change }
  saveBgm(state)
  listeners.forEach((tell) => tell())
}

/** Memilih lagu juga menyalakan musik yang sedang dibisukan. */
export function pickTrack(track: TrackId) {
  set({ track, muted: false })
  sync()
}

export function toggleBgm() {
  set({ muted: !state.muted })
  sync()
}

export function setBgmVolume(value: number) {
  set({ volume: value })
  if (ctx) glide(volume.gain, loudness(value), 0.08)
}

const subscribe = (tell: () => void) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}
export const useBgm = () => useSyncExternalStore(subscribe, () => state)

// ───────────── Mengecil saat ada suara lain ─────────────

const ducked = () => voiceOn || performance.now() < effectUntil

function applyDuck() {
  if (!ctx) return
  const down = ducked()
  glide(duck.gain, down ? DUCK_LEVEL : 1, down ? DUCK_DOWN_S : DUCK_UP_S)
}

/** Dipanggil voice.ts saat dialog kartu mulai dan selesai, apa pun mesin suaranya. */
export function duckForVoice(speaking: boolean) {
  if (voiceOn === speaking) return
  voiceOn = speaking
  applyDuck()
}

/** Dipanggil sound.ts untuk efek suara penting. */
export function duckForEffect(ms: number) {
  effectUntil = Math.max(effectUntil, performance.now() + ms)
  applyDuck()
  clearTimeout(effectTimer)
  effectTimer = window.setTimeout(applyDuck, effectUntil - performance.now() + 20)
}

// ───────────── Sentuhan pertama dan pindah aplikasi ─────────────

if (typeof document !== 'undefined') {
  const wake = () => {
    touched = true
    sync()
  }
  // Tetap dipasang setelah sentuhan pertama, supaya musik yang dijeda sistem menyala lagi.
  document.addEventListener('click', wake, true)
  document.addEventListener('keydown', wake, true)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return sync()
    deck?.audio?.pause()
    ctx?.suspend().catch(() => {})
  })
}
