import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import shared from '@/features/orders/components/OrderShared.module.scss'
import { lineBreakdown } from '@/features/orders/utils/orderMath'
import type { OrderLine } from '@/features/orders/types'
import { formatCurrencyINR, formatNumber } from '@/lib/formatters'

const L = STRINGS.orders.detail.lines

export function OrderLinesTable({ lines }: { lines: OrderLine[] }) {
  const columns: DataTableColumn<OrderLine>[] = [
    {
      id: 'product',
      header: L.product,
      cell: (line) => (
        <div className={shared.productCell}>
          {line.imageUrl ? <img src={line.imageUrl} alt="" className={shared.thumb} /> : <span className={shared.thumb} aria-hidden="true" />}
          <div className={shared.cellStack}>
            <span className={shared.primaryText}>{line.name}</span>
            <span className={shared.secondaryText}>
              {line.sku} · HSN {line.hsn}
            </span>
          </div>
        </div>
      ),
    },
    { id: 'price', header: L.price, align: 'end', cell: (line) => <span className={shared.numeric}>{formatCurrencyINR(line.unitPrice)}</span> },
    { id: 'qty', header: L.quantity, align: 'end', cell: (line) => formatNumber(line.quantity) },
    {
      id: 'discount',
      header: L.discount,
      align: 'end',
      cell: (line) => <span className={shared.numeric}>{line.discount > 0 ? `− ${formatCurrencyINR(line.discount)}` : '—'}</span>,
    },
    {
      id: 'gst',
      header: L.gst,
      align: 'end',
      cell: (line) => (
        <span className={shared.numeric}>
          {line.gstRate}% · {formatCurrencyINR(lineBreakdown(line).gst)}
        </span>
      ),
    },
    {
      id: 'amount',
      header: L.amount,
      align: 'end',
      cell: (line) => <span className={`${shared.numeric} ${shared.primaryText}`}>{formatCurrencyINR(lineBreakdown(line).net)}</span>,
    },
  ]

  return <DataTable caption={STRINGS.orders.detail.sections.products} columns={columns} rows={lines} getRowId={(line) => line.id} embedded />
}
