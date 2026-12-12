import { useMutation, useQueryClient } from '@tanstack/react-query'
import { pagesQuery } from '@/hooks/use-pages'
import { api } from '@/lib/api/client'
import type { ApprovedChange, Proposal } from '@/lib/api/types'
import { buildBatch, useBatchStore } from '@/stores/batch-store'

interface ApplyInput {
  proposal: Proposal
  approved: ApprovedChange[]
  label: string
}

export function useApplyProposal() {
  const queryClient = useQueryClient()
  const addBatch = useBatchStore((state) => state.addBatch)

  return useMutation({
    mutationFn: ({ proposal, approved }: ApplyInput) => api.applyProposal(proposal.id, approved),
    onSuccess: (response, { proposal, approved, label }) => {
      addBatch(buildBatch(proposal, approved, response, label))
      return queryClient.invalidateQueries(pagesQuery)
    },
  })
}
