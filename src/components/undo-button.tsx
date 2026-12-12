import { Button } from '@/components/ui/button'
import { useUndoChangeSet } from '@/hooks/use-change-sets'
import { ApiError } from '@/lib/api/types'
import { errorMessage } from '@/lib/error-messages'
import type { Batch } from '@/stores/batch-store'

function conflictTitles(error: unknown, batch: Batch) {
  if (!(error instanceof ApiError) || error.code !== 'undo_conflict') return []
  const pageIds = error.details?.pageIds as string[]
  return batch.moves.filter((move) => pageIds.includes(move.pageId)).map((move) => move.title)
}

export function UndoButton({ batch }: { batch: Batch }) {
  const undo = useUndoChangeSet()
  const titles = conflictTitles(undo.error, batch)

  if (batch.undone) return <span className="rounded-lg bg-muted px-4 py-2 font-medium">Deshecho</span>
  if (batch.moves.every((move) => move.failed)) return null

  return (
    <div className="flex max-w-sm flex-col items-end gap-2">
      <Button
        variant="outline"
        className="h-12 border-primary px-9 text-lg font-semibold text-primary hover:text-primary"
        aria-label={`Deshacer ${batch.label}`}
        onClick={() => undo.mutate(batch.id)}
        disabled={undo.isPending}
      >
        {undo.isPending ? 'Deshaciendo' : 'Deshacer'}
      </Button>
      {undo.isError && (
        <div role="alert" className="text-right text-sm text-destructive">
          <p>{errorMessage(undo.error)}</p>
          {titles.length > 0 && <p className="font-semibold">{titles.join(', ')}</p>}
        </div>
      )}
    </div>
  )
}
