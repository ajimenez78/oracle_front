import { Button } from '@/components/ui/button'
import { useApplyProposal } from '@/hooks/use-change-sets'
import { useReview } from '@/hooks/use-review'
import type { Page, Proposal } from '@/lib/api/types'
import { errorMessage } from '@/lib/error-messages'
import { formatNotes } from '@/lib/format'
import { NoteCard } from './note-card'

interface SuggestionsProps {
  proposal: Proposal
  pages: Page[]
}

export function Suggestions({ proposal, pages }: SuggestionsProps) {
  const { changes, decisions, decide, approved } = useReview(proposal.id, proposal.changes!, pages)
  const applyProposal = useApplyProposal()

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {changes.map((change) => (
          <NoteCard
            key={change.id}
            change={change}
            url={pages.find((page) => page.id === change.pageId)?.url}
            decisions={decisions}
            onDecide={decide}
          />
        ))}
      </ul>
      <p className="text-muted-foreground">Revisa o cambia los destinos antes de moverlas.</p>
      {applyProposal.isError && (
        <p role="alert" className="text-destructive">
          {errorMessage(applyProposal.error)}
        </p>
      )}
      <Button
        className="h-14 w-full rounded-xl text-xl"
        onClick={() => applyProposal.mutate({ proposal, approved })}
        disabled={approved.length === 0 || applyProposal.isPending}
      >
        {applyProposal.isPending ? 'Integrando' : `Integrar ${formatNotes(approved.length)}`}
      </Button>
      <p className="text-muted-foreground">Después podrás deshacer esta integración.</p>
    </div>
  )
}
