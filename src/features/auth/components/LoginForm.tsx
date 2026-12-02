import { useState } from 'react'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Button } from '@/components/ui/button/Button'
import { Input } from '@/components/ui/input/Input'
import { DEMO_ACCOUNT } from '@/constants/demo'
import { STRINGS } from '@/constants/strings'
import { useLoginViewModel } from '@/features/auth/hooks/useLoginViewModel'
import styles from './LoginForm.module.scss'

export function LoginForm() {
  const { form, submit, isSubmitting, serverError } = useLoginViewModel()
  const { register, formState } = form
  const [showPassword, setShowPassword] = useState(false)

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.header}>
        <BrandLogo tone="dark" className={styles.mobileLogo} />
        <h1 className={styles.title}>{STRINGS.auth.title}</h1>
        <p className={styles.subtitle}>{STRINGS.auth.subtitle}</p>
      </div>

      {serverError && (
        <div role="alert" className={styles.alert}>
          {serverError}
        </div>
      )}

      <Input
        label={STRINGS.auth.email}
        type="email"
        autoComplete="username"
        leftIcon={<Mail size={18} aria-hidden="true" />}
        error={formState.errors.email?.message}
        {...register('email')}
      />

      <Input
        label={STRINGS.auth.password}
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        leftIcon={<Lock size={18} aria-hidden="true" />}
        error={formState.errors.password?.message}
        trailingAction={
          <button
            type="button"
            className={styles.iconButton}
            aria-label={showPassword ? STRINGS.auth.hidePassword : STRINGS.auth.showPassword}
            onClick={() => setShowPassword((value) => !value)}
          >
            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        }
        {...register('password')}
      />

      <div className={styles.row}>
        <label className={styles.checkbox}>
          <input type="checkbox" className={styles.checkInput} {...register('rememberMe')} />
          <span>{STRINGS.auth.rememberMe}</span>
        </label>
        <button
          type="button"
          className={styles.linkButton}
          disabled
          title={STRINGS.auth.forgotPasswordUnavailable}
        >
          {STRINGS.auth.forgotPassword}
        </button>
      </div>

      <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
        {isSubmitting ? STRINGS.auth.signingIn : STRINGS.auth.signIn}
      </Button>

      <div className={styles.divider}>
        <span>{STRINGS.auth.or}</span>
      </div>

      <Button type="button" variant="outline" size="lg" fullWidth disabled title={STRINGS.auth.googleUnavailable}>
        {STRINGS.auth.continueWithGoogle}
      </Button>

      {import.meta.env.DEV && (
        <p className={styles.demo}>
          {STRINGS.auth.demoHint}: {DEMO_ACCOUNT.email} / {DEMO_ACCOUNT.password}
        </p>
      )}
    </form>
  )
}
