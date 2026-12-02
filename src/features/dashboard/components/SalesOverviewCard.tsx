import { useId, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '@/components/ui/card/Card'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { CHART_COLORS } from '@/constants/theme'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import type { SalesOverview } from '@/features/dashboard/types'
import { formatCompactINR } from '@/lib/formatters'
import { SeriesToggle } from '@/features/dashboard/components/SeriesToggle'
import { axisTick, formatTooltipCurrency, tooltipContentStyle, tooltipLabelStyle } from '@/features/dashboard/components/chartTheme'
import listStyles from '@/features/dashboard/components/DashboardLists.module.scss'
import chartStyles from '@/features/dashboard/components/DashboardCharts.module.scss'

interface SalesOverviewCardProps {
  overview?: SalesOverview
  isLoading: boolean
  className?: string
}

export function SalesOverviewCard({ overview, isLoading, className }: SalesOverviewCardProps) {
  const [visible, setVisible] = useState({ current: true, previous: true })
  const gradientId = `sales-gradient-${useId().replace(/:/g, '')}`

  const points = overview?.points ?? []
  const hasData = points.some((point) => point.current > 0 || point.previous > 0)

  return (
    <Card
      title={STRINGS.dashboard.sales.title}
      description={STRINGS.dashboard.sales.description}
      actions={
        <Link to={ROUTES.reports} className={listStyles.action}>
          {STRINGS.dashboard.sales.action}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      }
      className={className}
    >
      {isLoading || !overview ? (
        <Skeleton height={300} />
      ) : !hasData ? (
        <EmptyState className={chartStyles.emptyChart} />
      ) : (
        <div className={chartStyles.chartWrap}>
          <div className={chartStyles.legend} role="group" aria-label={STRINGS.dashboard.sales.title}>
            <SeriesToggle
              label={STRINGS.dashboard.sales.current}
              color={CHART_COLORS.primary}
              active={visible.current}
              onToggle={() => setVisible((value) => ({ ...value, current: !value.current }))}
            />
            <SeriesToggle
              label={STRINGS.dashboard.sales.previous}
              color={CHART_COLORS.accent}
              active={visible.previous}
              onToggle={() => setVisible((value) => ({ ...value, previous: !value.previous }))}
            />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={points} margin={{ top: 12, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} minTickGap={24} />
              <YAxis tickFormatter={formatCompactINR} tickLine={false} axisLine={false} tick={axisTick} width={76} />
              <Tooltip
                formatter={formatTooltipCurrency}
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                cursor={{ stroke: CHART_COLORS.secondary }}
              />
              <Area
                type="monotone"
                dataKey="current"
                name={STRINGS.dashboard.sales.current}
                stroke={CHART_COLORS.primary}
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                hide={!visible.current}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="previous"
                name={STRINGS.dashboard.sales.previous}
                stroke={CHART_COLORS.accent}
                strokeWidth={2}
                strokeDasharray="6 4"
                fill="none"
                hide={!visible.previous}
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
