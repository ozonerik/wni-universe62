import { Brain, Handshake, HeartPulse, Megaphone, Wallet, type LucideIcon } from 'lucide-react'
import type { StatKey } from '../game/types'

export const STATS: Record<StatKey, { label: string; icon: LucideIcon; bar: string }> = {
  uang: { label: 'Keuangan', icon: Wallet, bar: '' },
  kesehatan: { label: 'Kesehatan', icon: HeartPulse, bar: 'bg-cabai' },
  kewarasan: { label: 'Kewarasan', icon: Brain, bar: 'bg-permen' },
  reputasi: { label: 'Reputasi', icon: Megaphone, bar: 'bg-jeruk' },
  koneksi: { label: 'Orang Dalam', icon: Handshake, bar: 'bg-pandan' },
}

export const BAR_STATS = ['kesehatan', 'kewarasan', 'reputasi', 'koneksi'] as const
