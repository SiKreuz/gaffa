---
paths:
  - "packages/ui/**"
  - "src/**/*.svelte"
  - "src/app.css"
---

# Design system

- Build UI from the primitives in `@gigorga/ui` (the catalogue is in the `design-system` skill). If a primitive is missing, add it to `packages/ui`; never hand-roll it in the app (ADR-0007).
- A call site's `class` on a primitive is for layout only: width, margin, flex and grid placement, visibility. Colour, size, radius and interaction states come from variants. Need another look? Add a variant.
- Primitives carry no visible text, intlayer, `$app/*` or `#lib/*`. Labels come in through props. App-aware components stay in `src/lib/components/` (ADR-0007).
- Don't restate what a primitive decides: no `type="button"`, no icon `size-*` inside primitives, no `id` on a `Field` or its control. If call sites keep repeating something, make it the primitive's default.
- Fix accessibility inside the primitive, not at each call site.
- Design tokens live in `packages/ui/src/theme.css`. `src/app.css` only imports them and adds app-wide base styles.

Detail (catalogue, intlayer text in attributes, adding a primitive): the `design-system` skill.
