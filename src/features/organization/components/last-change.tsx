import { Link } from '@tanstack/react-router'
import { BatchSummary } from '@/components/batch-summary'
import { UndoButton } from '@/components/undo-button'
import type { Batch } from '@/stores/batch-store'

export function LastChange({ batch }: { batch: Batch }) {
  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5 md:px-8 md:py-6">
        <div>
          <h2 className="mb-2 text-2xl font-bold">Último cambio</h2>
          <BatchSummary batch={batch} />
        </div>
        <UndoButton key={batch.id} batch={batch} />
      </section>
      <p className="text-lg text-muted-foreground">
        Consulta el historial en{' '}
        <Link to="/activity" className="text-foreground underline">
          Actividad
        </Link>
        .
      </p>
    </>
  )
}
