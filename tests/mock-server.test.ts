import { expect, test } from 'bun:test'
import type { ApprovedChange, Change } from '@/lib/api/types'
import { createMockServer } from '@/lib/api/mock-server'
import { allPages, connected, FIRST_NOTES, parentOf, readyProposal, rejectsWith } from './helpers'

const approve = (changes: Change[], pageId: string, destination?: string): ApprovedChange => {
  const change = changes.find((item) => item.pageId === pageId)!
  return { id: change.id, destination: destination ?? change.suggestedDestinationId }
}

test('requires connecting first', async () => {
  await rejectsWith(createMockServer().listPages(), 'unauthorized')
})

test('paginates pages', async () => {
  const api = await connected()
  const first = await api.listPages()
  expect(first.pages).toHaveLength(20)
  const last = await api.listPages(first.nextCursor!)
  expect(last.nextCursor).toBeNull()
  expect(first.pages.length + last.pages.length).toBe(34)
})

test('rejects invalid scopes', async () => {
  const api = await connected()
  await rejectsWith(api.createProposal([]), 'invalid_request')
  await rejectsWith(api.createProposal(Array.from({ length: 51 }, (_, i) => `note-${i}`)), 'invalid_request')
  await rejectsWith(api.createProposal(['unknown']), 'invalid_request')
  await rejectsWith(api.createProposal(['note-book', 'note-book']), 'invalid_request')
})

test('is processing until the analysis ends', async () => {
  const api = await connected({ analysisMs: 50 })
  const { id, status } = await api.createProposal(FIRST_NOTES)
  expect(status).toBe('processing')
  const processing = await api.getProposal(id)
  expect(processing.status).toBe('processing')
  expect(processing.changes).toBeUndefined()

  await Bun.sleep(60)
  const ready = await api.getProposal(id)
  expect(ready.status).toBe('ready')
  expect(ready.changes?.map((change) => change.pageId)).toEqual(FIRST_NOTES)
})

test('reports a failed analysis once', async () => {
  const api = await connected({ failFirstAnalysis: true })
  const failed = await api.getProposal((await api.createProposal(FIRST_NOTES)).id)
  expect(failed.status).toBe('failed')
  expect(failed.error?.code).toBe('analysis_failed')
  expect((await readyProposal(api)).status).toBe('ready')
})

test('rejects applying before ready', async () => {
  const api = await connected({ analysisMs: 1000 })
  const { id } = await api.createProposal(FIRST_NOTES)
  await rejectsWith(api.applyProposal(id, [{ id: 'any', destination: 'any' }]), 'proposal_not_ready')
})

test('moves only approved changes', async () => {
  const api = await connected()
  const before = await allPages(api)
  const { id, changes } = await readyProposal(api)
  const result = await api.applyProposal(id, [approve(changes, 'note-launch')])
  expect(result).toMatchObject({ applied: 1, failed: 0 })

  const after = await allPages(api)
  const moved = before.filter((page) => after.find((other) => other.id === page.id)?.parentId !== page.parentId)
  expect(moved.map((page) => page.id)).toEqual(['note-launch'])
  expect(await parentOf(api, 'note-launch')).toBe(changes[0].suggestedDestinationId)
})

test('rejects a destination outside the options and moves nothing', async () => {
  const api = await connected()
  const { id, changes } = await readyProposal(api)
  const original = await parentOf(api, 'note-launch')
  const approved = [approve(changes, 'note-launch'), approve(changes, 'note-bread', 'folder-home')]
  await rejectsWith(api.applyProposal(id, approved), 'invalid_destination')
  expect(await parentOf(api, 'note-launch')).toBe(original)
})

test('rejects empty, unknown and repeated changes', async () => {
  const api = await connected()
  const { id, changes } = await readyProposal(api)
  const launch = approve(changes, 'note-launch')
  await rejectsWith(api.applyProposal(id, []), 'invalid_request')
  await rejectsWith(api.applyProposal(id, [{ id: 'unknown', destination: 'any' }]), 'invalid_request')
  await rejectsWith(api.applyProposal(id, [launch, launch]), 'invalid_request')
})

test('rejects applying a change twice', async () => {
  const api = await connected()
  const { id, changes } = await readyProposal(api)
  await api.applyProposal(id, [approve(changes, 'note-english')])
  const parent = await parentOf(api, 'note-english')
  await rejectsWith(api.applyProposal(id, [approve(changes, 'note-english', 'folder-exam')]), 'change_already_applied')
  expect(await parentOf(api, 'note-english')).toBe(parent)
})

test('keeps going when a move fails', async () => {
  const api = await connected()
  const { id, changes } = await readyProposal(api)
  const book = approve(changes, 'note-book', 'folder-library')
  const result = await api.applyProposal(id, [book, approve(changes, 'note-launch')])
  expect(result).toMatchObject({ applied: 1, failed: 1 })
  expect(result.results?.find((item) => item.id === book.id)).toMatchObject({
    status: 'failed',
    error: { code: 'unsupported_move' },
  })
})

test('adds two notes after the first apply', async () => {
  const api = await connected()
  const { id, changes } = await readyProposal(api)
  await api.applyProposal(id, [approve(changes, 'note-launch')])
  expect(await allPages(api)).toHaveLength(36)
  await api.applyProposal(id, [approve(changes, 'note-bread')])
  expect(await allPages(api)).toHaveLength(36)
})

test('undo restores the original parents', async () => {
  const api = await connected()
  const original = await parentOf(api, 'note-launch')
  const { id, changes } = await readyProposal(api)
  const { changeSetId } = await api.applyProposal(id, [approve(changes, 'note-launch')])
  expect(await api.undoChangeSet(changeSetId)).toEqual({ status: 'undone' })
  expect(await parentOf(api, 'note-launch')).toBe(original)
  await rejectsWith(api.undoChangeSet(changeSetId), 'already_undone')
})

test('undo with a moved page changes nothing', async () => {
  const api = await connected()
  const first = await readyProposal(api)
  await api.applyProposal(first.id, [approve(first.changes, 'note-launch')])

  const second = await readyProposal(api, ['note-routine', 'note-ideas'])
  const routine = approve(second.changes, 'note-routine')
  const { changeSetId } = await api.applyProposal(second.id, [
    routine,
    approve(second.changes, 'note-ideas', 'folder-marketing'),
  ])
  const error = await rejectsWith(api.undoChangeSet(changeSetId), 'undo_conflict')
  expect(error.details).toEqual({ pageIds: ['note-ideas'] })
  expect(await parentOf(api, 'note-routine')).toBe(routine.destination)
})

test('unknown ids are not found', async () => {
  const api = await connected()
  await rejectsWith(api.getProposal('unknown'), 'not_found')
  await rejectsWith(api.applyProposal('unknown', [{ id: 'any', destination: 'any' }]), 'not_found')
  await rejectsWith(api.undoChangeSet('unknown'), 'not_found')
})
