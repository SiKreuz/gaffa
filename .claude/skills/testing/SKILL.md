---
name: testing
description: "Use when writing or editing unit tests (*.test.ts): service tests against a temporary SQLite database, pure logic tests, form-schema tests, fixtures and factories, and assertion style. Stories are covered by the writing-stories skill."
paths:
  - "**/*.test.ts"
  - "src/lib/server/testing.ts"
  - "src/lib/testing/**"
---

# Testing

The must-follow rules are injected from `.claude/rules/tests.md`; this skill holds the detail.

## What gets which test

| Code                         | Test                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------- |
| `<domain>.ts` (pure logic)   | `<domain>.test.ts`, no DB, `test.for` tables                                                |
| `<domain>.schema.ts`         | `<domain>.schema.test.ts` for parsing edge cases (decimal comma, empty strings, JSON lists) |
| `server/<domain>.service.ts` | `<domain>.service.test.ts` against a real temporary SQLite DB; this also covers the mapper  |
| `server/<domain>.mapper.ts`  | No own spec. Service tests exercise it, and its `v.parse` catches contract drift            |
| Components                   | A story with a `play` function (the `writing-stories` skill)                                |
| Routing, OIDC                | Unit tests with a mocked `fetch`                                                            |

Write the test first and watch it fail. No E2E tests.

## The DB fixture

`src/lib/server/testing.ts` exports `test`, a Vitest `test.extend` chain. It creates a temp dir, migrates a fresh SQLite file per test, and provides `db` plus inserters (`insertVenue`, `insertContact`, `insertGig`, `insertUser`) that go through the real services. Import `test` from there, and `describe`/`expect` from `vitest`.

```ts
import { describe, expect } from "vitest";

import { getGig, updateDeal } from "#lib/deal/server/deal.service.js";
import { buildDealInput, test } from "#lib/server/testing.js";

describe("deal", () => {
  test("stores presale links in order", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const input = buildDealInput({ presaleLinks: [buildPresaleLink(), buildPresaleLink()] });

    await updateDeal(db, id, input);
    const gig = await getGig(db, id);

    expect(gig?.deal.presaleLinks).toStrictEqual(input.presaleLinks);
  });
});
```

## Factories and naming

- `build*` returns in-memory data built with faker. Server input factories live in `src/lib/server/testing.ts`; browser-safe DTO factories for stories live in `src/lib/testing/fixtures.ts`.
- DTO factories return `v.parse(dtoSchema, …)`, so a fixture can never drift from the contract.
- `insert*`/`create*` persists, and `stub*` seeds a mock.
- Pass only the fields that decide the outcome as overrides; faker fills the rest. Assert against the fixture's values, not hard-coded copies.

## Assertions

- Derive the expected value independently of the implementation. Never recompute it with the function under test.
- Bind the act's result to a `const`, then assert. A throwing act goes inline: `await expect(run()).rejects.toThrow(…)`.
- Narrow with `assert` from `vitest` instead of `?.` chains when later lines need the value.
- Cases that differ only in input and expected value form one `test.for` table: `test.for([...])("parses %s", ...)`.
- A test name states the behaviour in the third person: `test("returns undefined for an unknown id")`.
- At most 10 `expect`s per test (lint). Split by behaviour.
- No snapshots for DOM or small values.

## Running

- `bunx vp run test:unit`: the unit project only, no browser.
- One file: `bunx vp test run --project unit src/lib/deal/deal.test.ts`.
- Everything, stories included: `bunx vp run test`.
