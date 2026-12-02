import { NavLink } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Avatar } from '@/components/ui/avatar/Avatar'
import { Drawer } from '@/components/ui/drawer/Drawer'
import { NAV_ITEMS } from '@/constants/navigation'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import { cn } from '@/lib/cn'
import { useSidebarViewModel } from '@/components/layout/useSidebarViewModel'
import styles from './Sidebar.module.scss'

interface SidebarNavProps {
  collapsed: boolean
  onNavigate?: () => void
}

function SidebarNav({ collapsed, onNavigate }: SidebarNavProps) {
  return (
    <nav aria-label={STRINGS.layout.mainNavLabel} className={styles.nav}>
      <ul className={styles.list}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.id}>
              <NavLink
                to={item.path}
                end={item.path === ROUTES.dashboard}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                aria-label={collapsed ? item.label : undefined}
                className={({ isActive }) => cn(styles.link, isActive && styles.active)}
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" className={styles.icon} />
                <span className={styles.label}>{item.label}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function Sidebar() {
  const vm = useSidebarViewModel()

  return (
    <>
      <aside className={cn(styles.sidebar, vm.collapsed && styles.collapsed)}>
        <div className={styles.brandRow}>
          <BrandLogo tone="light" compact={vm.collapsed} showTagline={!vm.collapsed} />
          {vm.canToggle && (
            <button
              type="button"
              className={styles.toggle}
              onClick={vm.toggle}
              aria-label={vm.collapsed ? STRINGS.layout.expandSidebar : STRINGS.layout.collapseSidebar}
              aria-expanded={!vm.collapsed}
            >
              {vm.collapsed ? <ChevronRight size={16} aria-hidden="true" /> : <ChevronLeft size={16} aria-hidden="true" />}
            </button>
          )}
        </div>

        <SidebarNav collapsed={vm.collapsed} />

        <div className={styles.footer}>
          <Avatar name={vm.userName || STRINGS.app.name} size="sm" />
          <div className={styles.userText}>
            <span className={styles.userName}>{vm.userName}</span>
            <span className={styles.userRole}>{vm.userRole}</span>
          </div>
        </div>
      </aside>

      <Drawer open={vm.mobileOpen} onClose={vm.closeMobile} title={STRINGS.app.name} side="left" variant="sidebar">
        <SidebarNav collapsed={false} onNavigate={vm.closeMobile} />
      </Drawer>
    </>
  )
}
