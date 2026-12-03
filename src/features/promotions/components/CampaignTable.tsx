import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge/Badge'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import { formatDateShort } from '@/lib/formatters'
import { STATUS_TONE } from '@/features/promotions/components/CouponTable'
import type { CampaignRow } from '@/features/promotions/hooks/usePromotionsViewModel'
import shared from '@/features/promotions/components/PromotionsShared.module.scss'

const P = STRINGS.promotions

interface CampaignTableProps {
  rows: CampaignRow[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  busy: boolean
  onEdit: (row: CampaignRow) => void
  onDelete: (row: CampaignRow) => void
}

export function CampaignTable({ rows, isLoading, errorMessage, onRetry, busy, onEdit, onDelete }: CampaignTableProps) {
  const columns: DataTableColumn<CampaignRow>[] = [
    {
      id: 'name',
      header: P.columns.name,
      cell: ({ campaign }) => (
        <div className={shared.cell}>
          <span className={shared.title}>{campaign.name}</span>
          <span className={shared.muted}>{campaign.description}</span>
        </div>
      ),
    },
    { id: 'festival', header: P.columns.festival, cell: ({ campaign }) => campaign.festival },
    {
      id: 'window',
      header: P.columns.window,
      cell: ({ campaign }) => (
        <span className={shared.muted}>
          {formatDateShort(campaign.startsOn)} – {formatDateShort(campaign.endsOn)}
        </span>
      ),
    },
    { id: 'coupons', header: P.columns.coupons, align: 'end', cell: ({ couponCount }) => P.couponsCount(couponCount) },
    {
      id: 'status',
      header: P.columns.status,
      cell: ({ status }) => <Badge tone={STATUS_TONE[status]} dot>{P.status[status]}</Badge>,
    },
    {
      id: 'actions',
      header: P.columns.actions,
      align: 'end',
      width: '200px',
      cell: (row) => (
        <div className={shared.actions}>
          <Button
            variant="ghost"
            size="sm"
            aria-label={P.editCampaign(row.campaign.name)}
            leftIcon={<Pencil size={14} aria-hidden="true" />}
            disabled={busy}
            onClick={() => onEdit(row)}
          >
            {STRINGS.common.edit}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={P.removeCampaign(row.campaign.name)}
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
    <DataTable<CampaignRow>
      caption={P.tabs.campaigns}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.campaign.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={P.empty.campaignTitle}
      emptyDescription={P.empty.campaignDescription}
    />
  )
}
