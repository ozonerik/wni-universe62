import { Capacitor } from '@capacitor/core'

/** Benar di aplikasi Android, salah di situs. */
export const NATIVE = Capacitor.isNativePlatform()

/** Aplikasi Android sedang tidak di layar. Komputer bisa tetap jalan, tetapi tidak boleh bersuara. */
export const asleep = () => NATIVE && document.hidden
