---
name: architecture
description: "Use when adding or changing server code, a service, a mapper, a schema, DTO types, a route's load or form action, or when deciding where code belongs. Covers domain folders, the client/server contract (Zod input schemas, Zod DTO schemas, Prisma row types, mappers) and the form-action shape."
paths:
  - "src/lib/**/*.ts"
  - "src/routes/**/*.ts"
  - "src/hooks.server.ts"
---

# Architecture

The must-follow rules are injected from `.claude/rules/architecture.md`; this skill holds the detail.

## Domain folders

```
src/lib/
  <domain>/
    <domain>.schema.ts     Zod input schemas (what a form posts) + their Input types
    <domain>.types.ts      Zod DTO schemas (what the client receives) + their types
    <domain>.ts            pure domain logic (no I/O), with <domain>.test.ts;
                           a domain may split it into named modules (user/permissions.ts)
    components/            the domain's components, each with a story
    server/
      <domain>.service.ts  Prisma queries: takes Inputs, returns DTOs
      <domain>.mapper.ts   row → DTO, Input → row data
  components/ui/           domain-free primitives (Field, Select, Section, ListEditor …)
  server/                  db.ts, context.ts, config.ts, oidc.ts, authCookies.ts, testing.ts
  forms.ts                 Zod field helpers + parseForm, shared by every schema
  format.ts, labels.ts     German formatting and display labels
```

Domains: `gig`, `deal`, `travel`, `tech`, `hospitality`, `tour`, `venue`, `contact`, `song`, `user`, `settings`.

- SvelteKit 3 treats any path segment named `server` as server-only, so `<domain>/server/` can never reach the browser bundle. Type-only imports pass that guard, so lint forbids `server/` imports from client code too.
- Cross-domain logic lives in the domain that owns the rule. A domain may import another domain's `*.types.ts`, `*.schema.ts` and `<domain>.ts`. A service may call another domain's service; it never queries another domain's tables. For example, routing asks the gig service to save distances.
- Routes stay thin. `load` calls services and returns DTOs; an action parses, calls a service and returns a result. Rules, defaults and derived values belong in `<domain>.ts`, never in a route or a `.svelte` file.

## The contract: four kinds of types

| Kind         | Where                | Made from                                                   | Used by                                  |
| ------------ | -------------------- | ----------------------------------------------------------- | ---------------------------------------- |
| Input        | `<domain>.schema.ts` | `z.output<typeof xInputSchema>`                             | actions, services                        |
| DTO          | `<domain>.types.ts`  | `z.output<typeof xSchema>`                                  | `load` return, component props, fixtures |
| Row          | only in `server/`    | `Scalars<Models.X>`, `Shape<…>`, `ResultType<typeof query>` | services, mappers                        |
| Domain value | `<domain>.ts`        | plain `type` next to the logic                              | pure functions                           |

- Never hand-write a type that a schema or the contract already defines.
- Never derive a DTO type from a function (`Awaited<ReturnType<typeof getGig>>`).
- Never let a row cross into a route or a component.
- Import Prisma types through `#lib/server/db.js`, which re-exports `Models`, `Scalars`, `Shape` and `ResultType`. The underlying paths are `@prisma/orm-sqlite/family-contract/types` and `@prisma/orm-sqlite/components/runtime`.

### DTO schemas

- Shape the DTO for the UI: booleans instead of 0/1 flags, `z.enum(keys(labels))` for enums, only the fields the UI reads, and gig sections as nested objects.
- Naming:
  - `xSchema` → `X`: the entity itself, also when it is embedded in another DTO.
  - `xSummarySchema` → `XSummary`: a list row or picker entry.
  - `xDetailSchema` → `XDetail`: the entity plus related rows, for its own page (`VenueDetail` = `Venue` + gigs).
  - Input schemas are `xInputSchema` → `XInput`.

```ts
export const carSchema = z.object({
  id: z.string(),
  name: z.string(),
  consumption: z.number(),
  fuel: z.enum(keys(fuelTypes)),
  standard: z.boolean(),
});
export type Car = z.output<typeof carSchema>;
```

### Mappers

Every read mapper ends in `dtoSchema.parse(…)`, so a broken contract fails on the server instead of rendering odd UI.

```ts
export function toCar(row: Scalars<Models.Car>): Car {
  return carSchema.parse({
    id: row.id,
    name: row.name,
    consumption: row.consumption,
    fuel: row.fuel,
    standard: row.standard === 1,
  });
}
```

- ❌ `return { ...row, standard: row.standard === 1 }`. A spread forwards every new column to the client.
- ✅ Name each field the DTO has.
- A write mapper exists only when it converts or renames, e.g. booleans → 0/1, or `soundEngineer` → `soundEngineerId` + `houseEngineer`. Otherwise spread the Input into the ORM call.
- Mappers get no separate spec: service tests cover them.

## Services

- Signature: `(db: Db | Reader, …args) => Promise<Dto>`. Writes go through `transaction()` from `#lib/server/db.js` (the write queue that keeps SQLite free of `SQLITE_BUSY`).
- Ordered child lists (timetable, backline, …) are replaced wholesale: `deleteAll()` the old rows, then `createAndCount(positioned({ gigId }, rows))`. IDs come from `newId()` (UUIDv7).
- A lookup that finds nothing returns `undefined`; the route turns that into `error(404, "… nicht gefunden")`. An update or delete of an unknown id is a 404 too, never a silent no-op.
- Sort names with `byName` from `#lib/sort.js` (German collation), never an inline `localeCompare`.

## Routes and form actions

```ts
export const actions: Actions = {
  deal: async ({ params, request }) => {
    const result = parseForm(dealInputSchema, await request.formData());
    if (!result.success) return fail(400, { section: "deal", ...result });
    await updateDeal(getDb(), params.id, result.data);
    return { section: "deal", success: true as const };
  },
};
```

- Every failure has the shape `{ section?, errors, values }` (`FormFailure` in `#lib/forms.js`). A non-field message goes into `errors._`.
- List sections post one JSON hidden field, which a `jsonList(...)` field in the input schema parses.
- Redirects and links use `resolve()` from `$app/paths`.
- Validate query params with a schema too: `z.enum(keys(gigStatuses)).safeParse(url.searchParams.get("status"))`, never `as`.
- Mutations are form actions with `use:enhance`. `+server.ts` is only for `/healthz` and `/auth/callback`. Remote functions stay off until they leave `experimental`.

## Migration status

`src/lib/server/services/*`, `src/lib/components/gig/*` and the root-level schemas in `src/lib/forms.ts` are the legacy layout. The `cleanup/*` stack moves them domain by domain. When you touch legacy code, move it rather than extending it.
