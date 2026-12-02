import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Card } from '@/components/ui/card/Card'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { CATEGORY_COLORS, CHART_COLORS } from '@/constants/theme'
import { STRINGS } from '@/constants/strings'
import type { CategoryRevenue } from '@/features/dashboard/types'
import { cn } from '@/lib/cn'
import { formatCompactINR } from '@/lib/formatters'
import { formatTooltipCurrency, tooltipContentStyle, tooltipLabelStyle } from '@/features/dashboard/components/chartTheme'
import chartStyles from '@/features/dashboard/components/DashboardCharts.module.scss'

interface SalesByCategoryCardProps {
  data?: CategoryRevenue[]
  isLoading: boolean
  className?: string
}

export function SalesByCategoryCard({ data, isLoading, className }: SalesByCategoryCardProps) {
  // Hovering a slice or a legend row highlights the other one, so both views stay in sync.
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const rows = data ?? []
  const total = rows.reduce((sum, row) => sum + row.current, 0)

  return (
    <Card
      title={STRINGS.dashboard.category.title}
      description={STRINGS.dashboard.category.description}
      className={className}
    >
      {isLoading || !data ? (
        <Skeleton height={300} />
      ) : total === 0 ? (
        <EmptyState className={chartStyles.emptyChart} />
      ) : (
        <>
          <div className={chartStyles.donutWrap}>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart accessibilityLayer>
                <Pie
                  data={rows}
                  dataKey="current"
                  nameKey="category"
                  innerRadius={62}
                  outerRadius={96}
                  paddingAngle={2}
                  stroke="none"
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  {rows.map((row, index) => (
                    <Cell
                      key={row.category}
                      fill={CATEGORY_COLORS[row.category] ?? CHART_COLORS.secondary}
                      fillOpacity={activeIndex === null || activeIndex === index ? 1 : 0.35}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={formatTooltipCurrency} contentStyle={tooltipContentStyle} labelStyle={tooltipLabelStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className={chartStyles.donutCenter}>
              <span className={chartStyles.donutValue}>{formatCompactINR(total)}</span>
              <span className={chartStyles.donutLabel}>{STRINGS.dashboard.category.total}</span>
            </div>
          </div>

          <ul className={chartStyles.categoryList}>
            {rows.map((row, index) => (
              <li
                key={row.category}
                className={cn(chartStyles.categoryRow, activeIndex === index && chartStyles.categoryActive)}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <span
                  className={chartStyles.categorySwatch}
                  style={{ background: CATEGORY_COLORS[row.category] ?? CHART_COLORS.secondary }}
                  aria-hidden="true"
                />
                <span className={chartStyles.categoryName}>{row.category}</span>
                <span className={chartStyles.categoryShare}>{row.share.toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}
