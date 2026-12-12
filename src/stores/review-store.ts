import { create } from 'zustand'
import type { Decision, Decisions } from '@/lib/review'

interface ReviewState {
  /** Last proposal started and not applied yet. Review and the side panel share it. */
  activeProposalId?: string
  /** Only what the user changed, by proposal id, so it survives leaving the screen. */
  decisions: Record<string, Decisions>
  start: (proposalId: string) => void
  finish: (proposalId: string) => void
  decide: (proposalId: string, changeId: string, decision: Decision) => void
}

export const useReviewStore = create<ReviewState>()((set) => ({
  activeProposalId: undefined,
  decisions: {},
  start: (proposalId) => set({ activeProposalId: proposalId }),
  finish: (proposalId) =>
    set(({ activeProposalId }) => (activeProposalId === proposalId ? { activeProposalId: undefined } : {})),
  decide: (proposalId, changeId, decision) =>
    set(({ decisions }) => ({
      decisions: { ...decisions, [proposalId]: { ...decisions[proposalId], [changeId]: decision } },
    })),
}))
