const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat('en-IN')
const relativeTimeFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

// Indian lakh grouping, e.g. ₹24,80,000
export const formatCurrencyINR = (amount: number): string => currencyFormatter.format(amount)

export const formatNumber = (value: number): string => numberFormatter.format(value)

const trimDecimal = (value: number): string => Number(value.toFixed(2)).toString()

// Axis and KPI-friendly units: ₹2.49 Cr, ₹4.5 L
export function formatCompactINR(amount: number): string {
  const absolute = Math.abs(amount)
  if (absolute >= 10_000_000) return `₹${trimDecimal(amount / 10_000_000)} Cr`
  if (absolute >= 100_000) return `₹${trimDecimal(amount / 100_000)} L`
  return currencyFormatter.format(amount)
}

export function formatSignedPercent(value: number): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

export function formatDateShort(value: number | string | Date): string {
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function formatDateLong(value: number | string | Date): string {
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatRelativeTime(isoDate: string, now: Date = new Date()): string {
  const diffSeconds = Math.round((new Date(isoDate).getTime() - now.getTime()) / 1000)
  const absolute = Math.abs(diffSeconds)
  if (absolute < 60) return relativeTimeFormatter.format(diffSeconds, 'second')
  if (absolute < 3600) return relativeTimeFormatter.format(Math.round(diffSeconds / 60), 'minute')
  if (absolute < 86400) return relativeTimeFormatter.format(Math.round(diffSeconds / 3600), 'hour')
  return relativeTimeFormatter.format(Math.round(diffSeconds / 86400), 'day')
}
