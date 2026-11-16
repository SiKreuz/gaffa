---
status: accepted
date: 2026-11-16
supersedes:
superseded-by:
paths:
  [
    "src/lib/settings/logo.ts",
    "src/lib/settings/server/logo.service.ts",
    "src/lib/settings/server/iconResponse.ts",
    "src/lib/settings/server/faviconResponse.ts",
    "src/lib/settings/server/touchIconResponse.ts",
  ]
---

# Uploaded app icon replaces the favicon and home-screen icon

## Context

The favicon and the iOS home-screen icon always show the Gaffa mark on the brand color (ADR-0013, ADR-0016). A band wants its own icon there, but the logo is wide and can't fill a square. Both icons are public, because browsers and iOS fetch them without the session, while every other upload stays behind it (ADR-0012). resvg resolves `<image href>` against the server's file system, so an SVG rendered on the server could pull any readable file into a public PNG.

## Options

- **Crop the logo into a square**: no new upload, but a wide logo rarely survives the crop.
- **A second upload, SVG or PNG**: flexible, but rendering an uploaded SVG with resvg can leak local files.
- **A second upload, PNG only**: square and at least 180 px, checked from the PNG header.

## Decision

An admin can upload an app icon next to the logo: PNG only, square, at least 180 × 180 px, at most 512 KB. It is stored like the logo as `DATA_DIR/branding/icon-<version>`. When it is set, `/favicon.svg` wraps it as a data URI in an SVG and `/apple-touch-icon.png` renders it with resvg over the accent, since iOS turns transparency black. The ETags carry the icon version. When no icon is set, both fall back to the mark. The URLs and `app.html` stay the same.

## Consequences

- Good: the browser tab and the home screen show the band's own icon; removing it brings the mark back.
- Good: resvg only ever renders our own SVG with an embedded PNG, so no uploaded markup is parsed on the server.
- Bad: the icon is readable without a session, the only upload that is.
- Bad: no SVG icons; a band with a vector icon exports a PNG first.
