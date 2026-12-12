import { useState } from 'react'
import { Check } from 'lucide-react'
import { ParaCards } from '@/components/para-cards'
import { Button } from '@/components/ui/button'
import { usePages } from '@/hooks/use-pages'
import { formatNotes } from '@/lib/format'
import { summarizePages } from '@/lib/para'
import { cn } from '@/lib/utils'
import { hasAppliedMoves, useBatchStore } from '@/stores/batch-store'
import { LastChange } from './last-change'
import { UnorganizedPanel } from './unorganized-panel'

export function OrganizationPage() {
  const [isPanelOpen, setIsPanelOpen] = useState(true)
  const pages = usePages()
  const { counts, total, unorganized } = summarizePages(pages)
  const lastBatch = useBatchStore((state) => state.batches.at(0))
  const hasAppliedChanges = !!lastBatch && hasAppliedMoves(lastBatch)
  const hasUnorganized = unorganized.length > 0
  const panelTitle = `${formatNotes(unorganized.length)} por organizar`

  return (
    <div className={cn('grid gap-8', hasUnorganized && isPanelOpen && 'lg:grid-cols-[4fr_3fr]')}>
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Tu organización</h1>
          <p className="mt-3 text-lg text-muted-foreground md:text-2xl">
            {formatNotes(total)} {hasAppliedChanges ? 'en el orden que has aprobado.' : 'organizadas con PARA.'}
          </p>
        </div>
        {hasAppliedChanges && (
          <p className="flex items-center gap-3 self-start rounded-lg bg-secondary px-5 py-2 text-lg text-secondary-foreground">
            <Check className="size-5" aria-hidden />
            Cambios aplicados
          </p>
        )}
        <ParaCards counts={counts} variant="grid" />
        {lastBatch && <LastChange batch={lastBatch} />}
        {hasUnorganized && !isPanelOpen && (
          <Button variant="outline" className="h-12 self-start px-6 text-lg" onClick={() => setIsPanelOpen(true)}>
            {panelTitle}
          </Button>
        )}
      </div>
      {hasUnorganized && (
        <UnorganizedPanel
          pages={pages}
          title={panelTitle}
          isOpen={isPanelOpen}
          onClose={() => setIsPanelOpen(false)}
        />
      )}
    </div>
  )
}
