import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api/client'

const POLL_INTERVAL_MS = 1000

export const useProposal = (id?: string) =>
  useQuery({
    queryKey: ['proposals', id],
    queryFn: () => api.getProposal(id!),
    enabled: !!id,
    refetchInterval: (query) => (query.state.data?.status === 'processing' ? POLL_INTERVAL_MS : false),
  })

export const useStartProposal = () => useMutation({ mutationFn: (scope: string[]) => api.createProposal(scope) })
