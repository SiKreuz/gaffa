---
name: svelte-conventions
description: "Use when writing or editing a Svelte component, a +page.svelte/+layout.svelte, or a .svelte.ts module: props and types, runes ($state, $derived, $effect), forms with enhance, accessibility and styling. Complements the official svelte-code-writer and svelte-core-bestpractices skills from the svelte plugin."
paths:
  - "**/*.svelte"
  - "**/*.svelte.ts"
---

# Svelte conventions

The must-follow rules are injected from `.claude/rules/svelte.md`; this skill holds the detail. For Svelte 5 syntax and API questions, use the official `svelte:svelte-code-writer` skill and run the autofixer (`svelte-autofixer` in the Svelte MCP) on every component you write.

## Components take DTOs

- Props are typed with DTO types from `#lib/<domain>/<domain>.types.js` or with plain local types, never with anything from a `server/` folder.
- A gig section component receives its own slice (`deal: GigDeal`), not the whole `GigDetail`.
- `+page.svelte` reads `data`/`form` from `./$types` and passes slices down. Components do not reach into `page.data` for domain data.
- A component that is used by one route only may live next to that route. Anything reused goes to its domain's `components/` or, when it is domain-free, to `src/lib/components/`.

```svelte
<script lang="ts">
  import type { GigDeal } from "#lib/deal/deal.types.js";

  let {
    deal,
    errors,
    editing = $bindable(false),
  }: {
    deal: GigDeal;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();
</script>
```

## Logic belongs in TypeScript modules

A `.svelte` file renders and wires events. Rules (fallbacks, totals, which fields a deal type uses, open items, tour legs) are pure functions in `<domain>.ts` with unit tests, called from `$derived`.

- ❌ `const prices = $derived({ petrol: gig.petrolPrice ?? settings.petrolPrice, … })`, copied into three components.
- ✅ `const prices = $derived(effectiveTravelSettings(travel, settings))`.

## $effect is a last resort

| Instead of                                           | Write                                                             |
| ---------------------------------------------------- | ----------------------------------------------------------------- |
| `$effect(() => { total = a + b })`                   | `const total = $derived(a + b)`                                   |
| A mirrored prop in `$state` plus an effect to resync | `$derived(prop)`, overridable since Svelte 5.25 for optimistic UI |
| `$effect(() => onChange(value))`                     | Call `onChange` in the event handler                              |
| An effect that watches a submit result               | The `enhance` callback (`({ result, update }) => …`)              |
| An effect that fetches on mount                      | `load` in `+page.server.ts`                                       |
| Two effects keeping two values in sync               | A function binding, `bind:value={() => x, (v) => setX(v)}`        |

`$effect` is for syncing with something outside Svelte: DOM APIs, `matchMedia`, focus after render. Return a cleanup. Use attachments (`{@attach}`) for DOM behaviour on an element.

## State and context

- `$app/state` (`page`, `navigating`), never `$app/stores`.
- Shared reactive state is a class or object in a `.svelte.ts` file. Pass it through `createContext()` (Svelte ≥ 5.40), not module globals: on the server, module state leaks between requests.
- `.svelte.ts` only when the module uses runes. Pure helpers are plain `.ts`.
- Narrow, don't cast: `as` in a component hides a missing parse.

## Forms

- `<form method="POST" action="?/deal" {@attach enhance(…)}>`. The action name equals the section id and the failure's `section` (English: `timetable`, `travel`, `tech`, `accommodation`, …).
- `enhance` comes from `#lib/enhance.js`; lint refuses the one from `$app/forms` (ADR-0054). Its second argument:
  - `onfailure` gets the failure of a save that ended in an error (no connection included), and `null` when the next one starts. Keep it in `$state` and show it with `SaveFailed`. Without it, the app-wide `NotSavedNotice` shows the failure. A form in a `Dialog` or `Sheet` always passes it, since the notice sits behind a modal. `null` is for a form that shows its own failed state.
  - `repeat: true` also sends submits while one is running. Use it where the next submit is a new choice (an answer, a tick, a switch), never where it adds something.
  - After a failure the callback still runs with `result.type === "error"`, and `update()` does nothing. Revert an optimistic value on anything but `"success"`.
- Field errors come from `sectionErrors(form, section)` (`#lib/forms.js`), or `form?.errors` on a single-form page, and show through `Field`'s `error` prop, which sets `aria-invalid` and `aria-describedby`. A message that belongs to no field arrives as `errors._`.
- Internal links use `resolve()` from `$app/paths` (`href={resolve("/gigs/[id]", { id })}`); external links use `Link external` from `@gaffa/ui`.
- Boolean DTO fields bind directly (`checked={deal.gemaReported}`).
- Never use native `alert`/`confirm`. Use `ConfirmButton`, which confirms in an in-app `<dialog>`.

## Accessibility (WCAG 2.2 AA; the story axe check enforces part of it)

- Prefer semantic elements over `div`/`span`. Every control has an accessible name, and icon-only buttons get a label (`IconButton`'s `label`).
- The heading outline follows the page: one `h1`, an `h2` per section, no skipped levels.
- Keyboard: visible focus, logical order. Move focus deliberately when an editor opens or closes.
- Async results and errors reach assistive tech through a live region or a focus move.
- Never convey information by colour alone. Layouts hold at 320 px width and 200 % zoom.

## Styling

- Buttons, controls, cards, badges, icon tiles and dialogs come from `@gaffa/ui` (the `design-system` skill). Everything else is Tailwind with the tokens from `packages/ui/src/theme.css`. Never hard-code colours. A fill pairs with the text token meant for it (`bg-accent text-accent-contrast`, `bg-success-soft text-success`).
- Spacing comes from `gap-*` on the parent, not `space-*` or margins on children.
- Motion stays at or under 200 ms and respects `prefers-reduced-motion`.
- Icons come from `@lucide/svelte`.

## Tests

Every component change comes with a story and a `play` function, written first (the `writing-stories` skill). The `unit` project has no DOM.
