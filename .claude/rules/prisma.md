---
paths:
  - "prisma/**"
  - "prisma.config.ts"
---

# Prisma

- Edit `prisma/contract.prisma` only. `contract.json`, `contract.d.ts`, `ops.json` and snapshots are emitted; never hand-edit them.
- The workflow is emit, then `migration plan --name <slug>`, review `ops.json`, then `db migrate`, which moves `migrations/app/refs/db.json`: commit it too, the next plan starts there. Answer data-loss questions explicitly with `--delete`/`--rename`/`--convert`.
- Hand-write only backfills and data transforms in `migration.ts`, then self-emit.
- Never `db update`, reset, or delete `data/*.db` or merged migrations.
- Flags are `Boolean` (stored as 0/1), IDs are UUIDv7 strings, and money is `Float` euros. Keep enums in sync with `src/lib/enums.ts` (keys) and `src/lib/enums.content.ts` (labels).

Detail: the `prisma-migrations` skill. Prisma 8 API: the `prisma-8` skill.
