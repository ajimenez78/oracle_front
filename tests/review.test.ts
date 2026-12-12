import { expect, test } from 'bun:test'
import { ApiError } from '@/lib/api/types'
import { errorMessage } from '@/lib/error-messages'
import { summarizePages } from '@/lib/para'
import { countsAfter, initialDecisions, pendingChanges, selectedOption, toApprovedChanges } from '@/lib/review'
import { allPages, connected, readyProposal } from './helpers'

async function firstReview() {
  const api = await connected()
  const { counts } = summarizePages(await allPages(api))
  const { changes } = await readyProposal(api)
  const changeOf = (pageId: string) => changes.find((change) => change.pageId === pageId)!
  return { counts, changes, changeOf, decisions: initialDecisions(changes) }
}

test('starts with every change included in its suggested destination', async () => {
  const { counts, changes, decisions } = await firstReview()
  expect(toApprovedChanges(changes, decisions)).toEqual(
    changes.map((change) => ({ id: change.id, destination: change.suggestedDestinationId })),
  )
  expect(countsAfter(counts, changes, decisions)).toEqual({ projects: 4, areas: 5, resources: 7, archives: 2 })
})

test('counts follow the chosen destination', async () => {
  const { counts, changes, changeOf, decisions } = await firstReview()
  const english = changeOf('note-english')
  decisions[english.id] = { included: true, destinationId: 'folder-exam' }
  expect(selectedOption(english, decisions).path).toBe('Proyectos / Examen')
  expect(countsAfter(counts, changes, decisions)).toEqual({ projects: 5, areas: 4, resources: 7, archives: 2 })
})

test('excluded changes are neither counted nor approved', async () => {
  const { counts, changes, changeOf, decisions } = await firstReview()
  decisions[changeOf('note-launch').id].included = false
  expect(countsAfter(counts, changes, decisions).projects).toBe(3)
  expect(toApprovedChanges(changes, decisions)).toHaveLength(7)
})

test('excluding everything approves nothing', async () => {
  const { changes, decisions } = await firstReview()
  for (const decision of Object.values(decisions)) decision.included = false
  expect(toApprovedChanges(changes, decisions)).toEqual([])
})

test('explains errors by code', () => {
  const conflict = new ApiError({ code: 'undo_conflict', message: 'internal text' })
  expect(errorMessage(conflict)).toBe('No se ha deshecho nada: algunas notas se movieron después.')
  expect(errorMessage(new Error('internal text'))).toBe('Algo ha fallado. Inténtalo de nuevo.')
})

test('changes whose note was already moved are no longer pending', async () => {
  const api = await connected()
  const outdated = await readyProposal(api)
  const other = await readyProposal(api, ['note-launch'])
  expect(pendingChanges(outdated.changes, await allPages(api))).toHaveLength(8)

  await api.applyProposal(other.id, toApprovedChanges(other.changes, initialDecisions(other.changes)))
  const pending = pendingChanges(outdated.changes, await allPages(api))
  expect(pending).toHaveLength(7)
  expect(pending.map((change) => change.pageId)).not.toContain('note-launch')
})
