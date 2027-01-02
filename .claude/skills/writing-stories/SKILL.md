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
  - `UI/<Name>` for the primitives in `packages/ui/src/`
  - `Components/<Name>` for the domain-free components in `src/lib/components/`
  - `<Domain>/<Name>` for `src/lib/<domain>/components/` (`Deal/DealSection`, `Gig/TimetableSection`)
- Write the story with its `play` function before the component, or before the change. Watch it fail first.
- Svelte CSF (built into `@storybook/sveltekit`): `defineMeta` in `<script module>`, then one `<Story>` per state.

```svelte
<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { expect } from "storybook/test";

  import { asRole, buildGigHospitality } from "#lib/testing/fixtures.js";

  import HospitalitySection from "./HospitalitySection.svelte";

  const { Story } = defineMeta({
    title: "Hospitality/HospitalitySection",
    component: HospitalitySection,
    args: { hospitality: buildGigHospitality({ catering: true }), errors: {} },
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
- Cover the main states: empty, filled, editing (`args={{ editing: true }}` on sections), invalid (`errors`, with `errors._` for a message that belongs to no field), viewer.
- A section takes its own slice of the gig (`hospitality`, `deal`, `travel`), never the whole `GigDetail`.

## Data

- Use the faker factories in `#lib/testing/fixtures.js`, named `build<Dto>()` (`buildGigHospitality`, `buildTimetableEntry`, `buildCar`).
- Factories build DTOs: they import only `*.types.ts` from the domains and return `dtoSchema.parse(…)`, so a story can never hold data the server could not send.
- Never import anything from a `server/` folder in a story or fixture, including `#lib/server/testing.js`.
- Pass only what the story depends on as overrides; let faker fill the rest. Assert against the fixture values (`canvas.getByText(act.name)`), not hard-coded copies.
- `faker.seed()` runs in `.storybook/preview.ts`, so stories render the same data every time. Unit tests stay unseeded.

## Mocking SvelteKit

- The user role for `allowed()`: stories run as a member with logistics, booking and finance by default. Use `parameters={asRole("viewer")}`, `asRole("finance")`, `asRole("logistics", "booking")` or `asRole("admin")`. `Section` and `SectionForm` decide by action and path (`mayPost()`), so a story that depends on a route exception sets the path with `atPath("/gigs/<id>", "viewer")`.
- `$app/state`: `parameters.page` sets `page.data`, `page.url` and so on: `beforeEach` in `.storybook/preview.ts` assigns it to Storybook's mock of `page`. `asRole(...)` and `atPath(...)` build it.
- `$app/forms`: aliased to `#lib/testing/forms.js`, where `enhance` runs the component's submit callback with a success result. For a failure, set it in the story: `beforeEach={() => { setActionResult({ type: "failure", status: 400 }); }}`. A save that fails altogether is `{ type: "error", error: { status: 500, message } }`. `holdActions()` keeps the answer back until `release()` and lists what was really `sent`, for what happens while a save runs. All of it resets before every story.
- `$app/navigation` and link clicks are mocked by `@storybook/sveltekit` and log to the Actions panel.
- `ConfirmButton` opens an in-app `<dialog>`: click the trigger, then query inside `canvas.getByRole("dialog")`. Testing Library's `userEvent` sends synthetic keys, which don't trigger the browser's built-in behaviour (Escape closing a dialog). For those, use `userEvent` from `vitest/browser`, which presses real keys through Playwright.

## play functions

- Get `canvas`, `canvasElement`, `userEvent` and `args` from the context; get `expect`, `fn` and `spyOn` from `storybook/test`.
- Query the way a user sees the page: `getByRole` with the accessible name from the component's dictionary (`const de = getIntlayer("Foo", "de")`, then `{ name: de.save }`), `getByLabelText`, `getByText`. Stories render German by default; add an English story with `globals={{ locale: "en" }}` (the `intlayer-i18n` skill). Assert what the user perceives (`toBeVisible`, `toHaveValue`, `toBeDisabled`, `aria-pressed`, `aria-current`), never CSS classes.
- `findBy…` for anything that appears after a submit. No fixed sleeps.
- List sections post one JSON hidden field: check it with `posted(canvasElement, "entries")` from `#lib/testing/dom.js`.
- Layout at phone width: a component that holds user text gets a story at `globals={{ viewport: { value: "mobile2" } }}` (`mobile1` for 320 px) with long faker text (unbroken URLs, long names), asserting `await expect(overflowing(canvasElement)).toEqual([])` (`@gaffa/ui/overflow.js`). It lists every element that sticks out of the story or spills text out of its own box; deliberate scrollers and truncation (`overflow` not `visible`) are skipped.
- Number inputs: type a German decimal comma (`"1250,5"`) and assert the live result as the user sees it, e.g. `/^1\.250,5\s€$/` (`Intl` uses a non-breaking space). Parsing itself is unit-tested in the domain schema tests (`deal.schema.test.ts`, `travel.schema.test.ts`, …).
- Callback props: pass `fn()` in `args` and assert `toHaveBeenCalledOnce()`.
- Don't silence an a11y failure; fix the component. Contrast and link-in-text issues are real.

## Running

- All story tests: `bunx vp test run --project storybook`
- One file: `bunx vp test run --project storybook packages/ui/src/Field.stories.svelte`
- Interactively: `bunx vp run storybook` and open the Interactions and Accessibility panels.
- First run on a new machine: `bunx playwright install chromium`.

## Reviewing

`@storybook/addon-mcp` serves Storybook's MCP server at `http://localhost:6006/mcp` while `bunx vp run storybook` runs; `.mcp.json` registers it as `storybook` (ADR-0010).

- After a visual change (component, story, style, token, dictionary), publish a review with the `review-create` tool so the user can spot-check it. Get story ids from `stories-changed` or `stories-find-by-component`, never from file names. Pass the changed files in `changedFiles`.
- Every story added in the change goes into the review; group the stories from the changed component outwards to the sections and pages that use it.
- For "show me …" requests, publish exactly the asked-for stories with `changedFiles: []`.
- End the reply with the review link. If Storybook isn't running, ask the user to start it rather than starting a second instance.
