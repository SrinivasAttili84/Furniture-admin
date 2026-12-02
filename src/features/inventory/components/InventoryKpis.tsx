import type { ReactNode } from 'react'
import { AlertTriangle, Boxes, Lock, PackageCheck, PackageX, Wrench } from 'lucide-react'
import { STRINGS } from '@/constants/strings'
import { formatNumber } from '@/lib/formatters'
import styles from './InventoryShared.module.scss'

const K = STRINGS.inventory.kpi

interface Totals {
  onHand: number
  available: number
  reserved: number
  damaged: number
  low: number
  out: number
  lines: number
}

interface InventoryKpisProps {
  totals: Totals
  isLoading: boolean
}

function Kpi({ label, value, sub, icon }: { label: string; value: string; sub: string; icon: ReactNode }) {
  return (
    <section className={styles.kpi} aria-label={label}>
      <span className={styles.kpiLabel}>{label}</span>
      <span className={styles.kpiValue}>{value}</span>
      <span className={styles.kpiSub}>{sub}</span>
      <span aria-hidden="true">{icon}</span>
    </section>
  )
}

// Figures come from the unfiltered stock levels, so the cards always describe the whole business.
export function InventoryKpis({ totals, isLoading }: InventoryKpisProps) {
  const value = (n: number) => (isLoading ? '…' : formatNumber(n))
  return (
    <div className={styles.kpis}>
      <Kpi label={K.total} value={value(totals.onHand)} sub={K.units} icon={<Boxes size={18} />} />
      <Kpi label={K.available} value={value(totals.available)} sub={K.units} icon={<PackageCheck size={18} />} />
      <Kpi label={K.reserved} value={value(totals.reserved)} sub={K.units} icon={<Lock size={18} />} />
      <Kpi label={K.damaged} value={value(totals.damaged)} sub={K.units} icon={<Wrench size={18} />} />
      <Kpi label={K.lowStock} value={value(totals.low)} sub={K.lines(totals.lines)} icon={<AlertTriangle size={18} />} />
      <Kpi label={K.outOfStock} value={value(totals.out)} sub={K.lines(totals.lines)} icon={<PackageX size={18} />} />
    </div>
  )
}
