import { Check } from 'lucide-react'
import { ParaCards } from '@/components/para-cards'
import { usePages } from '@/hooks/use-pages'
import { formatNotes } from '@/lib/format'
import { summarizePages } from '@/lib/para'
import { useBatchStore } from '@/stores/batch-store'
import { LastChange } from './last-change'

export function OrganizationPage() {
  const { counts, total } = summarizePages(usePages())
  const lastBatch = useBatchStore((state) => state.batches.at(0))
  const hasAppliedChanges = !!lastBatch && !lastBatch.undone

  return (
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
    </div>
  )
}
