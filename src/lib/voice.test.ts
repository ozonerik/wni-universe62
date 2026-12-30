import { describe, expect, it } from 'vitest'
import { breathe, getBestIndonesianVoice } from './voice'

const ARDI = { name: 'Microsoft Ardi Online (Natural) - Indonesian (Indonesia)', lang: 'id-ID' }
const GADIS = { name: 'Microsoft Gadis Online (Natural) - Indonesian (Indonesia)', lang: 'id-ID' }
const ANDIKA = { name: 'Microsoft Andika - Indonesian (Indonesia)', lang: 'id-ID' }
const GOOGLE = { name: 'Google Bahasa Indonesia', lang: 'id-ID' }
const ANDROID = { name: 'Indonesian Indonesia', lang: 'id_ID' }
const ENGLISH = { name: 'Microsoft Aria Online (Natural) - English', lang: 'en-US' }

describe('getBestIndonesianVoice', () => {
  it('mendahulukan Microsoft Natural, lalu Google, lalu suara Indonesia lain', () => {
    expect(getBestIndonesianVoice([ENGLISH, ANDIKA, GOOGLE, GADIS])).toBe(GADIS)
    expect(getBestIndonesianVoice([ENGLISH, ANDIKA, GOOGLE])).toBe(GOOGLE)
    expect(getBestIndonesianVoice([ENGLISH, ANDROID])).toBe(ANDROID)
    expect(getBestIndonesianVoice([ENGLISH])).toBeNull()
  })

  it('memberi Emak suara Gadis dan pion lain suara Ardi', () => {
    expect(getBestIndonesianVoice([ARDI, GADIS], 'emak')).toBe(GADIS)
    expect(getBestIndonesianVoice([GADIS, ARDI], 'pakrt')).toBe(ARDI)
  })
})

it('breathe mengganti tanda baca yang dibaca kaku dengan jeda', () => {
  expect(breathe('Gentengnya joget! Aduh... tolong!')).toBe('Gentengnya joget. Aduh, tolong!')
  expect(breathe('Ya sudah...')).toBe('Ya sudah.')
})
