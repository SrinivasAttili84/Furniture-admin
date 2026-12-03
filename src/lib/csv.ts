// Builds a CSV file that Excel and Google Sheets open cleanly. Values containing commas, quotes or
// newlines are quoted, and quotes are doubled, per RFC 4180. A UTF-8 byte-order mark keeps ₹ intact.
export function toCsv(headers: readonly string[], rows: readonly (string | number | null)[][]): string {
  const escape = (value: string | number | null): string => {
    if (value === null) return ''
    const text = String(value)
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  const lines = [headers, ...rows].map((line) => line.map(escape).join(','))
  return `﻿${lines.join('\r\n')}`
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
