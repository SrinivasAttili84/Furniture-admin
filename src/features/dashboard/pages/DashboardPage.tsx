import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { ErrorState } from '@/components/ui/feedback/ErrorState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { STRINGS } from '@/constants/strings'
import { useDashboardViewModel } from '@/features/dashboard/hooks/useDashboardViewModel'
import { CustomerActivityCard } from '@/features/dashboard/components/CustomerActivityCard'
import { DateRangeFilter } from '@/features/dashboard/components/DateRangeFilter'
import { InventoryAlertsCard } from '@/features/dashboard/components/InventoryAlertsCard'
import { KpiCard } from '@/features/dashboard/components/KpiCard'
import { RecentOrdersCard } from '@/features/dashboard/components/RecentOrdersCard'
import { RevenueComparisonCard } from '@/features/dashboard/components/RevenueComparisonCard'
import { SalesByCategoryCard } from '@/features/dashboard/components/SalesByCategoryCard'
import { SalesOverviewCard } from '@/features/dashboard/components/SalesOverviewCard'
import { TopProductsCard } from '@/features/dashboard/components/TopProductsCard'
import styles from './DashboardPage.module.scss'

export function DashboardPage() {
  const vm = useDashboardViewModel()
  const { data, isLoading } = vm

  return (
    <>
      <PageHeader
        title={STRINGS.nav.dashboard}
        description={STRINGS.dashboard.welcome}
        actions={
          <DateRangeFilter
            key={`${vm.range.key}-${vm.range.start}-${vm.range.end}`}
            range={vm.range}
            onPresetChange={vm.setPreset}
            onCustomApply={vm.setCustomRange}
          />
        }
      />

      {vm.errorMessage && !data ? (
        <ErrorState description={vm.errorMessage} onRetry={vm.refetch} />
      ) : (
        <>
          <section className={styles.kpiGrid} aria-label={STRINGS.nav.dashboard}>
            {vm.kpis
              ? vm.kpis.map((kpi) => <KpiCard key={kpi.id} kpi={kpi} />)
              : Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className={styles.kpiSkeleton}>
                    <Skeleton height="100%" />
                  </div>
                ))}
          </section>

          <div className={styles.grid}>
            <SalesOverviewCard className={styles.span2} overview={data?.salesOverview} isLoading={isLoading} />
            <TopProductsCard className={styles.span1} products={data?.topProducts} isLoading={isLoading} />
            <RevenueComparisonCard className={styles.span1} data={data?.categoryRevenue} isLoading={isLoading} />
            <SalesByCategoryCard className={styles.span1} data={data?.categoryRevenue} isLoading={isLoading} />
            <CustomerActivityCard className={styles.span1} activity={data?.customerActivity} isLoading={isLoading} />
            <RecentOrdersCard className={styles.span2} orders={data?.recentOrders} isLoading={isLoading} />
            <InventoryAlertsCard className={styles.span1} alerts={data?.inventoryAlerts} isLoading={isLoading} />
          </div>
        </>
      )}
    </>
  )
}
