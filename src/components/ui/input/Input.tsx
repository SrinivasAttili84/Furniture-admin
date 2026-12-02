import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import styles from './Input.module.scss'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
  leftIcon?: ReactNode
  trailingAction?: ReactNode
  wrapperClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    error,
    hint,
    leftIcon,
    trailingAction,
    className,
    wrapperClassName,
    required,
    ...rest
  },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const showMessage = Boolean(error ?? hint)

  return (
    <div className={cn(styles.field, wrapperClassName)}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {' '}*
          </span>
        )}
      </label>
      <div className={styles.control}>
        {leftIcon && <span className={styles.leftIcon}>{leftIcon}</span>}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            styles.input,
            leftIcon && styles.withLeft,
            trailingAction && styles.withTrailing,
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={showMessage ? messageId : undefined}
          required={required}
          {...rest}
        />
        {trailingAction && <span className={styles.trailing}>{trailingAction}</span>}
      </div>
      {showMessage && (
        <p id={messageId} className={error ? styles.error : styles.hint}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
})
