---
name: testing
description: "Use when writing or editing unit tests (*.test.ts): service tests against a temporary SQLite database, pure logic tests, form-schema tests, fixtures and factories, and assertion style. Stories are covered by the writing-stories skill."
paths:
  - "**/*.test.ts"
  - "src/lib/server/testing.ts"
  - "src/lib/server/routeTesting.ts"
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
| `server/<domain>.mapper.ts`  | No own spec. Service tests exercise it, and its `.parse` catches contract drift             |
| Components                   | A story with a `play` function (the `writing-stories` skill)                                |
| Routing, OIDC                | Unit tests with a mocked `fetch`                                                            |
| Routes, form actions, hook   | `*.server.test.ts` or `<x>Actions.test.ts` through `visit` from `routeTesting.ts` (below)   |

Write the test first and watch it fail. No E2E tests.

## The DB fixture

`src/lib/server/testing.ts` exports `test`, a `test.extend` chain. It creates a temp dir, writes a SQLite file into it that `testDatabase.ts` migrated once per worker, and provides `db` plus inserters (`insertVenue`, `insertContact`, `insertGig`, `insertUser`) that go through the real services. Import `test` from there, and `describe`/`expect` from `vitest`.

```ts
import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { buildHospitalityInput, test } from "#lib/server/testing.js";

import { updateHospitality } from "./hospitality.service";

describe("hospitality service", () => {
  test("updates hospitality with catering as a boolean", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const hospitality = buildHospitalityInput({ catering: true });

    await updateHospitality(db, id, hospitality);
    const gig = await getGig(db, id);

    expect(gig?.hospitality).toStrictEqual(hospitality);
  });

  test("returns false for an unknown gig", async ({ db }) => {
    const found = await updateHospitality(db, faker.string.uuid(), buildHospitalityInput());

    expect(found).toBe(false);
  });
});
```

The service under test comes from its own module; reads it needs for the assertion (`getGig`) come from the service that owns them.

## Shared workers

- Unit tests run on `bun test --parallel --no-isolate` (ADR-0047): the test files in one worker share their loaded modules, so Prisma, faker and intlayer load once per worker instead of once per file. `restoreMocks` (`bunfig.toml`) undoes every `vi.spyOn` between tests.
- No `vi.mock`. A mocked module can stay bound in modules the next file imports. Hand the dependency in instead, the way MCP tools get `ToolContext.routes` (`idleRoutes()` from `#lib/server/mcpTesting.js` gives fresh spies) and services get `fetch` in their config.
- Services take the `db` fixture. Code that calls `getDb()` itself (a `load`, a `GET`, a form action, the request hook) runs only through `visit`; without it, opening the database throws. An action that routes gigs (`withRoutes`, `updateRoutes()` in `autoRoute.ts`) waits only four seconds for its sweep, which then goes on in the background and only logs its errors. Test one only where the route decides the outcome, with `globalThis.fetch` answering at once (`fakeServices()` from `#lib/server/routingTesting.js`), so the sweep can't outlive the test.

## Routes and the request hook

`test` from `#lib/server/routeTesting.js` adds `insertMember(...roles)` and `visit(target, act)`. `visit` signs `target.as` in with a real session, sends the request through the real `handle` and calls `act` (a `load`, `GET` or form action) only when the hook lets it pass:

```ts
const visited = await visit({ route: "/gigs/[id]", params: { id }, as: crew.id }, load);

expect(visited).toMatchObject({ status: 404, reached: false });
```

- `status` also covers thrown redirects and errors and a `fail()`; `reached` says whether the hook let the request through, `result` is what `act` returned. A form action takes `search: "?/name"` and `form`.
- Use it for what a route or action decides itself: which role gets which data, and which rights it passes to the service. The rules themselves stay in the tests of `permissions.ts` and the services.
- `visit` swaps the database for the whole worker, so its tests can't run concurrently (`test.concurrent`).
- A test next to a route is named `<topic>.server.test.ts`; SvelteKit reserves names starting with `+`.

## Outside Vite

No Vite plugin runs in unit tests. `scripts/testPreload.ts` provides `$app/paths`, `$app/env/private` (the fallbacks from `src/env.ts`, never `.env`, with an unusable `DATA_DIR` and unreachable route and geocoding services), `$app/server` and `$app/forms`, and compiles `*.svelte.ts`. When code under test imports another `$app/*` module or export, add it there. Tests can't import `.svelte` components; those get a story.

