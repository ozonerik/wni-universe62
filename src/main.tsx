import '@fontsource-variable/fredoka'
import '@fontsource-variable/figtree'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { loadTheme } from './lib/storage'
import { paintTheme, themeOf } from './lib/themes'

paintTheme(themeOf(loadTheme()))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
