import { Link, useNavigate } from '@tanstack/react-router'
import { AnalysisError, AnalysisProgress } from '@/components/analysis-state'
import { usePages } from '@/hooks/use-pages'
import { useProposal, useStartProposal } from '@/hooks/use-proposal'
import { ApiError } from '@/lib/api/types'
import { errorMessage } from '@/lib/error-messages'
import { nextScope } from '@/lib/para'
import { Review } from './review'

export function ProposalPage({ proposalId }: { proposalId: string }) {
  const pages = usePages()
  const { data: proposal, error } = useProposal(proposalId)
  const startProposal = useStartProposal()
  const navigate = useNavigate()

  const retry = () =>
    startProposal.mutate(nextScope(pages), {
      onSuccess: ({ id }) => navigate({ to: '/proposals/$proposalId', params: { proposalId: id }, replace: true }),
    })

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <p role="alert">{errorMessage(error)}</p>
        <Link to="/organization" className="underline">
          Ir a Organización
        </Link>
      </div>
    )
  }
  if (!proposal || proposal.status === 'processing') return <AnalysisProgress />
  if (proposal.status === 'failed') {
    const failure = startProposal.error ?? new ApiError(proposal.error!)
    return <AnalysisError message={errorMessage(failure)} onRetry={retry} isRetrying={startProposal.isPending} />
  }
  return <Review proposal={proposal} changes={proposal.changes!} />
}
