// Types of the API contract: oracle_back/openapi.yaml. Keep both in sync.

export interface Page {
  id: string
  title: string
  url: string
  parentId?: string | null
  lastEditedTime?: string
}

export interface PageList {
  pages: Page[]
  nextCursor: string | null
}

export interface Location {
  id: string | null
  path: string
}

export interface Option {
  destinationId: string
  path: string
  reason: string
}

export interface Change {
  id: string
  pageId: string
  title: string
  from: Location
  options: Option[]
  suggestedDestinationId: string
}

export type ProposalStatus = 'processing' | 'ready' | 'failed'

export interface ProposalSummary {
  id: string
  status: ProposalStatus
}

export interface Proposal extends ProposalSummary {
  changes?: Change[]
  error?: ErrorDetail
}

export interface ApprovedChange {
  id: string
  destination: string
}

export interface ChangeResult {
  id: string
  status: 'applied' | 'failed'
  error?: ErrorDetail
}

export interface ApplyProposalResponse {
  changeSetId: string
  applied: number
  failed: number
  results?: ChangeResult[]
}

export interface UndoChangeSetResponse {
  status: 'undone'
}

export type ErrorCode =
  | 'invalid_request'
  | 'unauthorized'
  | 'not_found'
  | 'proposal_not_ready'
  | 'invalid_destination'
  | 'change_already_applied'
  | 'unsupported_move'
  | 'undo_conflict'
  | 'already_undone'
  | 'notion_error'
  | 'analysis_failed'
  | 'internal_error'

export interface ErrorDetail {
  code: ErrorCode
  message: string
  details?: Record<string, unknown>
}

export class ApiError extends Error {
  code: ErrorCode
  details?: Record<string, unknown>

  constructor({ code, message, details }: ErrorDetail) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.details = details
  }
}

export interface OracleApi {
  /** Stands for the browser redirect to `GET /auth/notion`. */
  connectNotion(): Promise<void>
  listPages(cursor?: string): Promise<PageList>
  createProposal(scope: string[]): Promise<ProposalSummary>
  getProposal(id: string): Promise<Proposal>
  applyProposal(id: string, changes: ApprovedChange[]): Promise<ApplyProposalResponse>
  undoChangeSet(id: string): Promise<UndoChangeSetResponse>
}
