import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { pagesQuery } from '@/hooks/use-pages'
import { api } from '@/lib/api/client'
import { nextScope } from '@/lib/para'

/** Connects and starts the first analysis, unless every note is already organized. */
export function useConnectNotion() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async () => {
      await api.connectNotion()
      const scope = nextScope(await queryClient.fetchQuery({ ...pagesQuery, staleTime: 0 }))
      return scope.length > 0 ? api.createProposal(scope) : null
    },
    onSuccess: (proposal) =>
      proposal
        ? navigate({ to: '/proposals/$proposalId', params: { proposalId: proposal.id } })
        : navigate({ to: '/organization' }),
  })
}
