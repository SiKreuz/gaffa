---
paths:
  - "src/**"
---

# Architecture

- Code lives in a domain folder `src/lib/<domain>/`. Server-only code goes in `src/lib/<domain>/server/`, UI primitives in `packages/ui` (`@gigorga/ui`), domain-free app components in `src/lib/components/`, and infrastructure in `src/lib/server/`.
- Data flows one way: action → `parseForm(inputSchema)` → service(Input) → mapper → DTO → `load` → props.
- Client code (components, `+page.svelte`, shared modules) never imports from a `server/` folder, not even `import type`.
- Input types and DTO types are `z.output` of a Zod schema. Never hand-write them or derive them with `ReturnType`.
- Prisma row types (`Models`, `Scalars`, `Shape`, `ResultType`, imported through `#lib/server/db.js`) appear only in `server/`.
- Read mappers name every DTO field and end in `dtoSchema.parse(…)`. Don't spread rows.
- Business rules live in `<domain>.ts`, never in a route or a `.svelte` file.
- Action failures are `fail(400, { section?, errors, values })` built with `invalid()`/`failure()`. A missing record is a 404: lookups return `undefined`, updates by id return `false`. Removals are idempotent and never 404.
- Redirects and internal links go through `resolve()` from `$app/paths`.

Detail (layout, the four type kinds, mapper and action recipes): the `architecture` skill.
