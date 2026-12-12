# Oracle MVP Screens Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the chat prototype with the Oracle flow (connect, review, organization, activity) on simulated data.

**Architecture:** A mock server in `src/lib/api/` implements the contract behind a typed interface. Pure functions in `src/lib/` compute categories and decisions. Shared TanStack Query hooks connect both to one feature folder per screen.

**Tech Stack:** The current one, no new dependencies. Tests use the runner included in Bun.

**Spec:** `doc/design/2026-12-12-mvp-screens-design.md`, with the sketches next to it and `../oracle_back/openapi.yaml`.

## Global Constraints

- Types and error codes exactly as in `openapi.yaml`. Do not invent fields.
- UI text in Spanish, identifiers and comments in English, no emojis.
- Colors only through theme variables. No `useMemo`, `useCallback` or `memo`.
- Never apply or undo without an explicit click.
- Work on the local branch `feature/mvp-screens`, one commit per task. **Never push**: a push publishes the site. Do not touch AWS.
- Bun is not in the PATH of this machine: run it as `npx bun`.
- Every task ends with `npx bun test`, `npx bun run lint` and `npx bun run build` passing. After adding a route, run `./node_modules/.bin/vite build` once before `build` to regenerate `src/routeTree.gen.ts`.

## Review Focus

1. Going back after applying and applying again: a clear message, no second move (Tasks 1 and 4).
2. Excluding every change: "Aplicar 0 cambios" is disabled (Tasks 2 and 4).
3. More than 50 notes outside PARA: only 50 are sent (Task 2).
4. Undoing a batch whose note was moved later: nothing changes and the note is named (Tasks 1 and 5).
5. Connecting with everything already organized: goes to Organization, no empty analysis (Tasks 2 and 3).

## Files

```
src/lib/api/types.ts          contract types, OracleApi interface, ApiError
src/lib/api/mock-data.ts      example pages and suggestions
src/lib/api/mock-server.ts    createMockServer(): state and contract rules
src/lib/api/client.ts         the `api` instance used by the hooks
src/lib/para.ts               categories, counts, notes outside PARA
src/lib/review.ts             decisions of the user over a proposal
src/lib/error-messages.ts     error code -> Spanish text
src/stores/batch-store.ts     applied batches (Zustand)
src/hooks/                    use-pages, use-proposal, use-change-sets
src/components/               app-header, para-cards, destination-select
src/features/{connect,proposal,organization,activity}/
src/routes/                   index, _app (layout and guard), _app.proposals.$proposalId, _app.organization, _app.activity
tests/                        outside src, so tsc does not need Bun types
```

---

### Task 1: Contract types and mock server

**Files:** Create `src/lib/api/{types,mock-data,mock-server,client}.ts`, `tests/mock-server.test.ts`. Modify `package.json` (script `"test": "bun test"`).

**Interfaces, produces:**

```ts
// types.ts: Page, PageList, Change, Option, Location, Proposal, ProposalSummary,
// ApprovedChange, ApplyProposalResponse, ChangeResult, UndoChangeSetResponse,
// ErrorCode and ErrorDetail, mirroring the schemas of openapi.yaml, plus:
class ApiError extends Error { code: ErrorCode; details?: Record<string, unknown> }
interface OracleApi {
  connectNotion(): Promise<void>          // stands for the OAuth redirect
  listPages(cursor?: string): Promise<PageList>
  createProposal(scope: string[]): Promise<ProposalSummary>
  getProposal(id: string): Promise<Proposal>
  applyProposal(id: string, changes: ApprovedChange[]): Promise<ApplyProposalResponse>
  undoChangeSet(id: string): Promise<UndoChangeSetResponse>
}
// mock-server.ts
createMockServer(options?: { delayMs?: number; analysisMs?: number; failFirstAnalysis?: boolean }): OracleApi  // defaults: 0, 0, false
// client.ts
export const api: OracleApi  // delayMs 500, analysisMs 2500
```

`erasableSyntaxOnly` is on: declare the fields of `ApiError` and assign them in the constructor.

**Example data.** Listed pages: the 4 PARA roots (`parentId: null`), their folders and the notes. Source places ("Notas / Trabajo", "Bandeja de entrada"...) are databases: they are not listed, only referenced by `parentId`.

