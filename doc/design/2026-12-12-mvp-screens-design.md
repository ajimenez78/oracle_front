# Oracle MVP screens with simulated data: design

Status: approved on 2026-12-12.

## Intent

Replace the chat prototype with the real Oracle flow, so it can be shown and tried end to end before the backend exists. Looks and navigation follow the three sketches in this folder and `simplified_mvp_design.md`; data follows the API contract (`../oracle_back/openapi.yaml`).

## Flow

```
Connect -> Analyzing -> Review -> Organization <-> Activity
                                       |
                                       `-> Notes to organize (side panel)
```

- **Connect** (sketch 1). Pages are chosen in the Notion authorization, so there is no page selection screen. The button simulates the authorization and starts the analysis of the authorized notes that are not in PARA yet. Shows a message when access is rejected.
- **Analyzing.** Short wait, with a retry if it fails.
- **Review** (sketch 2). Exclude moves, settle doubts (changes with several options) and change destinations, all in one view. Nothing moves until the user presses "Aplicar N cambios".
- **Organization** (sketch 3). Notes per category, last change with undo, and a side panel for notes outside PARA. They are analyzed only when the user asks, and moved only after approval.
- **Activity.** Applied batches with their result and undo.

## Rules

- Undo works per batch. If any note of the batch was moved afterwards, nothing is undone and the notes in conflict are listed.
- A move that fails does not stop the others; it is reported.
- Simulated functions use the types and error codes of the contract, so real calls can replace them without touching the screens. Reloading restarts the demo.
- Example data matches the sketches: 18 notes (4 projects, 5 areas, 7 resources, 2 archives), 8 changes, 2 new notes. It includes a move that fails and an undo conflict.
- Desktop first; columns stack on small screens. Colors and font live in theme variables, because the identity is provisional.
- "Datos de ejemplo" is always visible: the site is public.

## Differences with the sketches

The contract does not provide these, so:

| Sketch | Here |
|---|---|
| Summary of each note | Left out; the reason given by the AI is shown instead |
| Notes per category | Computed from the pages and the chosen destinations |
| Activity history | Kept in browser memory; the real version needs an endpoint |
| "2 notas nuevas" | "2 notas por organizar": any note outside PARA, so excluded, failed and undone notes can be analyzed again |

## Non-goals

Real backend or Notion calls, sessions, a dedicated mobile version, a final visual identity, and a chat.

## Approaches

- **Simulated functions behind a typed interface (chosen).** No new dependency; swapped in one file.
- **Mock Service Worker.** Simulates the network, but adds a dependency and a service worker to a public site for little gain here.

## Known limit

The contract accepts 50 pages per analysis. With more, the first 50 are analyzed and the rest stay in the panel.
