import type { Config } from 'tailwindcss'

// Tailwind v4 memuat file ini lewat `@config` di src/index.css.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tinta: '#17130f',
        kunyit: '#ffd02e',
        ktp: '#a8dcf5',
        terpal: '#1f5eff',
        jeruk: '#ff7a1a',
        cabai: '#ff4b4b',
        pandan: '#4fd17a',
        permen: '#ff8fcb',
      },
      fontFamily: {
        judul: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'],
        isi: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        brutal: '5px 5px 0 0 #17130f',
        'brutal-sm': '3px 3px 0 0 #17130f',
      },
    },
  },
} satisfies Config
