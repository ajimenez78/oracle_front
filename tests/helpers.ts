import { expect } from 'bun:test'
import { ApiError, type ErrorCode, type OracleApi, type Page } from '@/lib/api/types'
import { createMockServer, type MockServerOptions } from '@/lib/api/mock-server'

export const FIRST_NOTES = [
  'note-launch',
  'note-english',
  'note-book',
  'note-marathon',
  'note-checkup',
  'note-shortcuts',
  'note-bread',
  'note-moving',
]

export async function connected(options?: MockServerOptions) {
  const api = createMockServer(options)
  await api.connectNotion()
  return api
}

export async function allPages(api: OracleApi) {
  const pages: Page[] = []
  let cursor: string | undefined
  do {
    const result = await api.listPages(cursor)
    pages.push(...result.pages)
    cursor = result.nextCursor ?? undefined
  } while (cursor)
  return pages
}

export async function parentOf(api: OracleApi, pageId: string) {
  return (await allPages(api)).find((page) => page.id === pageId)?.parentId
}

export async function readyProposal(api: OracleApi, scope = FIRST_NOTES) {
  const { id } = await api.createProposal(scope)
  const proposal = await api.getProposal(id)
  return { ...proposal, changes: proposal.changes! }
}

export async function rejectsWith(promise: Promise<unknown>, code: ErrorCode) {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  )
  expect(error).toBeInstanceOf(ApiError)
  expect((error as ApiError).code).toBe(code)
  return error as ApiError
}