- Folders. Proyectos: Oracle, Examen, Maratón. Áreas: Idiomas, Salud. Recursos: Hábitos, Biblioteca, Idiomas, Herramientas, Cocina, Marketing. Archivos: Hogar.
- Already organized (10). Proyectos / Oracle: Hoja de ruta. Proyectos / Examen: Temario. Áreas / Idiomas: Vocabulario pendiente. Áreas / Salud: Plan de entrenamiento, Menú semanal. Recursos / Hábitos: Método PARA. Recursos / Herramientas: Guía de Notion. Recursos / Cocina: Tipos de harina. Recursos / Marketing: Ejemplos de lanzamiento. Archivos / Hogar: Contrato antiguo.
- To organize (first option is the suggested one):

| Id | Note | From | Options (reason) |
|---|---|---|---|
| `note-launch` | Plan de lanzamiento | Notas / Trabajo | Proyectos / Oracle (Objetivo con fecha) |
| `note-english` | Mejorar mi inglés | Notas / Personal | Áreas / Idiomas (Práctica continua); Proyectos / Examen (Objetivo con fecha); Recursos / Idiomas (Solo consulta) |
| `note-book` | Resumen de un libro | Notas / Lecturas | Recursos / Hábitos (Material de consulta); Recursos / Biblioteca (Colección de lecturas) |
| `note-marathon` | Preparar una maratón | Notas / Personal | Proyectos / Maratón (Objetivo con fecha) |
| `note-checkup` | Revisión médica anual | Notas / Personal | Áreas / Salud (Responsabilidad continua) |
| `note-shortcuts` | Atajos de teclado | Notas / Trabajo | Recursos / Herramientas (Solo consulta) |
| `note-bread` | Recetas de pan | Notas / Personal | Recursos / Cocina (Material de consulta) |
| `note-moving` | Mudanza 2025 | Notas / Personal | Archivos / Hogar (Proyecto terminado) |

- Added to the workspace after the first `applyProposal`, once:

| Id | Note | From | Options (reason) |
|---|---|---|---|
| `note-routine` | Rutina de inglés | Bandeja de entrada | Áreas / Idiomas (Sigue tu criterio: práctica continua); Recursos / Idiomas (Solo consulta) |
| `note-ideas` | Ideas para el lanzamiento | Bandeja de entrada | Proyectos / Oracle (Relacionado con un proyecto activo); Recursos / Marketing (Material de referencia) |

- Error examples, so the default path has no errors: moving to `folder-library` (Recursos / Biblioteca) fails with `unsupported_move`; a note applied to `folder-marketing` is then moved by somebody else to another parent, so its undo conflicts.

**Server rules.** Every method except `connectNotion` throws `unauthorized` before connecting. `listPages` returns 20 per page. Scope must have 1 to 50 known, unique, movable ids, otherwise `invalid_request`. A proposal is `processing` until `analysisMs` has passed. Apply and undo validate everything before moving anything. Return copies, never internal state.

- [ ] **Step 1:** Create the branch `feature/mvp-screens` and commit `doc/` there (`docs: add MVP screens design and plan`).
- [ ] **Step 2: Write the failing tests** in `tests/mock-server.test.ts`, with a helper `connected()` (a connected server) and `rejectsWith(promise, code)`:

```ts
test('requires connecting first')            // listPages -> 'unauthorized'
test('paginates pages')                      // first call: 20 pages and a cursor; all: 4 + 12 + 18 = 34, last nextCursor null
test('rejects invalid scopes')               // [], 51 ids, unknown id, repeated id -> 'invalid_request'
test('is processing until the analysis ends')// analysisMs 50: 'processing' without changes, then 'ready' with one change per page
test('reports a failed analysis once')       // failFirstAnalysis: status 'failed', error.code 'analysis_failed'; the next proposal is 'ready'
test('rejects applying before ready')        // 'proposal_not_ready'
test('moves only approved changes')          // apply 1 of 8: { applied: 1, failed: 0 }; only that page has a new parentId
test('rejects a destination outside the options and moves nothing') // 'invalid_destination'
test('rejects applying a change twice')      // 'change_already_applied', parentId unchanged
test('keeps going when a move fails')        // note-book to folder-library plus another: applied 1, failed 1, result error 'unsupported_move'
test('adds two notes after the first apply') // 36 pages, still 36 after a second apply
test('undo restores the original parents')   // { status: 'undone' }; again -> 'already_undone'
test('undo with a moved page changes nothing') // note-ideas to folder-marketing and note-routine in one batch: 'undo_conflict', details.pageIds ['note-ideas'], note-routine not moved
test('unknown ids are not found')            // getProposal, applyProposal, undoChangeSet -> 'not_found'
```

