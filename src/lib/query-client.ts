import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api/types'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      // An ApiError is an answer of the backend: asking again does not change it
      retry: (failureCount, error) => !(error instanceof ApiError) && failureCount < 3,
    },
  },
})
