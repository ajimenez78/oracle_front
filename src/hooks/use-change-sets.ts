import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { pagesQuery } from '@/hooks/use-pages'
import { api } from '@/lib/api/client'
import type { ApprovedChange, Proposal } from '@/lib/api/types'
import { buildBatch, useBatchStore } from '@/stores/batch-store'
import { useReviewStore } from '@/stores/review-store'

/** Also when no screen is using the pages, so the next one does not show old counts. */
const refetchPages = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: pagesQuery.queryKey, refetchType: 'all' })

interface ApplyInput {
  proposal: Proposal
  approved: ApprovedChange[]
}

export function useApplyProposal() {
  const queryClient = useQueryClient()
  const { batches, addBatch } = useBatchStore()
  const finishReview = useReviewStore((state) => state.finish)
  const label = batches.length === 0 ? 'Organización inicial' : 'Integración de notas'

  return useMutation({
    mutationFn: ({ proposal, approved }: ApplyInput) => api.applyProposal(proposal.id, approved),
    onSuccess: async (response, { proposal, approved }) => {
      await refetchPages(queryClient)
      addBatch(buildBatch(proposal, approved, response, label))
      finishReview(proposal.id)
    },
  })
}

export function useUndoChangeSet() {
  const queryClient = useQueryClient()
  const markUndone = useBatchStore((state) => state.markUndone)

  return useMutation({
    mutationFn: (batchId: string) => api.undoChangeSet(batchId),
    onSuccess: async (_, batchId) => {
      await refetchPages(queryClient)
      markUndone(batchId)
    },
  })
}
