---
name: prisma-migrations
description: "Use when changing prisma/contract.prisma, planning or applying a migration, writing a backfill, signing a database, or upgrading Prisma in Gaffa. Project-specific workflow on top of the general prisma-8 skill."
paths:
  - "prisma/**"
  - "prisma.config.ts"
---

# Prisma migrations (Gaffa)

The must-follow rules are injected from `.claude/rules/prisma.md`. For anything about the Prisma 8 API itself, load the `prisma-8` skill: it ships with the installed package and matches its version.

## Changing the schema

1. Edit `prisma/contract.prisma` (PSL, `// use prisma-8`).
   - The `capabilities` block names the SQLite version and driver the contract needs. Changing it means signing every database again.
   - IDs are `String @id`, filled with `newId(schema)` (UUIDv7) in the service; add the entity's branded id schema to `src/lib/ids.ts` (ADR-0031).
   - Flags are `Boolean` with `@default(false)` or `@default(true)`; SQLite stores them as 0/1 integers.
   - Enums are `enum X { @@type("sqlite/text@1") … }`; keep their keys in `src/lib/enums.ts` and their labels in `src/lib/enums.content.ts` in sync.
   - Money is `Float` in euros.
   - A moment in time is `Instant` (`DateTime(as: temporal)`, declared in the `types` block), never a plain `DateTime`. A calendar day is `Day` (`Date(as: temporal)`) and a time of day `Clock` (`Time(as: temporal)`, a default written ``@default(time`10:00`)``), never a `String`; an optional one is nullable, never `""`, which the codecs refuse to read. A soft-deleted table's `deletedAt` must be `Instant?`: the soft-delete middleware finds it by its codec, `sqlite/datetime-temporal@1` (ADR-0009, ADR-0045).
2. `bunx --bun prisma contract emit`. This writes `contract.json` and `contract.d.ts`; never edit those by hand.
3. `bunx --bun prisma migration plan --name <snake_slug>`. It writes `prisma/migrations/app/<timestamp>_<slug>/` (`migration.ts`, `ops.json`, `migration.json`) plus a snapshot.
   - It starts from the contract named in `prisma/migrations/app/refs/db.json`, not from the newest migration. The warning `PLAN_ORIGIN_FORKS` means that file is behind: delete the new migration, run `bunx --bun prisma migration ref set db <newest merged migration>` and plan again. Existing databases refuse a forked migration, although it replays from empty.
   - A change that loses data asks first. Answer explicitly with `--delete <Model.field>`, `--rename <Old>:<New>` or `--convert <Model.field>`; never guess.
   - A new required column gets a temporary value. To fill it from existing data, use `--backfill <Model.field>`.
4. Review `ops.json`. SQLite changes most columns by rebuilding the table (`recreateTable`), which is expected.
5. Edit `migration.ts` only to fill placeholders, data transforms and backfills. Then self-emit with `bun prisma/migrations/app/<dir>/migration.ts`. Never hand-edit `ops.json`.
6. `bunx vp run migrate` (`prisma db migrate`) applies the migration locally and moves `refs/db.json` to it. The service tests migrate an empty DB once per worker, so `bunx vp run test:unit` proves the migration replays from empty.
7. Commit the contract, the emitted files, the migration, the snapshot and `refs/db.json` together, in one `feat:`/`fix:` commit with the code that needs them.
   - Snapshots can't be regenerated, so never gitignore or delete them. `.gitattributes` marks the generated files (`contract.json`/`.d.ts`, snapshots, `ops.json`, `migration.json`) as `linguist-generated`, so GitHub collapses them in PR diffs; review `contract.prisma` and `migration.ts`.

### When `main` added a migration too

Both migrations start from the same contract, so `refs/db.json`, `contract.json` and `contract.d.ts` conflict. An existing database can follow only one of them, so plan yours again on top of `main`'s:

1. Resolve `contract.prisma` to hold both changes, and take `main`'s `refs/db.json`, `contract.json` and `contract.d.ts`.
2. Delete your migration directory, which isn't merged yet; keep any hand-written backfill for the new one.
3. Go through steps 2 to 5 above again: emit, plan, review, and put the backfill back.
4. Your local database has the deleted migration, so `migrate` refuses it (`SIGNATURE_NOT_IN_GRAPH`). Move the worktree's `data/` aside, copy the main checkout's `data/` in its place, then run `bunx vp run migrate`.

## Don'ts

- Don't run `prisma db update` against `data/`; settings ask before it runs. The app's database changes only through committed migrations, because the Docker image runs `scripts/migrate.ts` on start (ADR-0051).
- Never delete `data/*.db`, reset a database, or delete a migration that has been merged.
- Never rename a column without `--rename`. The planner would otherwise drop and re-add it, losing the data.

## Upgrading Prisma 8

Bumps arrive as Renovate PRs (`chore(deps): update prisma`). Follow `references/upgrade-app.md` in the `prisma-8` skill:

1. Walk the `upgrading/app/upgrades/<from>-to-<to>/instructions.md` chain. SQLite is Early Access, so any release may change it.
2. For each step, move every `@prisma/orm-*` entry, `prisma` and the patch to its version together and install.
3. Run the scripts it names from the project root.
4. Re-emit.
5. Adapt the code.

When an upgrade changes the storage hash of the existing migrations or the profile hash of the contract, every database needs a one-time `prisma db sign` before the new image migrates it (rc.18 → rc.21 and rc.25 → 8.0.1 did). It signs only a database that has every migration, so start the previous image once before. Put both deploy steps in the PR description, in "Upgrading" in the README and in a `major` changeset (so the title is `chore(deps)!: …`), with a backup before them if the upgrade can't be rolled back (ADR-0048). The image has no Prisma CLI (ADR-0051), so ship the sign step as a script on the control client's `dbSign()` and test it on a copy of a real database. For a local database: `bunx --bun prisma db sign --no-advance-ref`, then `bunx vp run migrate`.

## Types in code

Row types come from the contract, re-exported by `#lib/server/db.js`:

- `Models.Gig`
- `Scalars<Models.Gig>` (a default fetch)
- `Shape<Models.Gig, { "+": "venue" }>`
- `ResultType<typeof query>` (any query)

Enum columns type as their member unions. See the `architecture` skill for how rows become DTOs.
