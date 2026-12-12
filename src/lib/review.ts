import type { ApprovedChange, Change, Option, Page } from '@/lib/api/types'
import { categoryOfPath, type CategoryCounts } from '@/lib/para'

export interface Decision {
  included: boolean
  destinationId: string
}

/** What the user decided, by change id. */
export type Decisions = Record<string, Decision>

/** Changes whose note is still where the proposal found it. */
export function pendingChanges(changes: Change[], pages: Page[]) {
  const parentIds = new Map(pages.map((page) => [page.id, page.parentId ?? null]))
  return changes.filter((change) => parentIds.get(change.pageId) === change.from.id)
}

export const initialDecisions = (changes: Change[]): Decisions =>
  Object.fromEntries(
    changes.map((change) => [change.id, { included: true, destinationId: change.suggestedDestinationId }]),
  )

export const selectedOption = (change: Change, decisions: Decisions): Option =>
  change.options.find((option) => option.destinationId === decisions[change.id].destinationId)!

export const toApprovedChanges = (changes: Change[], decisions: Decisions): ApprovedChange[] =>
  changes
    .filter((change) => decisions[change.id].included)
    .map((change) => ({ id: change.id, destination: decisions[change.id].destinationId }))

export function countsAfter(current: CategoryCounts, changes: Change[], decisions: Decisions): CategoryCounts {
  const counts = { ...current }
  for (const change of changes) {
    const category = categoryOfPath(selectedOption(change, decisions).path)
    if (decisions[change.id].included && category) counts[category] += 1
  }
  return counts
}
