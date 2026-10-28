---
name: writing-stories
description: "Use when writing or editing a Storybook story or story test (`*.stories.svelte`), adding a component, or changing `.storybook/`."
paths:
  - "**/*.stories.svelte"
  - ".storybook/**"
---

# Writing stories

Every story is a test. `@storybook/addon-vitest` runs it in Chromium as part of `bunx vp run test`: it renders the story, runs its `play` function and an axe check (`a11y.test: "error"`). A failing assertion or an a11y violation fails the run.

## Where and how

- The story sits next to its component: `Foo.svelte` → `Foo.stories.svelte`.
- Titles mirror the folder:
  - `UI/<Name>` for `src/lib/components/ui/`
  - `<Domain>/<Name>` for `src/lib/<domain>/components/` (`Deal/DealSection`)
  - Legacy components still use `Components/<Name>` and `Gig/<Name>` until they move.
- Write the story with its `play` function before the component, or before the change. Watch it fail first.
- Svelte CSF (v5): `defineMeta` in `<script module>`, then one `<Story>` per state.

```svelte
<script module lang="ts">
  import { asRole, gigDetail } from "#lib/testing/fixtures.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import HospitalitySection from "./HospitalitySection.svelte";

  const { Story } = defineMeta({
    title: "Gig/HospitalitySection",
    component: HospitalitySection,
    args: { gig: gigDetail({ catering: 1 }), errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Catering vor Ort")).toBeVisible();
  }}
/>

<Story name="Editing" args={{ editing: true }} play={async ({ canvas }) => { … }} />

<Story name="Viewer" parameters={asRole("viewer")} play={async ({ canvas }) => { … }} />
```

- Components that need children or snippets: write a shared `{#snippet template(args: …)}` and pass `{template}` to each `<Story>`, or use `<Story asChild>` with static markup (see `ListEditor.stories.svelte`, `Section.stories.svelte`).
- Cover the main states: empty, filled, editing (`args={{ editing: true }}` on sections), invalid (`errors`), viewer.

## Data

- Use the faker factories in `#lib/testing/fixtures.js`. Migrated domains use `build<Dto>()` names; legacy factories still use `gigDetail`, `timetableEntry`, `car`, and so on.
- Factories build DTOs: they import only `*.types.ts` from the domains and return `v.parse(dtoSchema, …)`, so a story can never hold data the server could not send.
- Never import anything from a `server/` folder in a story or fixture, including `#lib/server/testing.js`.
- Pass only what the story depends on as overrides; let faker fill the rest. Assert against the fixture values (`canvas.getByText(act.name)`), not hard-coded copies.
- `faker.seed()` runs in `.storybook/preview.ts`.

## Mocking SvelteKit

- The user role for `allowed()`: stories run as `editor` by default. Use `parameters={asRole("viewer")}` or `asRole("admin")`.
- `$app/state`: `parameters.sveltekit_experimental.state.page` sets `page.data`, `page.url` and so on (see `Header.stories.svelte`). This replaces the default user, so include it via `asRole(...)`.
- `$app/forms`: aliased to `#lib/testing/forms.js`, where `enhance` runs the component's submit callback with a success result. For a failure, set it in the story: `beforeEach={() => { setActionResult({ type: "failure", status: 400 }); }}`. It resets before every story.
- `$app/navigation` and link clicks are mocked by `@storybook/sveltekit` and log to the Actions panel.
- Native dialogs: `spyOn(globalThis, "confirm").mockReturnValue(true)` inside `play`.

## play functions

- Get `canvas`, `canvasElement`, `userEvent` and `args` from the context; get `expect`, `fn` and `spyOn` from `storybook/test`.
- Query the way a user sees the page: `getByRole` with the German accessible name (`{ name: "Speichern" }`), `getByLabelText`, `getByText`. Assert what the user perceives (`toBeVisible`, `toHaveValue`, `toBeDisabled`, `aria-pressed`, `aria-current`), never CSS classes.
- `findBy…` for anything that appears after a submit. No fixed sleeps.
- List sections post one JSON hidden field: check it with `posted(canvasElement, "entries")` from `#lib/testing/dom.js`.
- Number inputs: type a German decimal comma (`"1250,5"`) and assert the live result as the user sees it, e.g. `/^1\.250,5\s€$/` (`Intl` uses a non-breaking space). Parsing itself is unit-tested in `forms.test.ts`.
- Callback props: pass `fn()` in `args` and assert `toHaveBeenCalledOnce()`.
- Don't silence an a11y failure; fix the component. Contrast and link-in-text issues are real.

## Running

- All story tests: `bunx vp test run --project storybook`
- One file: `bunx vp test run --project storybook src/lib/components/Field.stories.svelte`
- Interactively: `bunx vp run storybook` and open the Interactions and Accessibility panels.
- First run on a new machine: `bunx playwright install chromium`.
