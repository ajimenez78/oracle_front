import { createMockServer } from './mock-server'
import type { OracleApi } from './types'

/** Replace with calls to the real API when the backend is ready. */
export const api: OracleApi = createMockServer({ delayMs: 500, analysisMs: 2500 })
