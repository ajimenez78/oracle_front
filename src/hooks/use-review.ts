import { useState } from 'react'
import type { Change, Page } from '@/lib/api/types'
import { initialDecisions, pendingChanges, toApprovedChanges, type Decision } from '@/lib/review'
import { useReviewStore } from '@/stores/review-store'

/** State of a review. The changes are fixed on entering, so they do not vanish while they are being applied. */
export function useReview(proposalId: string, allChanges: Change[], pages: Page[]) {
  const [changes] = useState(() => pendingChanges(allChanges, pages))
  const stored = useReviewStore((state) => state.decisions[proposalId])
  const storeDecision = useReviewStore((state) => state.decide)
  const decisions = { ...initialDecisions(changes), ...stored }

  const decide = (changeId: string, decision: Partial<Decision>) =>
    storeDecision(proposalId, changeId, { ...decisions[changeId], ...decision })

  return { changes, decisions, decide, approved: toApprovedChanges(changes, decisions) }
}
