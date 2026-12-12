import { createFileRoute } from '@tanstack/react-router'
import { ConnectPage } from '@/features/connect'

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): { error?: string } =>
    typeof search.error === 'string' ? { error: search.error } : {},
  component: ConnectRoute,
})

function ConnectRoute() {
  const { error } = Route.useSearch()
  return <ConnectPage authError={error} />
}
