---
status: accepted
date: 2026-11-28
supersedes:
superseded-by:
paths: ["src/lib/ids.ts", "src/lib/server/db.ts", "src/lib/server/forms.ts", "src/lib/forms.ts"]
---

# Every id is a branded type

## Context

Every id was a plain `string`. Services take several ids side by side (`releaseGuest(tx, gigId, userId)`, `unlinkContact(db, gigId, contactId)`), and DTOs, routes and components pass ids of every entity around, so a venue id fits wherever a gig id is expected. Form ids were checked as UUIDs at runtime (`postedId`), DTO ids were not. Zod, which already defines every Input and DTO, can brand a schema's output type at no runtime cost beyond the parse.

## Options

- **Plain strings**: no ceremony, but the compiler can't tell one entity's id from another's.
- **Brands only at the edges** (`postedId`, DTOs): catches mix-ups in props, but services still take `string`.
- **Every id branded, one Zod schema per entity**: ids are typed from the form, path or `newId()` to the DTO.
- **Branded ids from the Prisma contract**: would remove the boundary parse, but Prisma 8 emits `string` for `String` columns and has no type override.

## Decision

Every id is branded. `src/lib/ids.ts` holds one schema per entity, `xIdSchema` → `XId` (`gigIdSchema` → `GigId`), built as `z.uuid().brand<"GigId">()`. The session id (a token hash) and the Discord message id are `z.string()` brands. Acts that migration `20261126T0858_lineup_rows_are_acts` created carry 32 hex digits instead of a UUID, so `actIdSchema` accepts that form too, until a migration that changes the schema anyway rewrites them. No signature, DTO, Input, map key or prop holds an id as `string`.

- New ids: `newId(gigIdSchema)`, and `positioned(schema, parent, rows)` for list rows.
- Posted ids: `postedId(schema, formData, field?)` (400), optional form fields `optionalId(schema)`.
- Path ids: `routeId(schema, params.id, subject)`, which answers a malformed id with the subject's 404.
- DTO and Input schemas use the id schemas, so mappers brand through their `parse`.
- Prisma rows still carry `string`. A service that hands a row's id onward parses it with the entity's schema; a branded id goes into a query as it is.
- Test data: `fakeId("gig")` from `#lib/testing/ids.js`.

## Consequences

- Good: passing a venue id as a gig id, or swapping `gigId` and `userId`, is a type error.
- Good: every id that enters from a form, a path or JSON is checked as a UUID (or a legacy act id).
- Bad: rows carry `string`, so services parse ids they read from the database before passing them on.
- Bad: brands can't tell two ids of the same entity apart (`handOverSeats(tx, fromId, toId)`).
- Bad: a malformed id in a path now answers 404 before any service runs, also for idempotent deletes. A malformed posted id in a form field is a field error (400) instead of a service's "not found" or a silent drop.
- Bad: most modules import one more file (`#lib/ids.js`), so the import limit rises by one (11, and 21 for components and route servers).
