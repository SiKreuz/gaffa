---
status: accepted
date: 2026-12-02
supersedes:
superseded-by:
paths:
  [
    "src/hooks.client.ts",
    "src/lib/polyfills.ts",
    "src/lib/jsApis.polyfill.ts",
    "packages/ui/src/theme.css",
  ]
---

# Safari 16.4 is the floor; core-js fills missing JS APIs

## Context

Band members open Gaffa on older iPhones. Tailwind v4 needs Safari 16.4, Chrome 111 and Firefox 128 (`@property`, `color-mix`, cascade layers), so nothing older can render the app. Above that floor the client still uses newer features:

- JS APIs that throw where missing: `Map.groupBy` and `Promise.withResolvers` (Safari 17.4, Chrome 119).
- The `popover` attribute behind Popover, MultiSelect and Combobox (Safari 17).
- CSS anchor positioning, which places those panels under their trigger (Safari 26).

## Options

- **`@vitejs/plugin-legacy` with `renderLegacyChunks: false`**: builds the polyfill chunk, but injects it through `transformIndexHtml`, which SvelteKit doesn't run, so no page loads it.
- **Hosted polyfill service**: a third-party script in a self-hosted app; polyfill.io served malware in 2024.
- **Static `core-js` imports in `hooks.client.ts`**: works, but every browser downloads them (+14 KB gzip on the entry).
- **Feature-detected dynamic imports from the client `init` hook**: current browsers download nothing extra.
- **`@oddbird/css-anchor-positioning`**: re-parses every stylesheet at runtime and handles our inline `anchor-name` poorly.

## Decision

We support Safari/iOS 16.4, Chrome 111 and Firefox 128 and newer. The client `init` hook (`src/hooks.client.ts`) awaits `src/lib/polyfills.ts`, which feature-detects and only then imports the core-js modules (`jsApis.polyfill.ts`) and `@oddbird/popover-polyfill` (its styles go into Tailwind's `base` layer, so utilities win). Anchor positioning gets no polyfill: under the `unanchored` variant (`@supports not (position-area: …)`, `theme.css`; Chrome 125–128 have `anchor-name` but not `position-area`) the panels open centered on screen, and the `open` variant also matches the polyfill's `.\:popover-open` class.

## Consequences

- Good: current browsers load no polyfill code; old ones fetch only what they lack, before hydration.
- Good: the floor is the one Tailwind already forces.
- Bad: the API list is kept by hand. A client-side call to a newer API needs its core-js module in `jsApis.polyfill.ts` and its check in `polyfills.ts`.
- Bad: some APIs cost more to fill than to avoid: core-js's `URL.canParse` brings its whole `URL` (+8 KB gzip), so client code uses `new URL()` in a `try` instead.
- Bad: without anchor positioning a panel no longer sits under its trigger; a new floating panel needs the `unanchored` fallback too.
- Bad: a polyfilled popover is not in the top layer, so it paints inside its ancestor's stacking context (the Sidebar menu on iPadOS 16 can sit under sticky `z-10` content).
- Bad: Chromium runs the story tests, so neither polyfill nor fallback is covered by them.
