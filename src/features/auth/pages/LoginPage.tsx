import { Navigate } from 'react-router'
import { useAppSelector } from '@/app/store/hooks'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { LoginForm } from '@/features/auth/components/LoginForm'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import loginHero from '@/assets/brand/login-hero.png'
import styles from './LoginPage.module.scss'

export function LoginPage() {
  const user = useAppSelector((state) => state.auth.user)

  if (user) {
    return <Navigate to={ROUTES.dashboard} replace />
  }

  return (
    <div className={styles.page}>
      <aside className={styles.brandPanel} aria-label={STRINGS.app.name}>
        <BrandLogo tone="light" showTagline />
        <div className={styles.brandCopy}>
          <p className={styles.brandTagline}>{STRINGS.app.tagline}</p>
          <h2 className={styles.brandHeadline}>{STRINGS.auth.brandHeadline}</h2>
          <p className={styles.brandBody}>{STRINGS.auth.brandBody}</p>
        </div>
        <p className={styles.copyright}>{STRINGS.app.copyright}</p>
        <div className={styles.hero} aria-hidden="true">
          <img src={loginHero} alt="" />
        </div>
      </aside>

      <main className={styles.formPanel}>
        <div className={styles.formWrap}>
          <LoginForm />
        </div>
      </main>
    </div>
  )
}