- [ ] **Step 3:** Run `npx bun test`. Expected: fails, module not found.
- [ ] **Step 4:** Implement the four files until `npx bun test` passes.
- [ ] **Step 5:** Run lint and build, then commit `feat: add mock API that follows the contract`.

---

### Task 2: Categories and review decisions

**Files:** Create `src/lib/para.ts`, `src/lib/review.ts`, `src/lib/error-messages.ts`, `tests/para.test.ts`, `tests/review.test.ts`.

**Interfaces, produces:**

```ts
// para.ts
type Category = 'projects' | 'areas' | 'resources' | 'archives'
const CATEGORIES: Category[]
const CATEGORY_LABELS: Record<Category, string>   // Proyectos, Áreas, Recursos, Archivos
const MAX_SCOPE = 50
type CategoryCounts = Record<Category, number>
categoryOfPath(path: string): Category | null     // first segment; Spanish or English, any case
summarizePages(pages: Page[]): { counts: CategoryCounts; total: number; unorganized: Page[] }
nextScope(pages: Page[]): string[]                // ids of the first MAX_SCOPE unorganized notes
// review.ts
type Decisions = Record<string, { included: boolean; destinationId: string }>  // by change id
initialDecisions(changes: Change[]): Decisions    // all included, suggested destination
selectedOption(change: Change, decisions: Decisions): Option
toApprovedChanges(changes: Change[], decisions: Decisions): ApprovedChange[]
countsAfter(current: CategoryCounts, changes: Change[], decisions: Decisions): CategoryCounts
// error-messages.ts
errorMessage(error: unknown): string              // by ApiError code, generic text otherwise
```

A root is a top-level page named like a category. Its direct children are folders. Every other page is a note; its category is the root of its ancestors, or none. `total` counts notes with a category.

Texts pinned here: `change_already_applied` -> "Estos cambios ya se aplicaron. Consulta Actividad."; `undo_conflict` -> "No se ha deshecho nada: algunas notas se movieron después."; `unsupported_move` -> "Notion no permite este movimiento."; `analysis_failed` -> "No hemos podido completar el análisis."; generic -> "Algo ha fallado. Inténtalo de nuevo."

- [ ] **Step 1: Write the failing tests:**

```ts
// para.test.ts, on the pages of a connected mock server
summarizePages(pages).counts   // { projects: 2, areas: 3, resources: 4, archives: 1 }, total 10
summarizePages(pages).unorganized.length            // 8
categoryOfPath('Projects / Maratón 2027')           // 'projects'
categoryOfPath('áreas / Salud')                     // 'areas'
categoryOfPath('Inbox')                             // null
nextScope(with60LoosePages).length                  // 50
nextScope(onlyOrganizedPages)                       // []
// review.test.ts, on the changes of the first proposal
countsAfter(counts, changes, initialDecisions(changes)) // { projects: 4, areas: 5, resources: 7, archives: 2 }
// note-english moved to Proyectos / Examen          -> { projects: 5, areas: 4, resources: 7, archives: 2 }
// note-launch excluded                              -> projects 3, and 7 approved changes
// everything excluded                               -> toApprovedChanges is []
```

- [ ] **Step 2:** Run `npx bun test`. Expected: the new files fail.
- [ ] **Step 3:** Implement the three modules until the tests pass.
- [ ] **Step 4:** Lint, build and commit `feat: add PARA and review logic`.

---

### Task 3: Theme, navigation, connect and analyzing

**Files:** Create `src/hooks/use-pages.ts`, `src/hooks/use-proposal.ts`, `src/components/{app-header,para-cards}.tsx`, `src/features/connect/`, `src/features/proposal/` (page, processing and failed states), `src/features/organization/` (title and cards), the `_app*` routes except activity. Modify `src/index.css`, `src/lib/query-client.ts`, `src/routes/index.tsx`, `index.html`. Delete `src/features/chat/`.

**Interfaces.** Consumes Tasks 1 and 2. Produces:

```ts
pagesQuery                                   // queryOptions; follows every cursor, returns Page[]
usePages()
useProposal(id?: string)                     // polls each second while 'processing'
useStartProposal()                           // mutation over string[] (scope) -> ProposalSummary
<ParaCards counts={CategoryCounts} variant="row" | "grid" />
<AppHeader connected />                      // navigation and "Notion conectado" only when connected
```

