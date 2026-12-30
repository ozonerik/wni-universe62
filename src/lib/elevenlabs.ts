/** Suara natural dari ElevenLabs. Mengembalikan null kalau tidak bisa, supaya pemanggil memakai suara browser. */
const VOICE_ID = '9FTRiYGus1Go14CGxTDt' // Fikry - Soft Indonesian
const MODEL_ID = 'eleven_multilingual_v2'
const VOICE_SETTINGS = { stability: 0.5, similarity_boost: 0.75, style: 0.3, use_speaker_boost: true }

/** Kalimat yang sudah pernah dibuat, sebagai blob URL. Hilang saat halaman dimuat ulang. */
const cache = new Map<string, string>()
/** Permintaan yang masih berjalan, supaya kalimat yang sama tidak diminta dua kali. */
const pending = new Map<string, Promise<string | null>>()
/** Kunci ditolak atau kuota habis: jangan coba lagi sampai halaman dimuat ulang. */
let off = false

async function request(text: string, key: string): Promise<string | null> {
  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: MODEL_ID, voice_settings: VOICE_SETTINGS }),
    })
    if (!response.ok) {
      // 429 dan 5xx biasanya sementara. Sisanya akan gagal lagi untuk kartu berikutnya.
      if (response.status < 500 && response.status !== 429) off = true
      const body = await response.json().catch(() => null)
      const why = body?.detail?.code ?? body?.detail?.status ?? 'tanpa keterangan'
      console.warn(`ElevenLabs gagal (${response.status}, ${why}). Memakai suara browser.`)
      return null
    }
    const url = URL.createObjectURL(await response.blob())
    cache.set(text, url)
    return url
  } catch {
    console.warn('ElevenLabs tidak bisa dihubungi. Memakai suara browser.')
    return null
  }
}

export async function naturalVoice(text: string): Promise<string | null> {
  const ready = cache.get(text)
  if (ready) return ready
  const key = import.meta.env.VITE_ELEVENLABS_API_KEY?.trim()
  if (!key || off || !navigator.onLine) return null
  let job = pending.get(text)
  if (!job) {
    job = request(text, key).finally(() => pending.delete(text))
    pending.set(text, job)
  }
  return job
}
