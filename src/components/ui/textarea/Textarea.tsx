import { forwardRef, useId, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import inputStyles from '@/components/ui/input/Input.module.scss'
import styles from './Textarea.module.scss'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  hint?: string
  wrapperClassName?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { id, label, error, hint, wrapperClassName, className, ...rest },
  ref,
) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const hintId = `${fieldId}-hint`
  const errorId = `${fieldId}-error`
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn(inputStyles.field, wrapperClassName)}>
      <label htmlFor={fieldId} className={inputStyles.label}>
        {label}
        {rest.required && <span className={inputStyles.required}> *</span>}
      </label>
      <textarea
        ref={ref}
        id={fieldId}
        className={cn(styles.textarea, className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...rest}
      />
      {hint && !error && (
        <span id={hintId} className={inputStyles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className={inputStyles.error}>
          {error}
        </span>
      )}
    </div>
  )
})
