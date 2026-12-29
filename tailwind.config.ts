import type { Config } from 'tailwindcss'

// Tailwind v4 memuat file ini lewat `@config` di src/index.css.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tinta: '#0c2f3a',
        laut: '#0d5566',
        palung: '#083a47',
        buih: '#e8f6f4',
        langit: '#c4e8ec',
        koral: '#ff8a75',
        pucuk: '#6fd8ab',
        senja: '#5a3d8c',
        pasir: '#f3e6cd',
      },
      fontFamily: {
        judul: ['"Fredoka Variable"', 'system-ui', 'sans-serif'],
        isi: ['"Figtree Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        kartu: '0 10px 30px -10px rgb(4 30 38 / 0.45)',
      },
    },
  },
} satisfies Config
