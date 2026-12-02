import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button/Button'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <EmptyState
      title={STRINGS.states.notFoundTitle}
      description={STRINGS.states.notFoundDescription}
      action={<Button onClick={() => navigate(ROUTES.dashboard)}>{STRINGS.nav.dashboard}</Button>}
    />
  )
}
