import { Menu } from 'lucide-react'
import { ProfileMenu } from '@/features/auth/components/ProfileMenu'
import { NotificationPanel } from '@/features/notifications/components/NotificationPanel'
import { GlobalSearch } from '@/components/layout/GlobalSearch'
import { STRINGS } from '@/constants/strings'
import { useTopbarViewModel } from '@/components/layout/useTopbarViewModel'
import styles from './Topbar.module.scss'

export function Topbar() {
  const { openMobileNav } = useTopbarViewModel()

  return (
    <header className={styles.topbar}>
      <button type="button" className={styles.menuButton} aria-label={STRINGS.layout.openMenu} onClick={openMobileNav}>
        <Menu size={20} aria-hidden="true" />
      </button>
      <GlobalSearch />
      <div className={styles.actions}>
        <NotificationPanel />
        <ProfileMenu />
      </div>
    </header>
  )
}