- Theme in `:root`: background `#f4f5f3`, card `#ffffff`, primary `#33694f` on white text, secondary and accent `#e3f0e6` with text `#1f4a36`, muted text `#5a6460`, border `#d5dcd8`, ring `#33694f`.
- `index.html`: `lang="es"`, title `Oracle`.
- Guard: the loader of `_app` ensures `pagesQuery` and redirects to `/` on `unauthorized`. That covers reloads.
- Queries do not retry an `ApiError`.
- Connect: `connectNotion`, read the pages, then `nextScope`. Empty: go to `/organization`. Otherwise create the proposal and go to `/proposals/$proposalId`. The button is disabled meanwhile. `/?error=access_denied` shows "No has dado acceso a Notion. Puedes intentarlo de nuevo."; any other `error`, "No hemos podido conectar con Notion. Inténtalo de nuevo."
- Proposal page: `processing` shows "Analizando tus notas" in a `role="status"`; `failed` shows `errorMessage` and "Reintentar", which starts a new proposal; `not_found` shows a message and a link to Organization. `ready` shows the title "Revisa la propuesta" until Task 4.
- Header tabs: "Organización" (also active in a proposal). "Actividad" arrives in Task 5. "Datos de ejemplo" always visible.

- [ ] **Step 1:** Apply the theme and `index.html`, and create the header and cards, following the sketches.
- [ ] **Step 2:** Create the hooks, the routes and the pages, and delete the chat.
- [ ] **Step 3:** Regenerate the routes, then test, lint and build. `grep -rn "features/chat" src` finds nothing.
- [ ] **Step 4: Check in the browser** with `npx bun run dev`: connecting shows the analysis and then the title; reloading returns to `/`; opening `/organization` directly redirects to `/`; `/?error=access_denied` shows its message. Compare `/` with sketch 1 at 1536x1024.
- [ ] **Step 5:** Commit `feat: replace chat with connect flow and navigation`.

---

### Task 4: Review and apply

**Files:** Create `src/stores/batch-store.ts`, `src/hooks/use-change-sets.ts`, `src/components/destination-select.tsx`, `src/features/proposal/components/{review,change-list,doubt-card,apply-bar}.tsx`, `tests/batch-store.test.ts`. Modify the proposal page.

**Interfaces, produces:**

```ts
interface BatchMove { pageId: string; title: string; from: string; to: string; failed: boolean }
interface Batch { id: string; label: string; appliedAt: Date; undone: boolean; moves: BatchMove[] }
buildBatch(proposal: Proposal, approved: ApprovedChange[], response: ApplyProposalResponse, label: string): Batch
useBatchStore   // { batches: Batch[] (newest first); addBatch(batch); markUndone(id) }
useApplyProposal()  // mutation { proposal, approved, label }; stores the batch and invalidates the pages
<DestinationSelect change value onChange />  // value is a destinationId
```

- Title, subtitle, badge "Sin cambios en Notion", cards with `countsAfter`, list, doubt and bottom bar as in sketch 2.
- List: "N cambios propuestos", first 3 and "Ver todos" / "Ver menos". Each row: checkbox, title, "from -> to".
- "Editar propuesta" shows every row, with `DestinationSelect` in those with several options; the button becomes "Terminar edición".
- Doubt card: changes with several options, one at a time, "1 de N" with previous and next, a radio per option with its reason. Hidden if there are none. It shares the decisions with the list.
- "Aplicar N cambios" ("Aplicar 1 cambio"): disabled with 0 or while applying. On success, replace the route with `/organization`. On error, show `errorMessage` above the bar.
- Label of this batch: "Organización inicial".

- [ ] **Step 1: Write the failing tests** in `tests/batch-store.test.ts`: `buildBatch` with note-book to `folder-library` and note-launch gives 2 moves, only note-book failed, paths "Notas / Trabajo" and "Proyectos / Oracle" for note-launch; `addBatch` puts the newest first; `markUndone` changes only that batch.
- [ ] **Step 2:** Run `npx bun test`, see them fail, implement the store and the hook, see them pass.
- [ ] **Step 3:** Build the review components with `radio-group` from Base UI through `npx bunx shadcn add radio-group` (or `./node_modules/.bin/shadcn add radio-group`).
- [ ] **Step 4: Check in the browser:** cards show 4, 5, 7 and 2; choosing Proyectos / Examen gives 5 and 4 and updates the row; excluding one gives "Aplicar 7 cambios"; excluding all disables the button; applying 8 goes to Organization with 18 notes; going back and applying again shows the message of `change_already_applied`. Compare with sketch 2.
- [ ] **Step 5:** Test, lint, build and commit `feat: add proposal review and apply`.

