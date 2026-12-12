import { X } from 'lucide-react'
import { AnalysisError, AnalysisProgress } from '@/components/analysis-state'
import { Button } from '@/components/ui/button'
import { useProposal, useStartProposal } from '@/hooks/use-proposal'
import { ApiError, type Page } from '@/lib/api/types'
import { errorMessage } from '@/lib/error-messages'
import { formatNotes } from '@/lib/format'
import { nextScope } from '@/lib/para'
import { pendingChanges } from '@/lib/review'
import { useReviewStore } from '@/stores/review-store'
import { Suggestions } from './suggestions'

interface UnorganizedPanelProps {
  pages: Page[]
  title: string
  isOpen: boolean
  onClose: () => void
}

export function UnorganizedPanel({ pages, title, isOpen, onClose }: UnorganizedPanelProps) {
  const proposalId = useReviewStore((state) => state.activeProposalId)
  const { data: proposal, error: proposalError } = useProposal(proposalId)
  const startProposal = useStartProposal()
  const scope = nextScope(pages)

  const analyze = () => startProposal.mutate(scope)

  const renderContent = () => {
    const failure = startProposal.error ?? proposalError ?? (proposal?.error && new ApiError(proposal.error))
    if (failure) {
      return <AnalysisError message={errorMessage(failure)} onRetry={analyze} isRetrying={startProposal.isPending} />
    }
    if (startProposal.isPending || (proposalId && proposal?.status !== 'ready')) return <AnalysisProgress />
    if (proposal && pendingChanges(proposal.changes!, pages).length > 0) {
      return <Suggestions key={proposal.id} proposal={proposal} pages={pages} />
    }
    return (
      <Button className="h-14 w-full rounded-xl text-xl" onClick={analyze}>
        Analizar {formatNotes(scope.length)}
      </Button>
    )
  }

  return (
    <aside hidden={!isOpen} aria-label={title} className="self-start rounded-xl border bg-card p-5 shadow-sm md:p-8">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
          <p className="mt-1 text-lg text-muted-foreground">La IA sugiere dónde integrarlas.</p>
        </div>
        <Button variant="ghost" size="icon-lg" aria-label="Cerrar panel" onClick={onClose}>
          <X className="size-6" />
        </Button>
      </div>
      {renderContent()}
    </aside>
  )
}
