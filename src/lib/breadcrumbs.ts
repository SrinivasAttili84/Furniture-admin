import { NAV_ITEMS } from '@/constants/navigation'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'

export interface Breadcrumb {
  label: string
  to?: string
}

const humanize = (segment: string): string =>
  segment.replace(/[-_]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())

export function buildBreadcrumbs(pathname: string): Breadcrumb[] {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) {
    return [{ label: STRINGS.nav.dashboard }]
  }

  const crumbs: Breadcrumb[] = [{ label: STRINGS.nav.dashboard, to: ROUTES.dashboard }]
  let path = ''
  segments.forEach((segment, index) => {
    path += `/${segment}`
    const navItem = NAV_ITEMS.find((item) => item.path === path)
    const isLast = index === segments.length - 1
    crumbs.push({ label: navItem?.label ?? humanize(segment), to: isLast ? undefined : path })
  })
  return crumbs
}
