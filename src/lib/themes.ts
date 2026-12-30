/**
 * Latar permainan. Tiap motif adalah satu ubin gambar yang tepinya sudah menyambung,
 * dipakai sebagai background CSS, contoh di pemilih tema, dan alas di bawah papan 3D.
 */
export type ThemeId = 'laut' | 'megamendung' | 'parang' | 'kawung' | 'ulos' | 'bambu'

export interface Theme {
  id: ThemeId
  name: string
  note: string
  /** Warna rata-rata motif, dipakai untuk kabut, bilah browser, dan selama gambarnya dimuat. */
  base: string
  /** Nama berkas di public/assets/backgrounds. */
  file: string
  /** Ukuran satu ubin dalam piksel CSS, sekitar separuh ukuran gambarnya supaya tajam di layar HP. */
  size: [number, number]
  /** Lebar satu ubin di dunia 3D. */
  span: number
  /** Gradasi dari atas ke bawah layar. Tidak ikut diulang, jadi dipisah dari ubinnya. */
  shade?: { css: string; top: [number, number, number]; bottom: [number, number, number] }
}

export const THEMES: Theme[] = [
  {
    id: 'laut', name: 'Lautan Nusantara', note: 'Ombak biru laut', base: '#2a6d7e', file: 'lautan-nusantara.webp', size: [388, 311], span: 11,
    shade: {
      css: 'linear-gradient(rgb(58 168 178 / 0.3), rgb(40 110 128 / 0) 45%, rgb(18 42 84 / 0.5))',
      top: [1.12, 1.2, 1.18],
      bottom: [0.72, 0.72, 0.86],
    },
  },
  { id: 'megamendung', name: 'Batik Megamendung', note: 'Awan khas Cirebon', base: '#204a80', file: 'batik-megamendung.webp', size: [450, 312], span: 11 },
  { id: 'parang', name: 'Batik Parang', note: 'Diagonal cokelat sogan', base: '#5a3219', file: 'batik-parang.webp', size: [150, 150], span: 3.8 },
  { id: 'kawung', name: 'Batik Kawung', note: 'Hitam dan emas', base: '#2a1c10', file: 'batik-kawung.webp', size: [180, 180], span: 4.6 },
  { id: 'ulos', name: 'Tenun Ulos', note: 'Merah marun dan emas', base: '#6e1a22', file: 'tenun-ulos.webp', size: [300, 314], span: 8 },
  { id: 'bambu', name: 'Anyaman Bambu', note: 'Main di atas tikar', base: '#cfae6e', file: 'anyaman-bambu.webp', size: [190, 197], span: 5.6 },
]

export const themeOf = (id: string | null) => THEMES.find((theme) => theme.id === id) ?? THEMES[0]

/** Alamat lengkap: alamat relatif di dalam variabel CSS dihitung dari letak berkas CSS, bukan halaman. */
export const themeUrl = (theme: Theme) => new URL(`${import.meta.env.BASE_URL}assets/backgrounds/${theme.file}`, document.baseURI).href

/** Pasang motif ke halaman. Papan 3D menggambar alasnya sendiri dari gambar yang sama. */
export function paintTheme(theme: Theme) {
  const { style } = document.documentElement
  style.setProperty('--latar', `url("${themeUrl(theme)}")`)
  style.setProperty('--latar-ukuran', `${theme.size[0]}px ${theme.size[1]}px`)
  style.setProperty('--latar-gradasi', theme.shade?.css ?? 'none')
  style.setProperty('--latar-warna', theme.base)
  // Di atas motif yang ramai, tulisan diberi alas gelap supaya tetap terbaca.
  style.setProperty('--tabir', theme.id === 'laut' ? 'rgb(10 58 74 / 0.62)' : 'rgb(8 38 48 / 0.86)')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.base)
}
