---
paths:
  - "src/**/*.ts"
  - "**/*.svelte"
---

# TypeScript

- No `as` except `as const`, no `!`, no `any`. Parse untrusted strings with Zod; never cast them.
- Every id is branded (`GigId`, `VenueId`, … from `#lib/ids.js`); no id is typed `string`. Brand a row's id with its schema's `parse`, never with `as` (ADR-0031).
- Never hand-write a type a schema or the Prisma contract defines. Inputs and DTOs are `z.output<…>`.
- `type`, not `interface`. Function declarations. At most 4 params and 20 statements.
- Files are camelCase/PascalCase with role suffixes: `deal.schema.ts`, `deal.types.ts`, `deal.service.ts`, `deal.mapper.ts`.
- Inside a domain folder, import siblings relatively without extension (`../car.schema`). Everything else goes through `#lib/<path>.js` with an explicit extension. No barrel files.
- Identifiers are English. Visible text lives only in `*.content.ts` dictionaries (German and English).
- No comments, except one line for a non-obvious constraint. No TODOs.
- Server code handles time with Temporal through `#lib/server/clock.js`, never `new Date()` or `Date.now()`. Client code and shared modules (`src/lib/<domain>/*.ts`) stay on `Date` and ISO strings; lint forbids `Temporal` there (ADR-0045).
- Server code that awaits five or more lookups at once names them with `Promise.allKeyed({ venues: listVenues(db), … })` instead of matching positions in `Promise.all`. Browsers below the floor lack it, so lint forbids it in client code.

Detail: the `typescript` skill.
