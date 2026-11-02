---
status: accepted
date: 2026-10-24
supersedes:
superseded-by:
paths: ["src/**/*.stories.svelte", "src/**/*.test.ts", ".storybook/**", "vite.config.ts"]
---

# Component tests as Storybook stories, no E2E tests

## Context

Recorded retroactively from #48 (closes #24). Components and gig sections need tests for their states (summary, editing, invalid, viewer), including accessibility. Services are already covered by unit tests against a temp database.

## Options

- **E2E tests against the running app** (Playwright): need a running server, a seeded database and a stand-in for the Pocket ID login (ADR-0002). Slow and brittle.
- **Storybook stories run as Vitest browser tests**: each component in isolation, in Chromium, with `play` functions and an axe check.

## Decision

Every new or changed component gets a story with a `play` function, written before the component. `@storybook/addon-vitest` runs each story as a test in Chromium as part of `bunx vp run test`, with an axe check. Form results are set through the `$app/forms` alias (`setActionResult()`), roles through `asRole()`. There are no E2E tests.

## Consequences

- Good: fast, deterministic component tests that double as living documentation, and accessibility regressions fail the build.
- Good: no login or server needed in tests.
- Bad: the wiring between route, form action and component is not tested end to end. A broken `load` or a wrong action name only shows when running the app, so UI changes are also checked by hand (`bunx vp run dev`).
