---
status: accepted
date: 2026-11-02
supersedes:
superseded-by:
paths: ["packages/ui/**", "src/**/*.svelte", "src/app.css"]
---

# UI primitives in a workspace package

## Context

Buttons, inputs, cards and pills were styled with `@utility` classes in `src/app.css`, and every call site patched sizes and colours on top (17 different class strings on `<button>`, heights from `h-7` to `h-12`, hand-rolled pills and field errors). Nothing stopped a component from drifting, and accessibility wiring such as `aria-describedby` on a field depended on each call site.

## Options

- **Keep `@utility` classes in `app.css`**: no new structure, but no API, no types and no place for behaviour.
- **Primitives in `src/lib/components/`**: typed, but mixed with app-aware components (intlayer, `$app/*`, permissions) and easy to bypass.
- **A workspace package `@gigorga/ui`, consumed as source**: a hard boundary with its own rules and stories; SvelteKit compiles it like app code.
- **Build on a headless library (bits-ui)**: menus and comboboxes for free, but a dependency for elements the app does not have.

## Decision

We put UI primitives in `packages/ui` (`@gigorga/ui`), a Bun workspace package consumed as source through `exports` (`@gigorga/ui/Button.svelte`, `@gigorga/ui/theme.css`). It owns the design tokens. Primitives use native elements only, define variants with `tailwind-variants` (class merging, so a call-site `class` wins), and carry no visible text, no intlayer and no `$app/*`: labels come in through props. App-aware components stay in `src/lib/components/` and are built from the primitives. A missing primitive is added to the package, never hand-rolled in the app.

## Consequences

- Good: one place for look, states and a11y; stories in the package test every variant with axe.
- Good: no build step; Vite, Storybook and svelte-check read the sources directly.
- Bad: a workspace changes tooling defaults: Bun needs `linker = "hoisted"` and Vite+ needs `defaultPackage: "."`, and the Dockerfile copies the package manifest before `bun install`.
- Bad: `tailwind-variants` is a new runtime dependency of the package.
