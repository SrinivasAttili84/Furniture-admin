import type { LucideIcon } from 'lucide-react'
import { IndianRupee, RotateCcw, ShoppingBag, Users } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import type { DashboardSummary, KpiCardModel, KpiMetric, ResolvedDateRange } from '@/features/dashboard/types'
import { percentChange, trendOf } from '@/features/dashboard/utils/metrics'
import { formatCurrencyINR, formatNumber, formatSignedPercent } from '@/lib/formatters'

interface KpiDefinition {
  id: KpiCardModel['id']
  label: string
  metric: KpiMetric
  format: (value: number) => string
  icon: LucideIcon
  to: string
  // Returns are a negative signal: an increase should read as a problem.
  invertTone: boolean
}

export function buildKpiCards(kpis: DashboardSummary['kpis'], range: ResolvedDateRange): KpiCardModel[] {
  const comparisonLabel = STRINGS.dashboard.kpi.comparison(range.days)

  const definitions: KpiDefinition[] = [
    { id: 'orders', label: STRINGS.dashboard.kpi.orders, metric: kpis.orders, format: formatNumber, icon: ShoppingBag, to: ROUTES.orders, invertTone: false },
    { id: 'revenue', label: STRINGS.dashboard.kpi.revenue, metric: kpis.revenue, format: formatCurrencyINR, icon: IndianRupee, to: ROUTES.reports, invertTone: false },
    { id: 'customers', label: STRINGS.dashboard.kpi.customers, metric: kpis.customers, format: formatNumber, icon: Users, to: ROUTES.customers, invertTone: false },
    { id: 'returns', label: STRINGS.dashboard.kpi.returns, metric: kpis.returns, format: formatNumber, icon: RotateCcw, to: ROUTES.returns, invertTone: true },
  ]

  return definitions.map((definition) => {
    const change = percentChange(definition.metric.value, definition.metric.previous)
    const trend = trendOf(change)
    const isPositiveDirection = trend === 'up' !== definition.invertTone
    const tone = trend === 'flat' ? 'neutral' : isPositiveDirection ? 'positive' : 'negative'

    return {
      id: definition.id,
      label: definition.label,
      valueText: definition.format(definition.metric.value),
      changeText: formatSignedPercent(change),
      trend,
      tone,
      comparisonLabel,
      icon: definition.icon,
      to: definition.to,
    }
  })
}
