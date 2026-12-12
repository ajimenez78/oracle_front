import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ParaCards } from '@/components/para-cards'
import { useApplyProposal } from '@/hooks/use-change-sets'
import { usePages } from '@/hooks/use-pages'
import type { Change, Proposal } from '@/lib/api/types'
import { errorMessage } from '@/lib/error-messages'
import { summarizePages } from '@/lib/para'
import { countsAfter, initialDecisions, toApprovedChanges, type Decision } from '@/lib/review'
import { cn } from '@/lib/utils'
import { ApplyBar } from './apply-bar'
import { ChangeList } from './change-list'
import { DoubtCard } from './doubt-card'

interface ReviewProps {
  proposal: Proposal
  changes: Change[]
}

export function Review({ proposal, changes }: ReviewProps) {
  const [decisions, setDecisions] = useState(() => initialDecisions(changes))
  const [isEditing, setIsEditing] = useState(false)
  const { counts } = summarizePages(usePages())
  const applyProposal = useApplyProposal()
  const navigate = useNavigate()

  const approved = toApprovedChanges(changes, decisions)
  const doubts = changes.filter((change) => change.options.length > 1)

  const decide = (changeId: string, decision: Partial<Decision>) =>
    setDecisions((current) => ({ ...current, [changeId]: { ...current[changeId], ...decision } }))

  const apply = () =>
    applyProposal.mutate(
      { proposal, approved, label: 'Organización inicial' },
      { onSuccess: () => navigate({ to: '/organization', replace: true }) },
    )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Revisa la propuesta</h1>
          <p className="mt-2 text-lg text-muted-foreground md:text-2xl">
            La IA propone este orden. Tú decides antes de cambiar nada.
          </p>
        </div>
        <span className="rounded-lg border bg-secondary px-5 py-2 font-semibold text-secondary-foreground">
          Sin cambios en Notion
        </span>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Estructura sugerida · PARA</h2>
        <ParaCards counts={countsAfter(counts, changes, decisions)} variant="row" />
      </section>

      <div className={cn('grid gap-4', doubts.length > 0 && 'lg:grid-cols-[5fr_3fr]')}>
        <ChangeList changes={changes} decisions={decisions} isEditing={isEditing} onDecide={decide} />
        {doubts.length > 0 && <DoubtCard doubts={doubts} decisions={decisions} onDecide={decide} />}
      </div>

      {applyProposal.isError && (
        <p role="alert" className="text-destructive">
          {errorMessage(applyProposal.error)}
        </p>
      )}
      <ApplyBar
        approvedCount={approved.length}
        isApplying={applyProposal.isPending}
        isEditing={isEditing}
        onToggleEdit={() => setIsEditing(!isEditing)}
        onApply={apply}
      />
    </div>
  )
}
