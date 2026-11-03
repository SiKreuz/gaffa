---
paths:
  - "**/*.svelte"
  - "**/*.svelte.ts"
---

# Svelte conventions

- Props are typed with DTO types from `#lib/<domain>/<domain>.types.js` or with local types, never with imports from `server/`. A section gets its own slice, not the whole gig.
- A `.svelte` file renders and wires events. Rules and derived values are pure functions in `<domain>.ts`, called from `$derived`.
- Prefer `$derived` and event handlers. Use `$effect` only to sync with the DOM or a browser API, with cleanup.
- `$app/state`, never `$app/stores`. Share state through `createContext()`, never module globals.
- No `as` in components. Validate URL params with a schema.
- Never use native `alert`/`confirm`; use `ConfirmButton`.
- Build UI from the `@gigorga/ui` primitives (`.claude/rules/design-system.md`). Colours come from the tokens in `packages/ui/src/theme.css`. Spacing uses `gap-*`.
- Accessibility: semantic elements, accessible names, a heading outline, live regions for async feedback.

Detail ($effect anti-pattern table, forms, a11y checklist): the `svelte-conventions` skill. Svelte 5 API: the official `svelte:svelte-code-writer` skill and autofixer.
