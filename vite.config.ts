import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Alamat relatif, supaya hasil build yang sama jalan di Netlify dan di dalam WebView Android.
  base: './',
  plugins: [react(), tailwindcss()],
})
