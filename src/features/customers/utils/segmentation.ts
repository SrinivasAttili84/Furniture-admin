import type { Segment } from '@/features/customers/types'

export const VIP_LIFETIME_VALUE = 100000

const DAY_MS = 24 * 60 * 60 * 1000

const daysBetween = (from: string, now: Date): number => Math.floor((now.getTime() - new Date(from).getTime()) / DAY_MS)

// Rules are checked in order: the first match wins.
export function segmentFor(
  stats: { orders: number; lifetimeValue: number; lastOrderAt: string | null; createdAt: string },
  now: Date = new Date(),
): Segment {
  if (stats.lifetimeValue >= VIP_LIFETIME_VALUE) return 'vip'
  if (!stats.lastOrderAt) return daysBetween(stats.createdAt, now) <= 30 ? 'new' : 'dormant'
  const sinceOrder = daysBetween(stats.lastOrderAt, now)
  if (sinceOrder > 180) return 'dormant'
  if (sinceOrder > 90) return 'at_risk'
  if (stats.orders >= 3) return 'loyal'
  return 'new'
}
