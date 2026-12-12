import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { pagesQuery } from '@/hooks/use-pages'
import { api } from '@/lib/api/client'
import { nextScope } from '@/lib/para'
import { useReviewStore } from '@/stores/review-store'

/** Connects and starts the first analysis, unless every note is already organized. */
export function useConnectNotion() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const startReview = useReviewStore((state) => state.start)

  return useMutation({
    mutationFn: async () => {
      await api.connectNotion()
      const scope = nextScope(await queryClient.fetchQuery({ ...pagesQuery, staleTime: 0 }))
      return scope.length > 0 ? api.createProposal(scope) : null
    },
    onSuccess: (proposal) => {
      if (!proposal) return navigate({ to: '/organization' })
      startReview(proposal.id)
      return navigate({ to: '/proposals/$proposalId', params: { proposalId: proposal.id } })
    },
  })
}
