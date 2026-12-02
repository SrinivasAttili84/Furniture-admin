import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { ErrorState } from '@/components/ui/feedback/ErrorState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { queryKeys } from '@/constants/queryKeys'
import { ProductForm } from '@/features/products/components/form/ProductForm'
import { productService } from '@/features/products/services'
import { normalizeApiError } from '@/services/http/errors'

// Route /products/new renders an empty form; /products/:productId/edit loads the product first.
export function ProductFormPage() {
  const { productId } = useParams()
  const isEdit = Boolean(productId)

  const query = useQuery({
    queryKey: queryKeys.products.detail(productId ?? 'new'),
    queryFn: () => productService.get(productId ?? ''),
    enabled: isEdit,
  })

  if (!isEdit) return <ProductForm />

  if (query.isPending) return <Skeleton height={480} />

  if (query.isError || !query.data) {
    return (
      <ErrorState
        description={query.error ? normalizeApiError(query.error).message : undefined}
        onRetry={() => void query.refetch()}
      />
    )
  }

  return <ProductForm key={query.data.id} product={query.data} />
}
