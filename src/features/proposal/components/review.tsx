import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ParaCards } from '@/components/para-cards'
import { useApplyProposal } from '@/hooks/use-change-sets'
import { usePages } from '@/hooks/use-pages'
import { useReview } from '@/hooks/use-review'
import type { Proposal } from '@/lib/api/types'
import { errorMessage } from '@/lib/error-messages'
import { summarizePages } from '@/lib/para'
import { countsAfter } from '@/lib/review'
import { cn } from '@/lib/utils'
import { ApplyBar } from './apply-bar'
import { ChangeList } from './change-list'
import { DoubtCard } from './doubt-card'

export function Review({ proposal }: { proposal: Proposal }) {
  const pages = usePages()
  const { changes, decisions, decide, approved } = useReview(proposal.id, proposal.changes!, pages)
  const [counts] = useState(() => summarizePages(pages).counts)
  const [isEditing, setIsEditing] = useState(false)
  const applyProposal = useApplyProposal()
  const navigate = useNavigate()

  const doubts = changes.filter((change) => change.options.length > 1)

  const apply = () =>
    applyProposal.mutate(
      { proposal, approved },
      { onSuccess: () => navigate({ to: '/organization', replace: true }) },
    )

  if (changes.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center text-lg">
        <p>Estas notas ya se han movido. La propuesta no está al día.</p>
        <Link to="/organization" className="underline">
          Ir a Organización
        </Link>
      </div>
    )
  }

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
        isApplying={applyProposal.isPending || applyProposal.isSuccess}
        isEditing={isEditing}
        onToggleEdit={() => setIsEditing(!isEditing)}
        onApply={apply}
      />
    </div>
  )
}
