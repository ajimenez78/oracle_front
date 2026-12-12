import { formatMoves, formatTimeAgo } from '@/lib/format'
import type { Batch } from '@/stores/batch-store'

export function BatchSummary({ batch }: { batch: Batch }) {
  const failedTitles = batch.moves.filter((move) => move.failed).map((move) => move.title)

  return (
    <div className="text-muted-foreground">
      <p className="text-lg">
        {batch.label} · {formatMoves(batch.moves.length - failedTitles.length)}
      </p>
      <p>{formatTimeAgo(batch.appliedAt)}</p>
      {failedTitles.length > 0 && <p className="mt-2 text-destructive">No se pudo mover: {failedTitles.join(', ')}</p>}
    </div>
  )
}
