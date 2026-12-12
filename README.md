# Oracle frontend

Web client of Oracle, which organizes your Notion pages with the PARA method (Projects, Areas, Resources, Archives). The AI proposes where each page goes; you review, approve and can undo.

It currently runs on simulated data, with the types and errors of the [API contract](https://github.com/ajimenez78/oracle/blob/develop/openapi.yaml).

## Development

Requires [Bun](https://bun.sh).

```bash
bun install
bun run dev       # http://localhost:5173
bun test
bun run lint
bun run build
```

Architecture, conventions and deployment are in [`AGENTS.md`](AGENTS.md); the design of the screens, in [`doc/design/`](doc/design/).
