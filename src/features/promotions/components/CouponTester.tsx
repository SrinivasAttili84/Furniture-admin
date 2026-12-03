import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Input } from '@/components/ui/input/Input'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import type { ProductSummary } from '@/features/products/types'
import type { Coupon } from '@/features/promotions/types'
import { quoteCoupon, type CartLine, type QuoteBlockReason } from '@/features/promotions/utils/promotionMath'
import { formatCurrencyINR } from '@/lib/formatters'
import shared from '@/features/promotions/components/PromotionsShared.module.scss'
import styles from '@/features/promotions/components/CouponTester.module.scss'

const T = STRINGS.promotions.tester

interface CouponTesterProps {
  coupons: Coupon[]
  products: ProductSummary[]
  today: string
}

interface SampleItem {
  productId: string
  quantity: number
}

function reasonText(reason: QuoteBlockReason, coupon: Coupon): string {
  switch (reason) {
    case 'minOrder':
      return T.reasons.minOrder(formatCurrencyINR(coupon.minOrderValue))
    case 'disabled':
      return T.reasons.disabled
    case 'scheduled':
      return T.reasons.scheduled
    case 'expired':
      return T.reasons.expired
    case 'exhausted':
      return T.reasons.exhausted
    case 'noEligibleItems':
      return T.reasons.noEligibleItems
  }
}

// Preview only: applies a coupon's rules to a sample cart. Nothing is saved or counted as a use.
export function CouponTester({ coupons, products, today }: CouponTesterProps) {
  const [couponId, setCouponId] = useState('')
  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [items, setItems] = useState<SampleItem[]>([])

  const productById = useMemo(() => new Map(products.map((product) => [product.id, product])), [products])
  const coupon = coupons.find((item) => item.id === couponId)

  const cartLines: CartLine[] = items.flatMap((item) => {
    const product = productById.get(item.productId)
    if (!product) return []
    return [{ productId: product.id, category: product.category, lineTotal: product.sellingPrice * item.quantity }]
  })
  const quote = coupon ? quoteCoupon(coupon, cartLines, today) : null

  const addItem = () => {
    const amount = Math.floor(Number(quantity))
    if (!productId || !Number.isFinite(amount) || amount < 1) return
    setItems((previous) => {
      const existing = previous.find((item) => item.productId === productId)
      if (!existing) return [...previous, { productId, quantity: amount }]
      return previous.map((item) => (item.productId === productId ? { ...item, quantity: item.quantity + amount } : item))
    })
  }

  return (
    <section className={styles.panel} aria-labelledby="tester-title">
      <header className={styles.header}>
        <h2 id="tester-title" className={styles.title}>{T.title}</h2>
        <p className={styles.description}>{T.description}</p>
      </header>

      <Select
        label={T.coupon}
        options={[{ value: '', label: T.choose }, ...coupons.map((item) => ({ value: item.id, label: item.code }))]}
        value={couponId}
        onChange={(event) => setCouponId(event.target.value)}
      />

      <span className={shared.sectionLabel}>{T.cart}</span>
      <div className={styles.addRow}>
        <Select
          label={T.product}
          options={[{ value: '', label: T.choose }, ...products.map((product) => ({ value: product.id, label: product.name }))]}
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
          wrapperClassName={styles.grow}
        />
        <Input
          label={T.quantity}
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          wrapperClassName={styles.qty}
        />
        <Button variant="outline" leftIcon={<Plus size={14} aria-hidden="true" />} onClick={addItem} disabled={!productId}>
          {T.addItem}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className={shared.muted}>{T.empty}</p>
      ) : (
        <ul className={styles.items}>
          {items.map((item) => {
            const product = productById.get(item.productId)
            if (!product) return null
            return (
              <li key={item.productId} className={styles.item}>
                <span>
                  {product.name} × {item.quantity}
                  <span className={shared.muted}> · {product.category}</span>
                </span>
                <span className={styles.itemRight}>
                  {formatCurrencyINR(product.sellingPrice * item.quantity)}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={T.removeItem(product.name)}
                    onClick={() => setItems((previous) => previous.filter((row) => row.productId !== item.productId))}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </Button>
                </span>
              </li>
            )
          })}
        </ul>
      )}

      {coupon && quote && (
        <dl className={styles.result}>
          <div className={styles.row}>
            <dt>{T.subtotal}</dt>
            <dd>{formatCurrencyINR(quote.subtotal)}</dd>
          </div>
          <div className={styles.row}>
            <dt>{T.eligible}</dt>
            <dd>{formatCurrencyINR(quote.eligibleSubtotal)}</dd>
          </div>
          <div className={styles.row}>
            <dt>{T.discount}</dt>
            <dd>−{formatCurrencyINR(quote.discount)}</dd>
          </div>
          <div className={`${styles.row} ${styles.total}`}>
            <dt>{T.payable}</dt>
            <dd>{formatCurrencyINR(quote.payable)}</dd>
          </div>
          <p className={quote.reason ? styles.blocked : styles.applies} role="status">
            {quote.reason ? reasonText(quote.reason, coupon) : T.applies}
          </p>
        </dl>
      )}
    </section>
  )
}
