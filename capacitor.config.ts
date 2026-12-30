import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.ozonerik.wniuniverse62',
  appName: 'WNI Universe +62',
  webDir: 'dist',
  android: { allowMixedContent: false },
  // Layar penuh sampai ke area kamera. Bilah status dan navigasi diatur lagi di MainActivity.java.
  plugins: { SystemBars: { hidden: true, initialViewportFitValueHint: 'cover' } },
}

export default config
