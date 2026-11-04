---
status: accepted
date: 2026-11-04
supersedes:
superseded-by:
paths: ["src/lib/server/softDelete.ts", "src/lib/server/db.ts", "prisma/contract.prisma"]
---

# Soft delete through a Prisma middleware

## Context

Deleting a user dropped the row, so their next Pocket ID login recreated them (#153). The row has to stay, keyed by its OIDC subject, but disappear from everything else: lists, RSVPs, headcounts, checklist ticks, the calendar feed and sessions. Prisma 8 has no built-in soft delete; it suggests filtering by hand or in middleware.

## Options

- **Filter `deletedAt: null` by hand**: explicit, but every read, include and update of the model has to remember it.
- **A custom collection class (`User.existing()`)**: one name for the filter, but it still has to be called, and includes don't get it.
- **A `beforeCompile` middleware**: rewrites the SQL of every statement.

## Decision

We use the middleware (`src/lib/server/softDelete.ts`, registered in `createDb`). Every table with a nullable `deleted_at` datetime column is soft-deletable:

- SELECTs get `deleted_at IS NULL`, including relations at any depth (a to-one relation to a deleted row reads as `null`) and joins.
- A DELETE becomes an UPDATE that stamps `deleted_at`.
- A query whose own `where` names `deletedAt` is left as written, which is how deleted rows are read on purpose. A row is restored by clearing `deleted_at` through such a query.
- The ORM's `update()` finds its row with a SELECT first, so it skips deleted rows unless its filter names `deletedAt`. `updateAll()` and raw SQL are not scoped.

## Consequences

- Good: services write plain `delete()` and plain reads. Adding a `deleted_at` column makes a model soft-deletable with no other code.
- Good: a related row that points at a deleted one sees `null`, just as `onDelete: SetNull` used to.
- Bad: behaviour is implicit. A reader of a service can't see the filter.
- Bad: `onDelete: Cascade` no longer fires for soft-deletable tables. Dependants have to be removed explicitly or hidden through the relation.
- Bad: raw SQL is not rewritten, and the middleware depends on the AST of the Prisma 8 release candidate, so a Prisma upgrade can break it. The tests in `softDelete.test.ts` catch that.
