const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 })

/** Dua desimal supaya pecahan Rp50 rb tidak terbulatkan. */
const precise = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

/** Rupiah ringkas: 1500000 menjadi "Rp1,5 jt". */
export function rupiah(value: number): string {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 999_950_000) return `${sign}Rp${number.format(abs / 1e9)} M`
  if (abs >= 999_950) return `${sign}Rp${precise.format(abs / 1e6)} jt`
  if (abs >= 1000) return `${sign}Rp${number.format(Math.round(abs / 1000))} rb`
  return `${sign}Rp${number.format(Math.round(abs))}`
}

export const signed = (value: number, text: string) => (value > 0 ? `+${text}` : text)
