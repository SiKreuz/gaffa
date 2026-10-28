---
paths:
  - "src/**"
---

# Architecture

- Code lives in a domain folder `src/lib/<domain>/`. Server-only code goes in `src/lib/<domain>/server/`, domain-free UI primitives in `src/lib/components/ui/`, and infrastructure in `src/lib/server/`.
- Data flows one way: action → `parseForm(inputSchema)` → service(Input) → mapper → DTO → `load` → props.
- Client code (components, `+page.svelte`, shared modules) never imports from a `server/` folder, not even `import type`.
- Input types and DTO types are `v.InferOutput` of a Valibot schema. Never hand-write them or derive them with `ReturnType`.
- Prisma row types (`Models`, `Scalars`, `Shape`, `ResultType`, re-exported by `#lib/server/db.js`) appear only in `server/`.
- Read mappers name every DTO field and end in `v.parse(dtoSchema, …)`. Don't spread rows.
- Business rules live in `<domain>.ts`, never in a route or a `.svelte` file.
- Action failures are `fail(400, { section?, errors, values })`. A missing record is a 404.

Detail (layout, the four type kinds, mapper and action recipes): the `architecture` skill.
