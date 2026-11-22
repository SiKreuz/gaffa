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
      <domain>.mapper.ts   row → DTO, Input → row data; a mapper may move to its own
                           <name>.mapper.ts when the import limit forces it
                           (gig/server/gigDetail.mapper.ts)
  components/              domain-free, app-aware components built from @gaffa/ui
                           (Section, SectionForm, ListEditor, ConfirmButton …)
  server/                  db.ts, context.ts, config.ts, oidc.ts, authCookies.ts, testing.ts
  testing/                 browser-safe fixtures and story helpers
  forms.ts                 Zod field helpers, parseForm, failure, sectionErrors
  server/forms.ts          invalid, message, notFound, postedId, sectionAction (translate per request)
  format.ts                formatter(locale): dates, money, numbers
  *.content.ts             common, enums, messages, navigation dictionaries
  i18n/                    locale resolution, LocaleProvider, LanguageToggle, useFormat
  enums.ts, sort.ts        enum keys as tuples, German sorting
src/routes/<path>/
  +page.server.ts          load and actions
  <name>.server.ts         route-only server code split out of +page.server.ts
                           (gigs/[id]/sections.server.ts holds the gig section actions)
```

Domains: `gig`, `attachment`, `deal`, `travel`, `tech`, `hospitality`, `tour`, `venue`, `act`, `contact`, `song`, `rehearsal`, `user`, `settings`.

Logic that several domains share without owning data lives in a plain module folder with no `server/`: `rsvp/` (answer schema, roster and answer lookup for anything members answer) and `ical/` (feed envelope, line folding, escaping, event time lines). Domains build their own events or rosters on top of them.

- SvelteKit 3 treats any path segment named `server` as server-only, so `<domain>/server/` can never reach the browser bundle. Type-only imports pass that guard, so lint forbids `server/` imports from client code too. The same holds for a `*.server.ts` file next to a route.
- Cross-domain logic lives in the domain that owns the rule. A domain may import another domain's `*.types.ts`, `*.schema.ts` and `<domain>.ts`. A service may call another domain's service; it never queries another domain's tables. For example, routing asks the venue service to store geocoded coordinates (`setVenueLocation`).
- When one domain's transaction must write or check another domain's rows, the owning service exports a helper that takes the transaction: `addStandardCars(tx, gigId)` (travel) and `addDefaultBackline(tx, gigId)` (tech) run inside `createGig`, and `hasGig(tx, id)` (gig) guards `updateSetlist`. The caller passes its `tx`, so everything commits or rolls back together.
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
- Import Prisma types through `#lib/server/db.js`, which re-exports `Models` and `Scalars`; add `Shape` or `ResultType` to those re-exports when a service first needs them. The underlying paths are `@prisma/orm-sqlite/family-contract/types` and `@prisma/orm-sqlite/components/runtime`.

### DTO schemas

- Shape the DTO for the UI: booleans instead of 0/1 flags, `z.enum(gigStatuses)` (a tuple from `enums.ts`) for enums, only the fields the UI reads, and gig sections as nested objects.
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
- Not found is a value, never a silent no-op and never a thrown error:
  - A lookup that finds nothing returns `undefined`.
  - A write by id (update, link, list replacement) returns `Promise<boolean>`: `true` when the target row existed. The ORM's `update()` resolves to the row or `null`, so `(await tx.orm.Car.where({ id }).update(input)) !== null`. A list replacement checks its parent first (`if (!(await hasGig(tx, gigId))) return false;`).
  - The route turns `undefined`/`false` into `notFound("<subject>")` (`#lib/server/forms.js`).
  - Removals (delete, archive, unlink) are idempotent and return `Promise<void>`: removing what is already gone does nothing, so a double submit lands where the first one did.
- Sort names with `byName` from `#lib/sort.js` (German collation), never an inline `localeCompare`.

## Routes and form actions

```ts
export const actions: Actions = {
  deal: async ({ params, request }) => {
    const result = parseForm(dealInputSchema, await request.formData());
    if (!result.success) return fail(400, invalid(result, "deal"));
    if (!(await updateDeal(getDb(), params.id, result.data))) notFound("gig");
    return { section: "deal", success: true as const };
  },
  route: async ({ params }) => {
    const result = await routeToGig(getDb(), { ...config, fetch }, params.id);
    if (!result.ok) return fail(400, failure(message(result.message), "travel"));
    return { section: "travel", success: true as const };
  },
};
```

- Every failure is `fail(400, FormFailure)`, shaped `{ section?, errors, values }`. Build it with `invalid(result, section?)` (`#lib/server/forms.js`, translates the field errors) from a failed `parseForm`, or `failure(message(id), section?)` for a message that belongs to no field; that message lands in `errors._`.
- `section` names the form when a page has several. On the gig page it equals the action name and the section's element id (`timetable`, `travel`, `tech`, `accommodation`, …). Success results carry the same `section`. Pages read their errors with `sectionErrors(form, section)`.
- An id posted in form data (a hidden `id`, `contactId`) is read with `postedId(formData, field?)` (`#lib/server/forms.js`), which parses a UUID and answers 400 otherwise. Never fall back to `""`.
- List sections post one JSON hidden field, which a `jsonList(...)` field in the input schema parses.
- Redirects and internal links use `resolve()` from `$app/paths` (`redirect(303, resolve("/gigs/[id]", { id }))`), never a hand-built path. Append a query string to the resolved path: `` `${resolve("/login")}?error` ``.
- Validate query params with a schema too: `z.enum(gigStatuses).safeParse(url.searchParams.get("status"))`, never `as`.
- Mutations are form actions with `use:enhance`. `+server.ts` is only for `/healthz`, `/auth/callback`, the iCal feed `/calendar/[token].ics`, the brand-colored `/favicon.svg` and `/apple-touch-icon.png` (ADR-0016; the uploaded app icon when one is set, ADR-0017), the band logo `/branding/logo` (ADR-0013) and GET-only file downloads (ADR-0012). Remote functions stay off until they leave `experimental`.
- An upload posts one file per request to a form action. `parseForm` passes `File` entries to the schema (never back as `values`), so the input schema validates the file itself.
- Every route and form action has a row in the access table of `src/lib/user/permissions.routes.test.ts` (`anyone`, `signedIn`, `edit`, `manageUsers`). A new or renamed one fails that test until you add it. Choose the access on purpose: when the default from `requiredAction()` / `isPublicPath()` is wrong, change `permissions.ts` (with a case in `permissions.test.ts`), never just the table. Every path under `/calendar/` is public by pattern, so only the feed lives there.
