import { beforeEach, expect, test } from 'bun:test'
import { buildBatch, hasAppliedMoves, useBatchStore, type Batch } from '@/stores/batch-store'
import { connected, readyProposal } from './helpers'

const batch = (id: string): Batch => ({ id, label: id, appliedAt: new Date(), undone: false, moves: [] })

beforeEach(() => useBatchStore.setState({ batches: [] }))

test('a batch describes its moves and which ones failed', async () => {
  const api = await connected()
  const proposal = await readyProposal(api, ['note-launch', 'note-book', 'note-bread'])
  const approved = [
    { id: proposal.changes[0].id, destination: 'folder-oracle' },
    { id: proposal.changes[1].id, destination: 'folder-library' },
  ]
  const response = await api.applyProposal(proposal.id, approved)

  const result = buildBatch(proposal, approved, response, 'Organización inicial')
  expect(result).toMatchObject({ id: response.changeSetId, label: 'Organización inicial', undone: false })
  expect(result.moves).toEqual([
    {
      pageId: 'note-launch',
      title: 'Plan de lanzamiento',
      from: 'Notas / Trabajo',
      to: 'Proyectos / Oracle',
      failed: false,
    },
    {
      pageId: 'note-book',
      title: 'Resumen de un libro',
      from: 'Notas / Lecturas',
      to: 'Recursos / Biblioteca',
      failed: true,
    },
  ])
})

test('keeps the newest batch first', () => {
  useBatchStore.getState().addBatch(batch('first'))
  useBatchStore.getState().addBatch(batch('second'))
  expect(useBatchStore.getState().batches.map(({ id }) => id)).toEqual(['second', 'first'])
})

test('marks only one batch as undone', () => {
  useBatchStore.setState({ batches: [batch('second'), batch('first')] })
  useBatchStore.getState().markUndone('first')
  expect(useBatchStore.getState().batches.map(({ undone }) => undone)).toEqual([false, true])
})

test('a batch has applied moves unless it was undone or everything failed', () => {
  const move = { pageId: 'note', title: 'Nota', from: 'Notas', to: 'Recursos', failed: false }
  const failedMove = { ...move, failed: true }
  expect(hasAppliedMoves({ ...batch('a'), moves: [move, failedMove] })).toBe(true)
  expect(hasAppliedMoves({ ...batch('b'), moves: [failedMove] })).toBe(false)
  expect(hasAppliedMoves({ ...batch('c'), moves: [move], undone: true })).toBe(false)
})
