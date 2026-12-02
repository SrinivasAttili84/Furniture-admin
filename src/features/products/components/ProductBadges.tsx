import { Badge } from '@/components/ui/badge/Badge'
import { STRINGS } from '@/constants/strings'
import { getStockLevel } from '@/features/products/utils/productMappers'

export function PublicationBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge tone={isActive ? 'success' : 'neutral'} dot>
      {isActive ? STRINGS.products.publication.published : STRINGS.products.publication.unpublished}
    </Badge>
  )
}

export function StockBadge({ stock }: { stock: number }) {
  const level = getStockLevel(stock)
  if (level === 'out') return <Badge tone="danger" dot>{STRINGS.products.stock.out}</Badge>
  if (level === 'low') return <Badge tone="warning" dot>{STRINGS.products.stock.low(stock)}</Badge>
  return <Badge tone="success" dot>{STRINGS.products.stock.inStock(stock)}</Badge>
}
