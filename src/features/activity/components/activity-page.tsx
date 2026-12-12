import { ArrowRight } from 'lucide-react'
import { BatchSummary } from '@/components/batch-summary'
import { UndoButton } from '@/components/undo-button'
import { useBatchStore } from '@/stores/batch-store'

export function ActivityPage() {
  const batches = useBatchStore((state) => state.batches)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Actividad</h1>
        <p className="mt-3 text-lg text-muted-foreground md:text-2xl">Los cambios que has aprobado.</p>
      </div>

      {batches.length === 0 && (
        <p className="rounded-xl border bg-card p-8 text-center text-lg">Todavía no has aplicado cambios.</p>
      )}

      <ul className="flex flex-col gap-5">
        {batches.map((batch) => (
          <li key={batch.id} className="rounded-xl border bg-card p-5 md:px-8 md:py-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <BatchSummary batch={batch} />
              <UndoButton batch={batch} />
            </div>
            <ul className="mt-5 divide-y border-t">
              {batch.moves
                .filter((move) => !move.failed)
                .map((move) => (
                  <li key={move.pageId} className="flex flex-wrap items-center gap-x-2 py-3 text-muted-foreground">
                    <span className="mr-2 font-semibold text-foreground">{move.title}</span>
                    {move.from}
                    <ArrowRight className="size-4" aria-label="a" />
                    {move.to}
                  </li>
                ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}
