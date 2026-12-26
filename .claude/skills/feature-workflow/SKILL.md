---
name: feature-workflow
description: "Use when building a new feature or gig section end to end in Gaffa: the order of work from contract and schema through service, mapper, route and component to tests and commits. Load at the start of feature work, before writing code."
---

# Feature workflow

Build only what is asked, in the order below. Each step starts with its test, and each finished step is a small conventional commit (or a `gh stack add` layer when the work is stacked).

0. **Decisions.** Scan `docs/adr/README.md` for decisions that touch the feature and follow them. If the feature needs a new significant decision, write a `proposed` ADR in the same PR (the `adr` skill).
1. **Contract.** If the data model changes, edit `prisma/contract.prisma`, then emit and plan a migration (the `prisma-migrations` skill).
2. **Input schema.** Add `<domain>/<domain>.schema.ts` with the form's Zod schema and its `XInput` type. Test the parsing edge cases.
3. **DTO schema.** Add `<domain>/<domain>.types.ts` with exactly what the UI shows: booleans, enum unions and nested sections.
4. **Pure logic.** Totals, fallbacks, derived flags and rules go in `<domain>/<domain>.ts`, tested with `test.for` tables.
5. **Service and mapper.** Add `<domain>/server/<domain>.service.ts` and `<domain>.mapper.ts`. Test the service against the temp DB, asserting on the returned DTO.
6. **Route.** In `+page.server.ts`, `load` returns DTOs, and actions do `parseForm` → service → `{ section, success }`, `fail(400, invalid(result, section))`, or `error(404, …)` when the service reports an unknown id. A gig section's action name, element id and `section` are the same English word. Add each new route and action to the access table in `src/lib/user/permissions.routes.test.ts` (the `architecture` skill says how to choose the access).
7. **Component.** Write the story with `play` functions first, covering the states empty, filled, editing, invalid and viewer. Then build the component until the stories pass (the `writing-stories` and `svelte-conventions` skills).
8. **Wire up.** Use the component in the page. Editing UI is hidden behind `allowed("edit")`; `Section` and `SectionForm` follow `requiredAction` for their action through `mayPost()`.
9. **Check.** Run `bunx vp run test` and `bunx vp run check`. For UI changes, also run the app (`bunx vp run dev`) and look at the change in light and dark mode, and publish a Storybook review of the affected stories (`writing-stories` skill) (ADR-0010).
10. **Changeset.** Describe the feature for the people who use it in `.changeset/<what-changed>.md` (`.changeset/README.md`). In a stack, only the PR that makes it usable does; the `feat` and `fix` PRs below add an empty one.

## Common mistakes

- Returning a Prisma row from `load`, or typing a prop with a server type.
- Putting a rule in the `.svelte` file because only one component needs it today.
- Adding the field to the DTO without adding it to the DTO schema. The mapper's `.parse` then strips or rejects it.
- Building the polished view before the empty and error states.
- One big commit at the end.
