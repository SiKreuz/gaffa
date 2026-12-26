---
status: accepted
date: 2026-12-26
supersedes:
superseded-by:
paths: ["bunfig.toml", "scripts/testPreload.ts", "src/lib/server/testDatabase.ts", "vite.config.ts"]
---

# Run unit tests with bun test, stories with Vitest

## Context

Unit tests and stories both ran on Vitest. Since 1.5, `bun test` has a built-in `"vitest"` module with fixtures, `test.for` and `vi`, so our test files run on it unchanged. The stories need Vitest's browser mode through `@storybook/addon-vitest` (ADR-0006).

## Options

- **`bun test` for unit tests, Vitest for stories**: faster unit tests, two runners.
- **Vitest for both**: one runner with Vite's plugins, slower to start.

## Decision

We choose `bun test` for the unit tests. With two workers each, the suite took 10.6 s instead of 13.9 s, and a single file 0.06 s instead of 0.95 s. Test files keep importing from `vitest`: the package stays for the stories and provides the types.

`scripts/testPreload.ts` stands in for what Vite provided: the `$app/*` modules and compiling `*.svelte.ts`.

## Consequences

- Good: a single test file runs almost instantly, and the suite needs less CPU time.
- Neutral: `bun test` runs in UTC unless `TZ` is set, on every machine.
- Bad: two runners to keep working, and the stand-ins for `$app/*` have to follow SvelteKit by hand. They are simpler than the real modules: `resolve()` only fills in `[param]`.
- Bad: nothing builds the Intlayer dictionaries on the fly. The `test:unit` task builds them first; a bare `bun test` reads what `.intlayer/` holds.
- Bad: Bun has no global setup, so each worker migrates its own test database, and no counterpart to `silent: "passed-only"`, so console output of passing tests shows.