## Time

- A service whose answer depends on the time takes it as a parameter (`now`, `at`), so a test passes a fixed `Temporal.Instant.from("2026-11-07T09:30:00Z")` instead of faking the clock: fake timers don't move `Temporal.Now`. A stamp written with `now()` is checked against a window (`toBeGreaterThanOrEqual(before.epochMilliseconds)`).
- A service that takes `today` gets a `PlainDate`. A file with a fixed day declares it once as text for inputs and once as a day for calls: `const today = "2026-11-30";` and `const day = toDay(today);`. Build relative days with `toDay(today).add({ days: 3 }).toString()` or from `currentDay()`, not with `faker.date` or `addDays`.
- A DTO carries a `Date`, so compare a stamp read back through a service with `toDate(at)`; compare a raw row with the instant itself.

## Splitting a service test

When a service test file grows too long, move one behaviour group into a second file next to it, named `<entity>.<topic>.test.ts` (for example `gig.notFound.test.ts` for the gig writes against unknown ids). Each file keeps one top-level `describe` named after its topic.

## Factories and naming

| File                           | Holds                                                                                                                                                                    | Used by             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------- |
| `src/lib/server/testing.ts`    | `build*Input` for every service input, `userClaims`, the `test` fixture                                                                                                  | service tests       |
| `src/lib/server/actTesting.ts` | `buildActInput` and the plain inserters `insertAct(db)`, `insertActContact(db)`: `testing.ts` is at the 300-line lint limit, so new helpers go into a file like this one | service tests       |
| `src/lib/testing/fixtures.ts`  | `build<Dto>()`, each returning `dtoSchema.parse(…)`                                                                                                                      | stories, pure tests |
| `src/lib/testing/inputs.ts`    | domain values that are neither Input nor DTO (`buildDealTerms`)                                                                                                          | pure tests          |

- `build*` returns in-memory data built with faker. `insert*`/`create*` persists, and `stub*` seeds a mock.
- Pure-module tests never import from `src/lib/server/`; use `fixtures.ts` or `inputs.ts`.
- Pass only the fields that decide the outcome as overrides; faker fills the rest. Assert against the fixture's values, not hard-coded copies.

## Faker data

- Incidental data (names, addresses, ids, notes, titles) comes from a factory or faker. An id comes from `fakeId("gig")` (`#lib/testing/ids.js`), never a bare `faker.string.uuid()`. Whatever stays literal is what the test is about: deal math inputs, boundary and ordering dates, parse edge cases (`"9,5"`, `""`, `"25:00"`), sort-order names, defaults, role names, protocol values.
- Faker is unseeded in unit tests, so every run gets fresh data. A test must pass for any value faker can produce.
- Constrain faker where the assertion depends on the shape: ranges (`faker.number.int({ min, max })`), `fractionDigits` for money, `currentDay().add({ days: faker.number.int({ min: 1, max: 365 }) })` for days that must lie ahead. Don't fall back to literals for formatted output; narrow the input instead.
- A value inside snapshot content must be a pinned literal, since faker changes it on every run.
- Module-scope faker values are evaluated once per file and shared by its tests. That's fine for read-only values; build a mutable object inside the test. Keep faker out of test names (`%o`, `$name`), or the name changes on every run.

## Assertions

- Derive the expected value independently of the implementation. Never recompute it with the function under test.
- Bind the act's result to a `const`, then assert. A throwing act goes inline: `await expect(run()).rejects.toThrow(…)`.
- Narrow with `assert` from `vitest` instead of `?.` chains when later lines need the value: one `assert` per value, no `&&` or `??` in a test (lint).
- Cases that differ only in input and expected value form one `test.for` table: `test.for([...])("parses %s", ...)`.
- A test name states the behaviour in the third person: `test("returns undefined for an unknown id")`.
- At most 10 `expect`s per test (lint). Split by behaviour.
- No snapshots for DOM or small values.

## Running

- `bunx vp run test:unit`: the unit tests only, no browser.
- `bunx vp run test:stories`: the story tests only.
- One file: `bun test src/lib/deal/deal.test.ts`. It reads the dictionaries generated in `.intlayer/`; in a new worktree or after editing a `*.content.ts`, run `bunx vp run intlayer` first (`test:unit` does so itself).
- Everything, stories included: `bunx vp run test`.
