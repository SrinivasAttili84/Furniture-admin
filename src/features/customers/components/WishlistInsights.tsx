import { Badge } from '@/components/ui/badge/Badge'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import shared from '@/features/customers/components/CustomerShared.module.scss'
import type { WishlistItem } from '@/features/customers/types'
import { formatCurrencyINR } from '@/lib/formatters'

const W = STRINGS.customers.wishlist

export function WishlistInsights({ items }: { items: WishlistItem[] }) {
  if (items.length === 0) return <p className={shared.muted}>{W.empty}</p>

  const value = items.reduce((total, item) => total + item.sellingPrice, 0)
  const byCategory = [...items.reduce((map, item) => map.set(item.category, (map.get(item.category) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1])
  const ranked = [...items].sort((a, b) => b.wishlistedBy - a.wishlistedBy)

  const columns: DataTableColumn<WishlistItem>[] = [
    {
      id: 'product',
      header: STRINGS.orders.detail.lines.product,
      cell: (item) => (
        <div className={shared.productCell}>
          {item.imageUrl ? <img src={item.imageUrl} alt="" className={shared.thumb} /> : <span className={shared.thumb} aria-hidden="true" />}
          <div className={shared.cellStack}>
            <span className={shared.primaryText}>{item.name}</span>
            <span className={shared.secondaryText}>{item.sku}</span>
          </div>
        </div>
      ),
    },
    { id: 'price', header: STRINGS.orders.detail.lines.price, align: 'end', cell: (item) => <span className={shared.numeric}>{formatCurrencyINR(item.sellingPrice)}</span> },
    {
      id: 'stock',
      header: W.stockColumn,
      cell: (item) => <Badge tone={item.inStock ? 'success' : 'danger'}>{item.inStock ? W.inStock : W.outOfStock}</Badge>,
    },
    { id: 'saved', header: W.topProducts, cell: (item) => <span className={shared.secondaryText}>{W.wishlistedBy(item.wishlistedBy - 1)}</span> },
  ]

  return (
    <div className={shared.card}>
      <dl className={shared.definitions}>
        <dt>{W.wishlistValue}</dt>
        <dd>{formatCurrencyINR(value)}</dd>
      </dl>
      <h3 className={shared.cardTitle}>{W.categories}</h3>
      <dl className={shared.definitions}>
        {byCategory.map(([category, count]) => (
          <div key={category}>
            <dt>{category}</dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
      <h3 className={shared.cardTitle}>{W.topProducts}</h3>
      <DataTable caption={W.topProducts} columns={columns} rows={ranked} getRowId={(item) => item.productId} embedded />
    </div>
  )
}
