import { FormProvider } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { STRINGS } from '@/constants/strings'
import { ROUTES } from '@/constants/routes'
import { useProductFormViewModel } from '@/features/products/hooks/useProductFormViewModel'
import type { Product } from '@/features/products/types'
import {
  BasicSection,
  DetailsSection,
  PricingSection,
  SeoSection,
  SpecsSection,
  StatusSection,
} from '@/features/products/components/form/FormSections'
import { InventorySection } from '@/features/products/components/form/InventorySection'
import { MediaSection } from '@/features/products/components/form/MediaSection'
import styles from './ProductForm.module.scss'

const P = STRINGS.products.form

const SECTION_LINKS = [
  { id: 'basic', label: P.sections.basic },
  { id: 'media', label: P.sections.media },
  { id: 'details', label: P.sections.details },
  { id: 'specs', label: P.sections.specs },
  { id: 'pricing', label: P.sections.pricing },
  { id: 'inventory', label: P.sections.inventory },
  { id: 'seo', label: P.sections.seo },
  { id: 'status', label: P.sections.status },
]

interface ProductFormProps {
  product?: Product
}

export function ProductForm({ product }: ProductFormProps) {
  const navigate = useNavigate()
  const vm = useProductFormViewModel(product)
  const hasFieldErrors = Object.keys(vm.methods.formState.errors).length > 0

  return (
    <FormProvider {...vm.methods}>
      <form onSubmit={vm.submit} noValidate className={styles.form}>
        <PageHeader
          title={product ? P.editTitle : P.createTitle}
          description={product ? P.editDescription(product.sku) : P.createDescription}
          actions={
            <Link to={ROUTES.products} className={styles.backLink}>
              <ArrowLeft size={16} aria-hidden="true" />
              {P.back}
            </Link>
          }
        />

        {vm.saveErrorMessage && (
          <p role="alert" className={styles.alert}>
            {vm.saveErrorMessage}
          </p>
        )}
        {hasFieldErrors && (
          <p role="alert" className={styles.alert}>
            {P.errorSummary}
          </p>
        )}

        <div className={styles.layout}>
          <nav className={styles.nav} aria-label={P.sectionNav}>
            <ol>
              {SECTION_LINKS.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`}>{link.label}</a>
                </li>
              ))}
            </ol>
          </nav>

          <div className={styles.sections}>
            <BasicSection />
            <MediaSection />
            <DetailsSection />
            <SpecsSection />
            <PricingSection />
            <InventorySection />
            <SeoSection />
            <StatusSection />
          </div>
        </div>

        <div className={styles.footer}>
          <Button type="button" variant="outline" onClick={() => navigate(ROUTES.products)} disabled={vm.isSaving}>
            {P.cancel}
          </Button>
          <Button type="submit" loading={vm.isSaving} disabled={vm.isSaving}>
            {vm.isSaving ? P.saving : P.save}
          </Button>
        </div>
      </form>
    </FormProvider>
  )
}
