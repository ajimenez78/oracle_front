import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import { api } from '@/lib/api/client'
import type { Page } from '@/lib/api/types'

async function fetchAllPages() {
  const pages: Page[] = []
  let cursor: string | undefined
  do {
    const result = await api.listPages(cursor)
    pages.push(...result.pages)
    cursor = result.nextCursor ?? undefined
  } while (cursor)
  return pages
}

export const pagesQuery = queryOptions({ queryKey: ['pages'], queryFn: fetchAllPages })

/** Only inside `_app` routes: their loader makes sure the pages are there. */
export const usePages = () => useSuspenseQuery(pagesQuery).data
