import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button/Button'
import { Modal } from '@/components/ui/modal/Modal'
import { STRINGS } from '@/constants/strings'
import shared from './InventoryShared.module.scss'

// Modal frame for inventory forms. The form lives in the body, and the submit button sits in the footer via the form attribute.
export function FormModalFrame({
  formId,
  title,
  description,
  submitLabel,
  isSaving,
  saveError,
  onClose,
  onSubmit,
  children,
}: {
  formId: string
  title: string
  description: string
  submitLabel: string
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: () => void
  children: ReactNode
}) {
  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      description={description}
      size="md"
      footer={
        <div className={shared.footer}>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            {STRINGS.common.cancel}
          </Button>
          <Button type="submit" form={formId} loading={isSaving} disabled={isSaving}>
            {submitLabel}
          </Button>
        </div>
      }
    >
      <form id={formId} className={shared.formGrid} onSubmit={(event) => { event.preventDefault(); onSubmit() }} noValidate>
        {children}
        {saveError && (
          <p role="alert" className={shared.span2}>
            {saveError}
          </p>
        )}
      </form>
    </Modal>
  )
}

