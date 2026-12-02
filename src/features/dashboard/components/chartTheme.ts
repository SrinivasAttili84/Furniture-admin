import type { CSSProperties } from 'react'
import { CHART_COLORS } from '@/constants/theme'
import { formatCurrencyINR } from '@/lib/formatters'

export const axisTick = { fill: CHART_COLORS.axis, fontSize: 12 }

export const tooltipContentStyle: CSSProperties = {
  background: CHART_COLORS.surface,
  border: `1px solid ${CHART_COLORS.grid}`,
  borderRadius: 12,
  boxShadow: '0 12px 32px rgba(18, 61, 48, 0.14)',
  padding: '10px 12px',
  fontSize: 13,
}

export const tooltipLabelStyle: CSSProperties = {
  color: CHART_COLORS.text,
  fontWeight: 600,
  marginBottom: 4,
}

export const formatTooltipCurrency = (value: unknown): string => formatCurrencyINR(Number(value))
