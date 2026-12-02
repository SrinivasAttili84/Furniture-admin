import { Outlet } from 'react-router'
import { STRINGS } from '@/constants/strings'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import styles from './AppLayout.module.scss'

export function AppLayout() {
  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skipLink}>
        {STRINGS.layout.skipToContent}
      </a>
      <Sidebar />
      <div className={styles.main}>
        <Topbar />
        <div className={styles.contentArea}>
          <Breadcrumbs />
          <main id="main-content" tabIndex={-1} className={styles.content}>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
