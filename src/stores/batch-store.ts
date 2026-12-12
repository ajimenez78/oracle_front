import { create } from 'zustand'
import type { ApplyProposalResponse, ApprovedChange, Proposal } from '@/lib/api/types'

export interface BatchMove {
  pageId: string
  title: string
  from: string
  to: string
  failed: boolean
}

export interface Batch {
  id: string
  label: string
  appliedAt: Date
  undone: boolean
  moves: BatchMove[]
}

export const hasAppliedMoves = (batch: Batch) => !batch.undone && batch.moves.some((move) => !move.failed)

export function buildBatch(
  proposal: Proposal,
  approved: ApprovedChange[],
  response: ApplyProposalResponse,
  label: string,
): Batch {
  const moves = approved.map(({ id, destination }): BatchMove => {
    const change = proposal.changes!.find((item) => item.id === id)!
    return {
      pageId: change.pageId,
      title: change.title,
      from: change.from.path,
      to: change.options.find((option) => option.destinationId === destination)!.path,
      failed: response.results?.find((result) => result.id === id)?.status === 'failed',
    }
  })
  return { id: response.changeSetId, label, appliedAt: new Date(), undone: false, moves }
}

interface BatchState {
  batches: Batch[]
  addBatch: (batch: Batch) => void
  markUndone: (id: string) => void
}

/** Applied batches, newest first. Kept here because the API has no endpoint to list them. */
export const useBatchStore = create<BatchState>()((set) => ({
  batches: [],
  addBatch: (batch) => set(({ batches }) => ({ batches: [batch, ...batches] })),
  markUndone: (id) =>
    set(({ batches }) => ({
      batches: batches.map((batch) => (batch.id === id ? { ...batch, undone: true } : batch)),
    })),
}))
