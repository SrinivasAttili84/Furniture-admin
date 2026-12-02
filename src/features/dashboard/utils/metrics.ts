export type Trend = 'up' | 'down' | 'flat'

export function percentChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100
  return ((current - previous) / previous) * 100
}

export function trendOf(change: number): Trend {
  if (Math.abs(change) < 0.05) return 'flat'
  return change > 0 ? 'up' : 'down'
}
