---
name: typescript
description: "Use when writing or editing TypeScript in src/: type assertions and narrowing, Zod schemas and inferred types, naming, comments, error handling, and what the strict lint config expects."
paths:
  - "src/**/*.ts"
---

# TypeScript

The must-follow rules are injected from `.claude/rules/typescript.md`; this skill holds the detail.

## Types

- No `as`, except `as const`. Narrow with a type guard, a discriminated union or a Zod parse instead. Untrusted strings (form data, URL params, env, JSON) are parsed, never cast.
- A disable comment needs a reason after `--`, or it fails `reportUnusedDisableDirectives` review.
- Ids are branded types from `#lib/ids.js` (`GigId`, `UserId`, …), never `string`, also as map keys and in props (ADR-0031).
- No `!` and no `any`. `unknown` plus narrowing.
- `type`, never `interface` (`consistent-type-definitions`). Annotate by default. Use `satisfies` only when a consumer needs the narrower literal type.
- Types come from their source, never a hand-written copy:
  - an input type from its Zod input schema;
  - a DTO type from its Zod DTO schema;
  - a row type from the Prisma contract;
  - an enum union from `(typeof gigStatuses)[number]` in `src/lib/enums.ts` or the contract (the `architecture` skill has the table).
- Enum keys are the English DB values (`confirmed`, `petrol`). Their display labels come from `src/lib/enums.content.ts`.
- Money is `number` in euros, and so are distances (km) and durations (minutes). Name the unit in the field when it isn't obvious: `durationMin`, `returnKm`.

## Dates and times

Only server code (`server/`, `*.server.ts`, `+server.ts`) uses Temporal; the browser floor has none (ADR-0045).

| Value                                             | Database row                                 | Server code          | DTO and client           |
| ------------------------------------------------- | -------------------------------------------- | -------------------- | ------------------------ |
| A moment (`createdAt`, `settledAt`, an expiry)    | `Temporal.Instant`                           | `Temporal.Instant`   | `Date`                   |
| A calendar day (`date`, `answerBy`, `followUpOn`) | `Temporal.PlainDate`                         | `Temporal.PlainDate` | `"YYYY-MM-DD"`           |
| A time of day (`start`, `checkIn`, the post time) | `Temporal.PlainTime` (`null` where optional) | `Temporal.PlainTime` | `"HH:MM"`, `""` for none |

- Read the clock through `#lib/server/clock.js`: `now()` is the current instant, cut to whole milliseconds because the columns hold milliseconds and Prisma refuses finer ones. `currentDay()` and `currentTime()` are today and the wall clock in Berlin, the band's time zone, not the server's. Never read the time from `Temporal.Now` yourself.
- A service whose answer depends on the time (an expiry check, what counts as today) takes it as a parameter: `at = now()`, or `today: Temporal.PlainDate` from the route (`currentDay()`), so tests pass a fixed one. Stamping a write with `now()` inline is fine.
- Compare with `Temporal.Instant.compare(a, b)` or `a.equals(b)`; `<` and `===` don't work on Temporal objects. Shift with `at.add({ hours: 1 })` or `day.add({ days: 7 })` and count with `today.until(day).days`. Filter day columns with a `PlainDate` (`gig.date.gte(today)`).
- Convert at the edges: a mapper turns an instant into a `Date` with `toDate()` / `toNullableDate()`, a day into text with `dayText()` and a time into `"HH:MM"` with `timeText()` (`""` for none). A posted day becomes a `PlainDate` with `toDay()` in the service, a posted time a `PlainTime` with `toTime()`, or `optionalTime()` where `""` means none; Zod input schemas keep validating strings. A server function reading a DTO's `Date` gets an instant with `fromDate()`.
- A shared rule (`src/lib/<domain>/*.ts`) runs in the browser too, so it keeps taking `Date`. A rule that only asks whether a stamp is set takes `object | null`, which fits both. Hand a row's days to a shared rule as text (`dayText()`, `datedText(row)` from `#lib/gig/server/dated.js` for a gig's date and open day) and turn the answer back with `toDay()`; don't write a Temporal twin of a shared rule. A rule only the server uses lives in `server/` and works with Temporal.

## Zod

```ts
export const venueInputSchema = z.object({
  name: required("nameRequired"),
  capacity: integer,
  website: text(500),
});
export type VenueInput = z.output<typeof venueInputSchema>;
```

- Zod 4 (`import { z } from "zod"`). Build input schemas from the field helpers in `#lib/forms.js` (`text`, `required`, `time`, `checkbox`, `number`, `decimal`, `integer`, `requiredDecimal`, `isoDate`, `jsonList`, `oneOf`, `optionalId(schema)`). They handle trimming, the German decimal comma and empty strings.
- Validation messages are ids from `src/lib/messages.content.ts` (`required("nameRequired")`, `validationMessage("invalidNumber")`); `invalid()` translates them on the server.
- A checkbox that is always posted with its form uses `checkbox` (missing means `false`). A flag a form may leave out, where missing means "unchanged", is `.optional()` instead.
- A schema reshapes only what the form needs to look like. Converting to DB columns is the write mapper's job.

## Naming and files

- Files are camelCase or PascalCase (`unicorn/filename-case`), with role suffixes after a dot: `deal.schema.ts`, `deal.types.ts`, `deal.service.ts`, `deal.mapper.ts`, `deal.test.ts`.
- Name things for domain meaning in English. Visible text lives only in `*.content.ts` dictionaries.
- Functions are declarations (`func-style`). Arrow functions are fine for small inline helpers and callbacks.
- At most 4 parameters and 20 statements per function (lint). Past that, pass a parameter object or extract named steps.
- No barrel files (`oxc/no-barrel-file`). Inside a domain folder, import siblings relatively (`./car.mapper`, `../car.types`). Across domains and from routes, import the defining module through `#lib/…` with an explicit `.js` extension.

## Comments

Write code that needs none: a better name or a small extracted function says it instead. The exception is something a reader would otherwise "fix" and break, such as an order that matters, a bug in a dependency we work around (name it) or a value tied to another place. One line in the present tense says what holds it there. Open work goes into an issue, not a `TODO`.

## Errors

- Expected failures are values: `parseForm` results, `undefined` for a lookup that finds nothing, `false` for a write to an unknown id, `{ ok: false, message }` from external calls (routing). Routes turn them into `fail()`/`error()`.
- Throw only for programmer errors and broken invariants (an unknown enum value from the DB, a failed DTO parse).
- Never swallow an error silently. `catch` only where you handle it, and use `unknown` in catch callbacks.
- Await every promise you own. Don't `void` it to silence lint.
