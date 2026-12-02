// Mirrors the color tokens in styles/tokens/_colors.scss for chart libraries that take raw color values.
export const CHART_COLORS = {
  primary: '#123D30',
  secondary: '#A8B9A5',
  accent: '#C9A46A',
  info: '#3A6EA5',
  sage: '#7FA08A',
  grid: '#E8E6DF',
  axis: '#777D77',
  text: '#252A27',
  surface: '#FFFFFF',
} as const

export const CATEGORY_COLORS: Record<string, string> = {
  'Living Room': CHART_COLORS.primary,
  Dining: CHART_COLORS.accent,
  Bedroom: CHART_COLORS.sage,
  Storage: CHART_COLORS.info,
}
