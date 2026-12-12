import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api/client'
import { useReviewStore } from '@/stores/review-store'

const POLL_INTERVAL_MS = 1000

export const useProposal = (id?: string) =>
  useQuery({
    queryKey: ['proposals', id],
    queryFn: () => api.getProposal(id!),
    enabled: !!id,
    refetchInterval: (query) => (query.state.data?.status === 'processing' ? POLL_INTERVAL_MS : false),
  })

export function useStartProposal() {
  const startReview = useReviewStore((state) => state.start)

  return useMutation({
    mutationFn: (scope: string[]) => api.createProposal(scope),
    onSuccess: ({ id }) => startReview(id),
  })
}
