---
status: accepted
date: 2026-10-18
supersedes:
superseded-by:
paths: ["prisma/**", "src/lib/server/db.ts", "src/lib/**/server/*.service.ts"]
---

# SQLite via Prisma 8, with all writes queued through transaction()

## Context

Recorded retroactively from the initial commit and `src/lib/server/db.ts`. GigOrga is a small app for one band, run as a single container. The data model is relational (gigs, tours, venues, contacts, cars), and the data has to survive container restarts under `DATA_DIR`.

Prisma's SQLite driver opens a new connection for each transaction (with `foreign_keys=ON` and `busy_timeout=5000`), so overlapping writes fail with `SQLITE_BUSY`.

## Options

- **SQLite file under `DATA_DIR`**: no extra service, a backup is copying one file.
- **Postgres**: an extra service to run, back up and upgrade, for no gain at this size.
- **Retry on `SQLITE_BUSY`**: hides the problem and makes write order unpredictable.
- **Queue all writes in the process**: one writer at a time, reads stay concurrent.

## Decision

The database is a SQLite file accessed through Prisma 8 (`@prisma/orm-sqlite`). It is put into WAL mode once at startup. Every write goes through `transaction()` in `src/lib/server/db.ts`, which chains it after the pending writes. Multi-row deletes use `deleteAll()`; `delete()` removes a single row.

## Consequences

- Good: no database server, trivial backups, fast tests against a temp file.
- Good: no `SQLITE_BUSY` from concurrent form posts.
- Bad: the queue only works within one process, so the app cannot scale to several instances on the same file.
- Bad: Prisma 8 is a release candidate, with planner quirks (for example, no enum value removal) that we work around.
