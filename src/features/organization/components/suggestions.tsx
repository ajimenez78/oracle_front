import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useApplyProposal } from '@/hooks/use-change-sets'
import type { Change, Page, Proposal } from '@/lib/api/types'
import { errorMessage } from '@/lib/error-messages'
import { formatNotes } from '@/lib/format'
import { initialDecisions, toApprovedChanges, type Decision } from '@/lib/review'
import { NoteCard } from './note-card'

interface SuggestionsProps {
  proposal: Proposal
  changes: Change[]
  pages: Page[]
  onApplied: () => void
}

export function Suggestions({ proposal, changes, pages, onApplied }: SuggestionsProps) {
  const [decisions, setDecisions] = useState(() => initialDecisions(changes))
  const applyProposal = useApplyProposal()
  const approved = toApprovedChanges(changes, decisions)

  const decide = (changeId: string, decision: Partial<Decision>) =>
    setDecisions((current) => ({ ...current, [changeId]: { ...current[changeId], ...decision } }))

  const integrate = () =>
    applyProposal.mutate({ proposal, approved, label: 'Integración de notas' }, { onSuccess: onApplied })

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
        onClick={integrate}
        disabled={approved.length === 0 || applyProposal.isPending}
      >
        {applyProposal.isPending ? 'Integrando' : `Integrar ${formatNotes(approved.length)}`}
      </Button>
      <p className="text-muted-foreground">Después podrás deshacer esta integración.</p>
    </div>
  )
}