---

### Task 5: Last change, undo and activity

**Files:** Create `src/features/organization/components/last-change.tsx`, `src/features/activity/`, `src/components/undo-button.tsx`, `src/routes/_app.activity.tsx`. Modify `src/hooks/use-change-sets.ts`, the organization page and the header.

**Interfaces.** Produces `useUndoChangeSet()` (mutation over the batch id; marks it undone and invalidates the pages) and `<UndoButton batch />`, used by both screens.

- Organization: "N notas en el orden que has aprobado.", badge "Cambios aplicados" if the last batch is not undone, and "Último cambio" with label, number of moves, relative time (`Intl.RelativeTimeFormat`, "Hace un momento" under a minute) and undo. Without batches, the card is not shown.
- Failed moves are listed as "No se pudo mover: <titles>".
- `UndoButton` is hidden when the batch is undone ("Deshecho") or moved nothing. On `undo_conflict` it shows `errorMessage` and the titles of `details.pageIds`.
- Activity: every batch, newest first, with its moves; empty state "Todavía no has aplicado cambios."

- [ ] **Step 1:** Implement the hook, the button, both screens and the "Actividad" tab.
- [ ] **Step 2: Check in the browser:** after applying 8, undo gives 10 notes and "Deshecho" in both screens; applying "Resumen de un libro" to Recursos / Biblioteca shows 7 moves and its title as not moved. Compare with sketch 3, without the panel.
- [ ] **Step 3:** Test, lint, build and commit `feat: add undo and activity`.

---

### Task 6: Panel of notes to organize

**Files:** Create `src/features/organization/components/{unorganized-panel,note-card}.tsx`. Modify the organization page.

**Interfaces.** Consumes `nextScope`, `useStartProposal`, `useProposal`, `DestinationSelect`, `useApplyProposal`, `initialDecisions`, `toApprovedChanges`.

- Shown when there are notes outside PARA: "N notas por organizar" ("1 nota por organizar"). It can be closed; a button with the same text opens it again.
- It starts with "Analizar N notas". Nothing is analyzed before that click. Then "Analizando", and on failure the message and "Reintentar".
- With the result: one card per change with title, "Notion · <from>", "Destino sugerido", select, reason of the chosen option and "Ver original" (page `url`, new tab), plus a checkbox to leave it out.
- "Integrar N notas" follows the rules of the apply button. Label "Integración de notas". On success the panel goes back to its start, or disappears if nothing is left.

- [ ] **Step 1:** Implement the panel.
- [ ] **Step 2: Check in the browser:** after applying 8 there are 2 notes; integrating them gives 20 notes and no panel, and undo brings them back; integrating "Ideas para el lanzamiento" to Recursos / Marketing and undoing shows the conflict with its title and keeps both notes in place; undoing the first batch makes its 8 notes available in the panel. Compare with sketch 3.
- [ ] **Step 3:** Test, lint, build and commit `feat: add panel to organize remaining notes`.

---

### Task 7: Hosting, CI and documentation

**Files:** Modify `infra/hosting.yml`, `.github/workflows/deploy-dev.yml`, `AGENTS.md`, `README.md`.

- [ ] **Step 1:** Add to `infra/hosting.yml` an `AWS::CloudFront::Function` (`cloudfront-js-2.0`, `AutoPublish: true`), attached to `viewer-request` of the default behavior, that serves `/index.html` when the last segment of the URI has no dot. Validate with `aws cloudformation validate-template` only. **Do not deploy it.**
- [ ] **Step 2:** Add `- run: bun test` before the lint step of the workflow.
- [ ] **Step 3:** Update `AGENTS.md`: current state, `bun test`, shared API in `src/lib/api/` instead of `services/` per feature, how to trigger the error examples, and the pending CloudFront change. Replace the template in `README.md` with a short description and the commands.
- [ ] **Step 4:** Walk the whole flow at 1536x1024 and at 390x844 with the browser console open: no errors and no horizontal scroll.
- [ ] **Step 5:** Test, lint, build and commit `docs: describe the MVP frontend`.

Applying the CloudFront change, pushing and opening a pull request need the approval of the user.
