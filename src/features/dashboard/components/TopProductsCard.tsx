import { Link } from 'react-router'
import { Armchair, ArrowRight } from 'lucide-react'
import { Card } from '@/components/ui/card/Card'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import type { TopProduct } from '@/features/dashboard/types'
import { formatCompactINR, formatNumber } from '@/lib/formatters'
import styles from '@/features/dashboard/components/DashboardLists.module.scss'

interface TopProductsCardProps {
  products?: TopProduct[]
  isLoading: boolean
  className?: string
}

export function TopProductsCard({ products, isLoading, className }: TopProductsCardProps) {
  return (
    <Card
      title={STRINGS.dashboard.topProducts.title}
      description={STRINGS.dashboard.topProducts.description}
      actions={
        <Link to={ROUTES.products} className={styles.action}>
          {STRINGS.dashboard.topProducts.action}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      }
      className={className}
    >
      {isLoading || !products ? (
        <div className={styles.loadingRows}>
          <Skeleton height={44} />
          <Skeleton height={44} />
          <Skeleton height={44} />
        </div>
      ) : products.length === 0 ? (
        <EmptyState title={STRINGS.states.emptyTitle} description="" />
      ) : (
        <ol className={styles.list}>
          {products.map((product, index) => (
            <li key={product.id}>
              <Link to={ROUTES.products} className={styles.rowLink}>
                <span className={styles.rank} aria-hidden="true">
                  {index + 1}
                </span>
                <span className={styles.thumb}>
                  {product.thumbnail ? (
                    <img src={product.thumbnail} alt="" loading="lazy" className={styles.thumbImg} />
                  ) : (
                    <Armchair size={22} aria-hidden="true" className={styles.thumbFallback} />
                  )}
                </span>
                <span className={styles.rowBody}>
                  <span className={styles.rowTitle}>{product.name}</span>
                  <span className={styles.rowMeta}>
                    {product.category} · {formatNumber(product.unitsSold)} {STRINGS.dashboard.topProducts.sold}
                  </span>
                </span>
                <span className={styles.rowValue}>{formatCompactINR(product.revenue)}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
