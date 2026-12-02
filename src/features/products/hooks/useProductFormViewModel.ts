import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { STRINGS } from '@/constants/strings'
import { queryKeys } from '@/constants/queryKeys'
import { ROUTES } from '@/constants/routes'
import { productFormSchema } from '@/features/products/schemas/productFormSchema'
import { productService } from '@/features/products/services'
import type { Product, ProductInput } from '@/features/products/types'
import { EMPTY_PRODUCT_FORM, prepareForSubmit, toFormValues } from '@/features/products/utils/productMappers'
import { normalizeApiError } from '@/services/http/errors'

export function useProductFormViewModel(initial?: Product) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const methods = useForm<ProductInput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: initial ? toFormValues(initial) : EMPTY_PRODUCT_FORM,
    mode: 'onTouched',
  })

  const mutation = useMutation({
    mutationFn: (values: ProductInput) =>
      initial ? productService.update(initial.id, values) : productService.create(values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      navigate(ROUTES.products, {
        state: { message: initial ? STRINGS.products.updated : STRINGS.products.created },
      })
    },
    onError: (error) => {
      const normalized = normalizeApiError(error)
      if (normalized.status === 409) {
        methods.setError('sku', { type: 'server', message: normalized.message })
      }
    },
  })

  const submit = methods.handleSubmit((values) => {
    mutation.mutate(prepareForSubmit(values))
  })

  return {
    methods,
    submit,
    isEdit: Boolean(initial),
    isSaving: mutation.isPending,
    saveErrorMessage:
      mutation.error && normalizeApiError(mutation.error).status !== 409
        ? normalizeApiError(mutation.error).message
        : null,
  }
}
