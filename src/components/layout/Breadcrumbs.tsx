import { Link, useLocation } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { STRINGS } from '@/constants/strings'
import { buildBreadcrumbs } from '@/lib/breadcrumbs'
import styles from './Breadcrumbs.module.scss'

export function Breadcrumbs() {
  const { pathname } = useLocation()
  const crumbs = buildBreadcrumbs(pathname)

  return (
    <nav aria-label={STRINGS.layout.breadcrumbLabel} className={styles.nav}>
      <ol className={styles.list}>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li key={`${crumb.label}-${index}`} className={styles.item}>
              {crumb.to && !isLast ? (
                <Link to={crumb.to} className={styles.link}>
                  {crumb.label}
                </Link>
              ) : (
                <span className={styles.current} aria-current={isLast ? 'page' : undefined}>
                  {crumb.label}
                </span>
              )}
              {!isLast && <ChevronRight size={14} aria-hidden="true" className={styles.separator} />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
