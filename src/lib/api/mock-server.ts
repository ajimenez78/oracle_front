import {
  CONFLICT_DESTINATION_ID,
  CONFLICT_PARENT_ID,
  INITIAL_PAGES,
  LATER_PAGES,
  PATHS,
  SUGGESTIONS,
  UNSUPPORTED_DESTINATION_ID,
} from './mock-data'
import {
  ApiError,
  type ApprovedChange,
  type Change,
  type ChangeResult,
  type ErrorCode,
  type OracleApi,
  type Page,
} from './types'

export interface MockServerOptions {
  delayMs?: number
  analysisMs?: number
  failFirstAnalysis?: boolean
}

interface StoredProposal {
  changes: Change[]
  readyAt: number
  failed: boolean
  appliedChangeIds: Set<string>
}

interface Move {
  pageId: string
  originalParentId: string | null
  destinationId: string
}

interface ChangeSet {
  moves: Move[]
  undone: boolean
}

const PAGE_SIZE = 20
const MAX_SCOPE = 50

const fail = (code: ErrorCode, message: string, details?: Record<string, unknown>): never => {
  throw new ApiError({ code, message, details })
}

const hasRepeated = (ids: string[]) => new Set(ids).size !== ids.length

/** In-memory backend that follows the contract. Its state is lost on reload. */
export function createMockServer(options: MockServerOptions = {}): OracleApi {
  const { delayMs = 0, analysisMs = 0, failFirstAnalysis = false } = options

  const pages = new Map<string, Page>(INITIAL_PAGES.map((page) => [page.id, { ...page }]))
  const proposals = new Map<string, StoredProposal>()
  const changeSets = new Map<string, ChangeSet>()
  let connected = false

  const respond = () => new Promise((resolve) => setTimeout(resolve, delayMs))

  const request = async () => {
    await respond()
    if (!connected) fail('unauthorized', 'Sign in with Notion first.')
  }

  const findProposal = (id: string) => proposals.get(id) ?? fail('not_found', `Proposal ${id} not found.`)

  const buildChange = (pageId: string): Change => {
    const { title, parentId = null } = pages.get(pageId)!
    const suggestions = SUGGESTIONS[pageId]
    return {
      id: crypto.randomUUID(),
      pageId,
      title,
      from: { id: parentId, path: parentId ? PATHS[parentId] : '' },
      options: suggestions,
      suggestedDestinationId: suggestions[0].destinationId,
    }
  }

  const validateApproved = (proposal: StoredProposal, approved: ApprovedChange[]) => {
    if (approved.length === 0 || hasRepeated(approved.map(({ id }) => id))) {
      fail('invalid_request', 'Approved changes must not be empty or repeated.')
    }
    for (const { id, destination } of approved) {
      const change =
        proposal.changes.find((item) => item.id === id) ?? fail('invalid_request', `Unknown change ${id}.`)
      if (!change.options.some((item) => item.destinationId === destination)) {
        fail('invalid_destination', `Destination ${destination} is not an option of change ${id}.`)
      }
      if (proposal.appliedChangeIds.has(id)) fail('change_already_applied', `Change ${id} was already applied.`)
    }
  }

  const movePage = (pageId: string, destinationId: string): Move => {
    const page = pages.get(pageId)!
    const move = { pageId, originalParentId: page.parentId ?? null, destinationId }
    page.parentId = destinationId === CONFLICT_DESTINATION_ID ? CONFLICT_PARENT_ID : destinationId
    return move
  }

  const addLaterPages = () => {
    for (const page of LATER_PAGES) {
      if (!pages.has(page.id)) pages.set(page.id, { ...page })
    }
  }

  return {
    async connectNotion() {
      await respond()
      connected = true
    },

    async listPages(cursor = '0') {
      await request()
      const start = Number(cursor)
      const end = start + PAGE_SIZE
      return {
        pages: structuredClone([...pages.values()].slice(start, end)),
        nextCursor: end < pages.size ? String(end) : null,
      }
    },

    async createProposal(scope) {
      await request()
      const isMovable = (id: string) => pages.has(id) && id in SUGGESTIONS
      if (scope.length === 0 || scope.length > MAX_SCOPE || hasRepeated(scope) || !scope.every(isMovable)) {
        fail('invalid_request', `The scope must have 1 to ${MAX_SCOPE} different pages that can be moved.`)
      }
      const id = crypto.randomUUID()
      proposals.set(id, {
        changes: scope.map(buildChange),
        readyAt: Date.now() + analysisMs,
        failed: failFirstAnalysis && proposals.size === 0,
        appliedChangeIds: new Set(),
      })
      return { id, status: 'processing' }
    },

    async getProposal(id) {
      await request()
      const proposal = findProposal(id)
      if (Date.now() < proposal.readyAt) return { id, status: 'processing' }
      if (proposal.failed) {
        return { id, status: 'failed', error: { code: 'analysis_failed', message: 'The analysis failed.' } }
      }
      return { id, status: 'ready', changes: structuredClone(proposal.changes) }
    },

    async applyProposal(id, approved) {
      await request()
      const proposal = findProposal(id)
      if (proposal.failed || Date.now() < proposal.readyAt) {
        fail('proposal_not_ready', `Proposal ${id} is not ready.`)
      }
      validateApproved(proposal, approved)

      const moves: Move[] = []
      const results = approved.map(({ id: changeId, destination }): ChangeResult => {
        if (destination === UNSUPPORTED_DESTINATION_ID) {
          const error = { code: 'unsupported_move', message: 'Notion does not allow this move.' } as const
          return { id: changeId, status: 'failed', error }
        }
        const { pageId } = proposal.changes.find((change) => change.id === changeId)!
        moves.push(movePage(pageId, destination))
        proposal.appliedChangeIds.add(changeId)
        return { id: changeId, status: 'applied' }
      })
      addLaterPages()

      const changeSetId = crypto.randomUUID()
      changeSets.set(changeSetId, { moves, undone: false })
      return { changeSetId, applied: moves.length, failed: approved.length - moves.length, results }
    },

    async undoChangeSet(id) {
      await request()
      const changeSet = changeSets.get(id) ?? fail('not_found', `Change set ${id} not found.`)
      if (changeSet.undone) fail('already_undone', `Change set ${id} was already undone.`)

      const pageIds = changeSet.moves
        .filter((move) => pages.get(move.pageId)!.parentId !== move.destinationId)
        .map((move) => move.pageId)
      if (pageIds.length > 0) {
        fail('undo_conflict', 'Some pages were moved after the batch was applied.', { pageIds })
      }

      for (const move of changeSet.moves) pages.get(move.pageId)!.parentId = move.originalParentId
      changeSet.undone = true
      return { status: 'undone' }
    },
  }
}
