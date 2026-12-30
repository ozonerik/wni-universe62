import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { pitch, TUNES } from './bgmSynth'
import { TRACKS, trackOf } from './bgmTracks'

it.each(TRACKS)('$name punya berkas, catatan lisensi, dan lagu cadangan', ({ id, file }) => {
  expect(existsSync(`public/assets/audio/bgm/${file}`)).toBe(true)
  expect(readFileSync('public/assets/audio/bgm/CREDITS.md', 'utf8')).toContain(file)
  for (const { bars } of TUNES[id].layers) {
    for (const token of bars.flatMap((bar) => bar.split(' '))) {
      if (token === '.' || token === 'x') continue
      for (const note of token.split('+')) expect(pitch(note)).toBeGreaterThan(40)
    }
  }
})

it('nada dasar dan pilihan bawaan benar', () => {
  expect(pitch('A4')).toBe(440)
  expect(pitch('C4')).toBeCloseTo(261.63, 1)
  expect(trackOf('tidak-ada').id).toBe('santai')
})
