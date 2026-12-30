/**
 * Pilihan musik latar. Berkasnya ada di public/assets/audio/bgm, dan lisensinya di CREDITS.md di folder yang sama.
 * Untuk mengganti lagu, timpa berkas .mp3-nya. Kalau berkasnya tidak ada atau gagal dimuat, dipakai lagu
 * dengan id yang sama dari bgmSynth.ts.
 */
export type TrackId = 'santai' | 'warkop' | 'arcade' | 'jazz' | 'setoran'

export interface Track {
  id: TrackId
  name: string
  note: string
  file: string
}

export const TRACKS: Track[] = [
  { id: 'santai', name: 'Santai Nusantara', note: 'Tropis dan rileks', file: 'santai-nusantara.mp3' },
  { id: 'warkop', name: 'Warkop Lo-Fi', note: 'Pelan dan hangat', file: 'warkop-lofi.mp3' },
  { id: 'arcade', name: 'Heboh Arcade 8-Bit', note: 'Ceria ala game retro', file: 'retro-arcade.mp3' },
  { id: 'jazz', name: 'Jazz Kafe Kota', note: 'Jazz santai', file: 'jazz-kafe.mp3' },
  { id: 'setoran', name: 'Kejar Setoran', note: 'Kencang dan tegang', file: 'kejar-setoran.mp3' },
]

export const trackOf = (id: string | null) => TRACKS.find((track) => track.id === id) ?? TRACKS[0]
