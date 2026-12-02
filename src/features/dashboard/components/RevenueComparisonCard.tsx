import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '@/components/ui/card/Card'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { CHART_COLORS } from '@/constants/theme'
import { STRINGS } from '@/constants/strings'
import type { CategoryRevenue } from '@/features/dashboard/types'
import { formatCompactINR } from '@/lib/formatters'
import { SeriesToggle } from '@/features/dashboard/components/SeriesToggle'
import { axisTick, formatTooltipCurrency, tooltipContentStyle, tooltipLabelStyle } from '@/features/dashboard/components/chartTheme'
import chartStyles from '@/features/dashboard/components/DashboardCharts.module.scss'

interface RevenueComparisonCardProps {
  data?: CategoryRevenue[]
  isLoading: boolean
  className?: string
}

export function RevenueComparisonCard({ data, isLoading, className }: RevenueComparisonCardProps) {
  const [visible, setVisible] = useState({ current: true, previous: true })
  const rows = data ?? []
  const hasData = rows.some((row) => row.current > 0 || row.previous > 0)

  return (
    <Card title={STRINGS.dashboard.comparison.title} description={STRINGS.dashboard.comparison.description} className={className}>
      {isLoading || !data ? (
        <Skeleton height={300} />
      ) : !hasData ? (
        <EmptyState className={chartStyles.emptyChart} />
      ) : (
        <div className={chartStyles.chartWrap}>
          <div className={chartStyles.legend} role="group" aria-label={STRINGS.dashboard.comparison.title}>
            <SeriesToggle
              label={STRINGS.dashboard.sales.current}
              color={CHART_COLORS.primary}
              active={visible.current}
              onToggle={() => setVisible((value) => ({ ...value, current: !value.current }))}
            />
            <SeriesToggle
              label={STRINGS.dashboard.sales.previous}
              color={CHART_COLORS.secondary}
              active={visible.previous}
              onToggle={() => setVisible((value) => ({ ...value, previous: !value.previous }))}
            />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={rows} margin={{ top: 12, right: 12, bottom: 0, left: 0 }} barGap={6} accessibilityLayer>
              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="category" tickLine={false} axisLine={false} tick={axisTick} />
              <YAxis tickFormatter={formatCompactINR} tickLine={false} axisLine={false} tick={axisTick} width={76} />
              <Tooltip
                formatter={formatTooltipCurrency}
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                cursor={{ fill: CHART_COLORS.surface }}
              />
              <Bar
                dataKey="current"
                name={STRINGS.dashboard.sales.current}
                fill={CHART_COLORS.primary}
                radius={[6, 6, 0, 0]}
                hide={!visible.current}
              />
              <Bar
                dataKey="previous"
                name={STRINGS.dashboard.sales.previous}
                fill={CHART_COLORS.secondary}
                radius={[6, 6, 0, 0]}
                hide={!visible.previous}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
