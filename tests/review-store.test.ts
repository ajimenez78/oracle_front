import { beforeEach, expect, test } from 'bun:test'
import { useReviewStore } from '@/stores/review-store'

const state = () => useReviewStore.getState()
const excluded = { included: false, destinationId: 'folder-oracle' }

beforeEach(() => useReviewStore.setState({ activeProposalId: undefined, decisions: {} }))

test('keeps the decisions of each proposal', () => {
  state().decide('first', 'change-1', excluded)
  state().decide('second', 'change-2', excluded)
  state().decide('first', 'change-3', excluded)
  expect(state().decisions).toEqual({
    first: { 'change-1': excluded, 'change-3': excluded },
    second: { 'change-2': excluded },
  })
})

test('finishing the active proposal forgets it', () => {
  state().start('first')
  expect(state().activeProposalId).toBe('first')
  state().finish('first')
  expect(state().activeProposalId).toBeUndefined()
})

test('finishing another proposal keeps the active one', () => {
  state().start('second')
  state().finish('first')
  expect(state().activeProposalId).toBe('second')
})
