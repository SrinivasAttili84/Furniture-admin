import { Layers } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { STRINGS } from '@/constants/strings'

interface ModulePlaceholderPageProps {
  title: string
}

export function ModulePlaceholderPage({ title }: ModulePlaceholderPageProps) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState
        icon={<Layers size={28} aria-hidden="true" />}
        title={STRINGS.states.comingSoonTitle}
        description={STRINGS.states.comingSoonDescription}
      />
    </>
  )
}
