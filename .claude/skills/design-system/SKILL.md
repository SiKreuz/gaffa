---
name: design-system
description: "Use when building or changing UI: picking a primitive (Button, IconButton, SegmentedControl, Field, Input, Textarea, Select, Checkbox, Label, Message, Card, CardHeader, Badge, IconTile, Link, Breadcrumbs, Fact, PageTitle, Dialog), adding or changing a primitive in packages/ui, or touching the design tokens in packages/ui/src/theme.css."
paths:
  - "packages/ui/**"
---

# Design system (`@gigorga/ui`)

The must-follow rules are injected from `.claude/rules/design-system.md`. This skill holds the catalogue and the recipe for adding a primitive. Why there is a package at all: ADR-0007.

## Layout

- `packages/ui/src/` is flat. Each primitive has `Name.svelte` and `Name.stories.svelte`. When variants exist, a camelCase `name.ts` holds the `tailwind-variants` config and exports its `NameVariants` type, plus a `const` list of variant values where a story iterates over them.
- Import each file by path: `import Button from "@gigorga/ui/Button.svelte"`, `import type { ControlVariants } from "@gigorga/ui/control.js"`. There is no barrel file (`oxc/no-barrel-file`).
- The package is consumed as source: no build step. `src/app.css` imports `@gigorga/ui/theme.css` and has an `@source` for the package, so Tailwind sees its classes.
- Story titles are `UI/<Name>`. Unit tests (`*.test.ts`) run in the `unit` project, the same as app tests.

## Catalogue

| Primitive                           | Key props                                                                                                                                                                                                  | Notes                                                                                                                                                                                                                                                                           |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                            | `variant`: primary, secondary (default), subtle, danger, toggle, contrast, translucent; `size`: xs, sm, md, lg (default), xl; `tone` (toggle only): accent, success, danger; `loading`; `href`, `external` | `type` defaults to `button`, so write only `type="submit"`. `loading` disables it, sets `aria-busy` and swaps its icon for a spinner. `href` renders `<a>`. `toggle` colours itself from `aria-pressed`. `contrast` and `translucent` are only for use on the accent hero card. |
| `IconButton`                        | `label` (required, becomes `aria-label`), `tone`: default, danger; `href`, `external`                                                                                                                      | `type` defaults to `button`. The icon is its child.                                                                                                                                                                                                                             |
| `SegmentedControl`, `SegmentedItem` | control: `label`, `as`: div, nav; `tone`: surface, side; `size`: sm, md. item: `active`, `href`                                                                                                            | Items are buttons with `aria-pressed`, or links with `aria-current` when they have `href`.                                                                                                                                                                                      |
| `Field`                             | `label`, `hint`, `error`, `id` (only when something else references it)                                                                                                                                    | Generates an id and shares it, `aria-describedby` and `aria-invalid` with the `Input`, `Textarea` or `Select` inside it through context. Don't give that control its own `id`.                                                                                                  |
| `Input`, `Textarea`, `Select`       | `tone`: default, neutral, accent, success, warning; `size`: md, sm; `value` (bindable); `ref` (bindable, `Input` only); `Select` takes `options` (a record) or `<option>` children                         | All other attributes pass through.                                                                                                                                                                                                                                              |
| `Checkbox`                          | `label`, `checked` (bindable), `name`                                                                                                                                                                      | The label wraps the box.                                                                                                                                                                                                                                                        |
| `Label`                             | `as`: span, label, legend; `for`, `id`                                                                                                                                                                     | A heading for a group of controls that has no `Field`.                                                                                                                                                                                                                          |
| `Message`                           | `tone`: danger, success; `live`                                                                                                                                                                            | Inline errors and confirmations. Danger is an alert and success a status; inside an existing live region pass `live={false}`.                                                                                                                                                   |
| `Card`                              | `as`: div, section, article, ul, ol, li; `padding`: none, sm, md, lg; `divided`                                                                                                                            | `divided` is for lists of rows.                                                                                                                                                                                                                                                 |
| `CardHeader`, `CardBody`            | header: `title`, `description`, `icon`, `divider`, `actions` snippet                                                                                                                                       | Body padding drops its top when the header has no divider.                                                                                                                                                                                                                      |
| `Badge`                             | `tone`: neutral, accent, success, warning, danger; `variant`: soft, solid; `size`: sm, md; `removeLabel` + `onremove`                                                                                      | `solid` is for count badges. With `onremove` it renders its own remove button.                                                                                                                                                                                                  |
| `IconTile`                          | `size`: sm, md, lg; `tone`: accent, neutral                                                                                                                                                                | Decorative (`aria-hidden`). Holds an icon or initials.                                                                                                                                                                                                                          |
| `Link`                              | `variant`: inline (default), accent, quiet; `muted`; `external`                                                                                                                                            | Text links. `inline` is for links in running text, `accent` for standalone links, `quiet` for links that should look like text until hovered.                                                                                                                                   |
| `Breadcrumbs`                       | `label`, `items` (`{ label, href }`), `current`                                                                                                                                                            |                                                                                                                                                                                                                                                                                 |
| `Fact`, `FactList`                  | fact: `label`, `wide`, `muted`. list: `columns`: 2, 3 (default), 4                                                                                                                                         | A `dl` grid of label and value pairs.                                                                                                                                                                                                                                           |
| `PageTitle`                         |                                                                                                                                                                                                            | The page's `h1`. Every page uses the same size.                                                                                                                                                                                                                                 |
| `Dialog`                            | `open` (bindable), `title`, `actions` snippet                                                                                                                                                              | A native `<dialog>` opened with `showModal()`. Escape and a backdrop click close it, and focus returns to the trigger. `ConfirmButton` in the app is built on it.                                                                                                               |

