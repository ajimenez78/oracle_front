import { Link, useMatchRoute } from '@tanstack/react-router'
import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

const TAB_CLASS = 'rounded-lg px-4 py-2 font-medium text-muted-foreground transition-colors hover:text-foreground'
const ACTIVE_TAB_CLASS = 'bg-secondary text-secondary-foreground hover:text-secondary-foreground'

function Navigation() {
  const isReviewing = !!useMatchRoute()({ to: '/proposals/$proposalId' })

  return (
    <nav aria-label="Principal" className="flex gap-2">
      <Link
        to="/organization"
        className={cn(TAB_CLASS, isReviewing && ACTIVE_TAB_CLASS)}
        activeProps={{ className: ACTIVE_TAB_CLASS }}
      >
        Organización
      </Link>
      <Link to="/activity" className={TAB_CLASS} activeProps={{ className: ACTIVE_TAB_CLASS }}>
        Actividad
      </Link>
    </nav>
  )
}

export function AppHeader({ connected = false }: { connected?: boolean }) {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex min-h-18 max-w-384 flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 md:px-10">
        <span className="text-3xl font-bold tracking-tight">Oracle</span>
        {connected && <Navigation />}
        <div className="ml-auto flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-lg bg-muted px-3 py-1.5">Datos de ejemplo</span>
          {connected && (
            <span className="flex items-center gap-2 rounded-lg border bg-secondary px-3 py-1.5 text-secondary-foreground">
              <CircleCheck className="size-4" aria-hidden />
              Notion conectado
            </span>
          )}
        </div>
      </div>
    </header>
  )
}
