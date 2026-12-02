import { ChevronDown, LogOut, Settings } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useAppSelector } from '@/app/store/hooks'
import { Avatar } from '@/components/ui/avatar/Avatar'
import { Dropdown } from '@/components/ui/dropdown/Dropdown'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import { useLogout } from '@/features/auth/hooks/useLogout'
import styles from './ProfileMenu.module.scss'

export function ProfileMenu() {
  const user = useAppSelector((state) => state.auth.user)
  const navigate = useNavigate()
  const logout = useLogout()

  if (!user) return null

  return (
    <Dropdown
      ariaLabel={STRINGS.layout.userMenu}
      align="end"
      trigger={
        <>
          <Avatar name={user.name} size="md" />
          <span className={styles.name}>{user.name}</span>
          <ChevronDown size={16} aria-hidden="true" className={styles.chevron} />
        </>
      }
      header={
        <div className={styles.identity}>
          <span className={styles.identityName}>{user.name}</span>
          <span className={styles.identityEmail}>{user.email}</span>
        </div>
      }
      items={[
        {
          id: 'settings',
          label: STRINGS.nav.settings,
          icon: <Settings size={16} aria-hidden="true" />,
          onSelect: () => navigate(ROUTES.settings),
        },
        {
          id: 'sign-out',
          label: STRINGS.layout.signOut,
          icon: <LogOut size={16} aria-hidden="true" />,
          tone: 'danger',
          onSelect: () => {
            void logout()
          },
        },
      ]}
    />
  )
}
