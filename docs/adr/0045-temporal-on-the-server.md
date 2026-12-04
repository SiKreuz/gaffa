---
status: proposed
date: 2026-12-04
supersedes:
superseded-by:
paths:
  [
    "src/lib/server/clock.ts",
    "src/lib/**/server/**",
    "src/routes/**/*.server.ts",
    "src/routes/**/+server.ts",
    "src/hooks.server.ts",
    "prisma/contract.prisma",
    "vite.config.ts",
  ]
---

# The server works with Temporal; the browser never sees it

## Context

Server code handled time three ways:

- moments as JS `Date`;
- calendar days as `"YYYY-MM-DD"` text, with day math done on a fake UTC-midnight `Date`;
- times of day as `"HH:MM"` text.

`Temporal` says what each value is. Bun ships it natively. Prisma 8 reads and writes it on SQLite: `DateTime(as: temporal)` → `Instant`, `Date(as: temporal)` → `PlainDate`, `Time(as: temporal)` → `PlainTime`. The browser floor (ADR-0038, Safari 16.4) has no Temporal, and the TypeScript lib types it everywhere.

## Options

- **Temporal everywhere, polyfilled in old browsers**: about 20 KB gzip, core-js has no module for it, and the native `Intl` can't format Temporal values there.
- **Temporal on the server only, converted at the DTO edge**: rows and server logic use Temporal; DTOs keep `Date` and ISO strings.
- **Keep `Date` and strings**: no change, and the hand-written day math stays.

## Decision

The server uses Temporal; the browser stays on `Date` and ISO strings.

- **Rows** read Temporal through the Prisma types (`Instant` alias in the contract).
- **Server code** reads the clock through `#lib/server/clock.js`. `now()` cuts to whole milliseconds, because the columns hold milliseconds and Prisma refuses finer instants.
- **Mappers** turn instants into `Date` (`toDate`, `toNullableDate`), so DTOs and components don't change.
- **Shared rules** in `src/lib/<domain>/*.ts` run in both places and keep taking strings and `Date`. Where a rule only asks whether a stamp is set, its type takes any `object | null`.
- **Lint:** `no-restricted-globals` forbids `Temporal` outside `server/`, `*.server.ts` and `+server.ts`.

## Consequences

- Good: the type names the value, expiry and day checks shift and compare with `add` and `compare` instead of hand-built `Date`s, and Prisma refuses malformed values.
- Good: no polyfill, and no change for the client or the stories.
- Bad: the server converts at two edges, into DTOs and into shared rules.
- Bad: the soft-delete middleware recognises its column by codec id, so it follows the column's codec (`sqlite/datetime-temporal@1`).
