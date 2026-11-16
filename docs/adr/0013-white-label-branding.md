---
status: proposed
date: 2026-11-16
supersedes:
superseded-by:
paths:
  [
    "packages/ui/src/theme.css",
    "src/lib/settings/brandColor.ts",
    "src/lib/server/shell.ts",
    "src/hooks.server.ts",
    "src/routes/favicon.svg/**",
    "src/routes/branding/**",
    "src/lib/settings/server/logo*.ts",
  ]
---

# White-label branding through runtime theme variables

## Context

An admin sets the band's name, color and logo in Einstellungen (#95), and the app must follow without a rebuild. The design tokens in `packages/ui/src/theme.css` (ADR-0007) were hard-coded to hue 335, so did the favicon and the Discord embeds. Text contrast must hold for any picked color, and a fresh install must look exactly as before. `+server.ts` was reserved for the health check, the OIDC callback, the iCal feed and file downloads (ADR-0012).

## Options

- **Rebuild the CSS per color**: exact, but a build step at runtime for one setting.
- **Inject the full palette as inline CSS**: flexible, but duplicates every token outside `theme.css`.
- **Two custom properties feed the existing tokens**: `--brand-hue` and `--brand-chroma-scale`, with every lightness kept fixed.

## Decision

We choose the two custom properties. `brandColor.ts` turns the stored hex into OKLCH and keeps only hue and chroma (chroma clamped to 0.04–0.144, near-grey keeps hue 335). Brand tokens in `theme.css` read `var(--h)` and `calc(c * var(--s))` and are declared on `:root, [data-brand]`, so a preview can recompute them on its own element. Status, danger, success and warning stay fixed. The server fills `style="%brand%"` on `<html>` in `transformPageChunk` (no flash); the root layout updates the two properties after a save.

The favicon becomes a public GET `+server.ts` at `/favicon.svg` that fills the icon with the accent, with an ETag per color. It is generated, not uploaded, so it is a new kind of endpoint next to those of ADR-0012.

The logo is an upload (SVG or PNG, at most 512 KB, content checked on the server) stored through `attachmentStore.ts` under `DATA_DIR/branding/logo-<version>`; the version is counted in the settings row inside the write transaction and busts the cache. `GET /branding/logo` serves it behind the session with `nosniff`, a year of private caching, and for SVG `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox`. That makes SVG the one upload served inline besides PDF and raster images (ADR-0012); the app only shows it in `<img>`.

## Consequences

- Good: the default render is identical; any color keeps the contrast because lightness never changes; no build step and no extra dependency.
- Good: Discord embeds, the favicon and the preview share one conversion.
- Bad: a new brand token must use `var(--h)` / `var(--s)` and live in the `:root, [data-brand]` block, or it silently ignores the brand color.
- Bad: every page render reads the settings row for the style, and `+server.ts` gains a public, non-download use (the favicon) and an inline SVG (the logo).
