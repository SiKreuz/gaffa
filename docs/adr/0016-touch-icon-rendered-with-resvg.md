---
status: accepted
date: 2026-11-16
supersedes:
superseded-by:
paths: ["src/lib/settings/server/touchIconResponse.ts", "src/routes/apple-touch-icon.png/**"]
---

# Home-screen icon rendered to PNG with resvg

## Context

iOS ignores SVG icons when a page is added to the home screen. Without an `apple-touch-icon` PNG it draws a tile with the first letter of the title, a white "G". The favicon follows the brand color an admin picks (ADR-0013), so a single static PNG would be wrong for every other color. Bun has no built-in way to rasterize SVG.

## Options

- **Static PNG in the default purple**: no dependency, but it ignores a custom brand color.
- **`@resvg/resvg-js`**: renders the same mark SVG to PNG on the server; a native package with prebuilt binaries per platform.
- **`@resvg/resvg-wasm`** or **`sharp`**: wasm needs its binary loaded at runtime through the bundle; sharp pulls in libvips for one icon.

## Decision

We render `/apple-touch-icon.png` (180 × 180, public like the favicon) with `@resvg/resvg-js` from the same mark as `/favicon.svg`. resvg does not understand `oklch()`, so the tile takes the accent converted to sRGB hex (`accentHex`). The square has no rounded corners; iOS masks them.

## Consequences

- Good: the home-screen icon is the Gaffa mark in the band's brand color.
- Good: one source for the mark; both icons change together.
- Bad: a native dependency; the Docker `deps` stage must keep installing for the target platform.
- Bad: iOS keeps the icon it saved; a new brand color shows only after the app is added to the home screen again.
