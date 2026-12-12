import { createFileRoute } from '@tanstack/react-router'
import { ProposalPage } from '@/features/proposal'

export const Route = createFileRoute('/_app/proposals/$proposalId')({ component: ProposalRoute })

function ProposalRoute() {
  const { proposalId } = Route.useParams()
  return <ProposalPage key={proposalId} proposalId={proposalId} />
}
