import { markNote, markRoll } from "@gaffa/ui/mark.js";
import { Resvg } from "@resvg/resvg-js";
import { describe, expect, test } from "vitest";

import { faviconResponse } from "./faviconResponse";

describe("faviconResponse", () => {
  test("fills the icon with the light accent of the brand color", async () => {
    const response = faviconResponse("#2E8B57", undefined, null);

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/svg+xml");
    expect(await response.text()).toContain('fill="oklch(0.5 0.119 155)"');
  });

  test("draws the Gaffa mark in white", async () => {
    const svg = await faviconResponse("#933D83", undefined, null).text();

    expect(svg).toContain('fill="#fff"');
    expect(svg).toContain(markRoll);
    expect(svg).toContain(markNote);
  });

  test("tags the response with the color and caches it briefly", () => {
    const response = faviconResponse("#2E8B57", undefined, null);

    expect(response.headers.get("ETag")).toBe('"mark-2e8b57"');
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=300");
  });

  test("answers 304 when the browser already has this color", async () => {
    const response = faviconResponse("#2E8B57", undefined, '"mark-2e8b57"');

    expect(response.status).toBe(304);
    expect(await response.text()).toBe("");
  });

  test.for(['W/"mark-2e8b57"', '"mark-933d83", "mark-2e8b57"', "*"])(
    "answers 304 for the cache header %s",
    (ifNoneMatch) => {
      const response = faviconResponse("#2E8B57", undefined, ifNoneMatch);

      expect(response.status).toBe(304);
    },
  );

  test("sends the icon again after the color changed", () => {
    const response = faviconResponse("#2F5BB0", undefined, '"mark-2e8b57"');

    expect(response.status).toBe(200);
  });

  test("replaces the note icon a browser still holds from before the mark", () => {
    const response = faviconResponse("#2E8B57", undefined, '"2e8b57"');

    expect(response.status).toBe(200);
  });
});

describe("faviconResponse with an uploaded icon", () => {
  const png = new Resvg(
    '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" fill="red"/></svg>',
    { font: { loadSystemFonts: false } },
  )
    .render()
    .asPng();
  const icon = { version: 3, png: new Uint8Array(png) };

  test("wraps the icon instead of drawing the mark", async () => {
    const svg = await faviconResponse("#933D83", icon, null).text();

    expect(svg).toContain(`data:image/png;base64,${Buffer.from(png).toString("base64")}`);
    expect(svg).not.toContain(markRoll);
  });

  test("tags the response with the icon version, whatever the color", () => {
    const response = faviconResponse("#2E8B57", icon, null);

    expect(response.headers.get("ETag")).toBe('"icon-3"');
  });

  test("sends the icon again after it replaced the mark", () => {
    const response = faviconResponse("#2E8B57", icon, '"mark-2e8b57"');

    expect(response.status).toBe(200);
  });
});