## Defaults belong to the primitive

Don't write at the call site what the primitive already decides:

- `type="button"` on `Button`/`IconButton`.
- A `size-*` class on an icon inside `Button`, `IconButton`, `Badge` or `IconTile`. They size their icons to the control: `Button` xs/sm 3.5, md and up 4, `IconButton` 4, `Badge` 3.5, `IconTile` sm/md 4, lg 5.
- `aria-hidden="true"` on a Lucide icon. Lucide sets it unless the icon has an accessible name.
- `id` on a `Field` or on the control inside it.
- `rows={2}` on `Textarea`, which is the native default.

- A spinner plus `disabled` on a pending button. Use `loading`.

Restating a default at many call sites usually means the primitive should own it.

## What stays in the app

The package owns look and behaviour; the app owns meaning. These stay in the app:

- Mapping domain values to tones: backline provider to a Select tone, RSVP answer to a toggle tone, gig status colours in `StatusChip` and `StatusDot`.
- Data typography: `tabular-nums` on numbers, the monospace calendar URL, the bold fixed start time.
- The app shell with its `side-*` tokens (Sidebar, TabBar), and one-off shapes such as GigCalendar day cells, GigRow and StatusFilter.
- Components that need intlayer, `$app/*` or permissions: Section, SectionForm, ConfirmButton, ListEditor, RouteButton.

A pattern earns a primitive when it is design, not meaning, and repeats. A single use waits for its second.

## Text from dictionaries

Props and attributes take intlayer nodes (`label={$content.save}`) without `.value`. Svelte drops function values on spread attributes, so every primitive runs its rest attributes through `textAttributes()` (`attributes.ts`) and stringifies its own text props. A new primitive that spreads attributes must do the same.

## Event handlers

`svelte-check --tsgo` cannot infer the event parameter of a handler passed to a component, although the full `tsc` can. If the handler uses its event, annotate it: `onchange={(event: Event & { currentTarget: HTMLSelectElement }) => …}`.

## Adding a primitive

1. Check that no existing primitive or variant already covers the need. Prefer adding a variant to inventing a new primitive.
2. Write `Name.stories.svelte` with `play` functions (the `writing-stories` skill) and watch it fail.
3. Write `name.ts`. States (hover, focus, disabled, `aria-invalid`, `aria-pressed`) and icon sizing (`[&_svg]:size-N`) belong in the tv base or variants. Give the component every default its call sites would otherwise repeat.
4. Write `Name.svelte`:
   - Props are `NameVariants & Omit<HTML…Attributes, "class" | …> & { class?: string }`.
   - Spread `textAttributes(rest)`.
   - Set `data-slot="name"`.
   - Pass the classes through `name({ …variants, class })`, so a layout class from the call site wins.
5. Use only tokens from `theme.css`. A new colour is a new token there, with a light and a dark value.
6. Migrate the hand-rolled copies in the app in the same PR, then delete them.
