---
paths:
  - "**/*.test.ts"
  - "**/*.stories.svelte"
---

# Tests

- Tests first: write the test, see it fail, then implement.
- Pure logic gets `test.for` tables. Services run against a fresh SQLite DB through `test` from `#lib/server/testing.js`. Mappers are covered by service tests. Components get stories with `play`.
- `build*` makes in-memory data (faker), and DTO fixtures pass through `dtoSchema.parse(…)`. `insert*`/`create*` persists.
- Incidental values (names, addresses, ids, notes, dates that don't decide the outcome) come from factories or faker. Literals are only for the values under test.
- Derive expected values independently. Bind the result to a `const`, then assert. Name tests in the third person.
- No E2E tests, no DOM snapshots (ADR-0006).

Detail: the `testing` skill (unit) and the `writing-stories` skill (stories).
