import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { THEMES } from './themes'

it.each(THEMES)('gambar latar $name tersedia', ({ file }) => {
  expect(existsSync(`public/assets/backgrounds/${file}`)).toBe(true)
})
