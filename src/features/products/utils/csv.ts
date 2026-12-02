import type { ProductSummary } from '@/features/products/types'

const HEADERS = [
  'Name',
  'SKU',
  'Category',
  'Subcategory',
  'Selling price (INR)',
  'Original price (INR)',
  'Stock',
  'Published',
  'Featured',
  'Created',
]

// Prefixing formula characters stops spreadsheet apps from running values as formulas.
function escapeCell(value: string | number): string {
  const text = String(value)
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function buildProductsCsv(rows: ProductSummary[]): string {
  const lines = rows.map((row) => [
    row.name,
    row.sku,
    row.category,
    row.subcategory,
    row.sellingPrice,
    row.originalPrice,
    row.stockQuantity,
    row.isActive ? 'Yes' : 'No',
    row.isFeatured ? 'Yes' : 'No',
    row.createdAt.slice(0, 10),
  ])
  return [HEADERS, ...lines].map((cells) => cells.map(escapeCell).join(',')).join('\r\n')
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob(['﻿', content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
