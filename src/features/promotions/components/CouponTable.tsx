import { Pencil, Power, Trash2 } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/badge/Badge'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import { formatCurrencyINR, formatDateShort } from '@/lib/formatters'
import type { CouponRow } from '@/features/promotions/hooks/usePromotionsViewModel'
import type { CouponStatus } from '@/features/promotions/types'
import shared from '@/features/promotions/components/PromotionsShared.module.scss'

const P = STRINGS.promotions

export const STATUS_TONE: Record<CouponStatus, BadgeTone> = {
  active: 'success',
  scheduled: 'info',
  expired: 'warning',
  disabled: 'neutral',
}

interface CouponTableProps {
  rows: CouponRow[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  filtersActive: boolean
  busy: boolean
  onToggle: (row: CouponRow) => void
  onEdit: (row: CouponRow) => void
  onDelete: (row: CouponRow) => void
}

export function CouponTable({ rows, isLoading, errorMessage, onRetry, filtersActive, busy, onToggle, onEdit, onDelete }: CouponTableProps) {
  const columns: DataTableColumn<CouponRow>[] = [
    {
      id: 'code',
      header: P.columns.code,
      cell: ({ coupon }) => (
        <div className={shared.cell}>
          <span className={shared.code}>{coupon.code}</span>
          <span className={shared.muted}>{coupon.description}</span>
        </div>
      ),
    },
    {
      id: 'discount',
      header: P.columns.discount,
      cell: ({ coupon }) =>
        coupon.discountType === 'percentage'
          ? `${coupon.discountValue}% ${P.types.percentage.toLowerCase()}`
          : `${formatCurrencyINR(coupon.discountValue)} ${P.types.fixed.toLowerCase()}`,
    },
    {
      id: 'scope',
      header: P.columns.scope,
      cell: ({ coupon }) => {
        if (coupon.scope === 'all') return P.scope.all
        if (coupon.scope === 'products') return `${P.scope.products} (${coupon.productIds.length})`
        return coupon.categories.join(', ')
      },
    },
    {
      id: 'minOrder',
      header: P.columns.minOrder,
      align: 'end',
      cell: ({ coupon }) => (coupon.minOrderValue > 0 ? formatCurrencyINR(coupon.minOrderValue) : P.none),
    },
    {
      id: 'usage',
      header: P.columns.usage,
      cell: ({ coupon }) => P.usage(coupon.usedCount, coupon.totalUsageLimit),
    },
    {
      id: 'validity',
      header: P.columns.validity,
      cell: ({ coupon }) => (
        <span className={shared.muted}>
          {formatDateShort(coupon.startsOn)} – {formatDateShort(coupon.expiresOn)}
        </span>
      ),
    },
    {
      id: 'status',
      header: P.columns.status,
      cell: ({ status }) => <Badge tone={STATUS_TONE[status]} dot>{P.status[status]}</Badge>,
    },
    {
      id: 'actions',
      header: P.columns.actions,
      align: 'end',
      width: '220px',
      cell: (row) => (
        <div className={shared.actions}>
          <Button
            variant="ghost"
            size="sm"
            aria-label={row.coupon.isEnabled ? P.disable(row.coupon.code) : P.enable(row.coupon.code)}
            leftIcon={<Power size={14} aria-hidden="true" />}
            disabled={busy}
            onClick={() => onToggle(row)}
          >
            {row.coupon.isEnabled ? P.status.disabled : P.status.active}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={P.edit(row.coupon.code)}
            leftIcon={<Pencil size={14} aria-hidden="true" />}
            disabled={busy}
            onClick={() => onEdit(row)}
          >
            {STRINGS.common.edit}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={P.remove(row.coupon.code)}
            leftIcon={<Trash2 size={14} aria-hidden="true" />}
            disabled={busy}
            onClick={() => onDelete(row)}
          >
            {STRINGS.common.delete}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <DataTable<CouponRow>
      caption={P.tabs.coupons}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.coupon.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={filtersActive ? P.empty.filteredTitle : P.empty.allTitle}
      emptyDescription={filtersActive ? P.empty.filteredDescription : P.empty.allDescription}
    />
  )
}
