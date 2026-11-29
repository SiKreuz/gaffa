---
name: typescript
description: "Use when writing or editing TypeScript in src/: type assertions and narrowing, Zod schemas and inferred types, naming, comments, error handling, and what the strict Oxlint config expects."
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

## Zod

```ts
export const venueInputSchema = z.object({
  name: required("nameRequired"),
  capacity: integer,
  website: text(500),
});
export type VenueInput = z.output<typeof venueInputSchema>;
```

- Zod 4 (`import { z } from "zod"`). Build input schemas from the field helpers in `#lib/forms.js` (`text`, `required`, `time`, `checkbox`, `number`, `integer`, `requiredNumber`, `isoDate`, `jsonList`, `oneOf`, `optionalId(schema)`). They handle trimming, the German decimal comma and empty strings.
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

None, unless the code is untypical and correct as written: a load-bearing statement order, a workaround for a named upstream bug, or a value that must match something elsewhere. Write those as one present-tense line naming the constraint. A comment you want is usually a naming problem: extract a named `const` or function instead. No `TODO`/`FIXME`; open an issue.

## Errors

- Expected failures are values: `parseForm` results, `undefined` for a lookup that finds nothing, `false` for a write to an unknown id, `{ ok: false, message }` from external calls (routing). Routes turn them into `fail()`/`error()`.
- Throw only for programmer errors and broken invariants (an unknown enum value from the DB, a failed DTO parse).
- Never swallow an error silently. `catch` only where you handle it, and use `unknown` in catch callbacks.
- Await every promise you own. Don't `void` it to silence lint.
