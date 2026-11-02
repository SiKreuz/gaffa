---
paths:
  - "src/**/*.ts"
  - "**/*.svelte"
---

# TypeScript

- No `as` except `as const`, no `!`, no `any`. Parse untrusted strings with Zod; never cast them.
- Never hand-write a type a schema or the Prisma contract defines. Inputs and DTOs are `z.output<…>`.
- `type`, not `interface`. Function declarations. At most 4 params and 20 statements.
- Files are camelCase/PascalCase with role suffixes: `deal.schema.ts`, `deal.types.ts`, `deal.service.ts`, `deal.mapper.ts`.
- Inside a domain folder, import siblings relatively without extension (`../car.schema`). Everything else goes through `#lib/<path>.js` with an explicit extension. No barrel files.
- Identifiers are English. Visible text lives only in `*.content.ts` dictionaries (German and English).
- No comments, except one line for a non-obvious constraint. No TODOs.

Detail: the `typescript` skill.
