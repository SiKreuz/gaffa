import { describe, expect, test } from "vitest";

import { faviconResponse } from "./faviconResponse";

describe("faviconResponse", () => {
  test("fills the icon with the light accent of the brand color", async () => {
    const response = faviconResponse("#2E8B57", null);

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/svg+xml");
    expect(await response.text()).toContain('fill="oklch(0.5 0.119 155)"');
  });

  test("keeps the white note", async () => {
    const response = faviconResponse("#933D83", null);

    expect(await response.text()).toContain('fill="#fff"');
  });

  test("tags the response with the color and caches it briefly", () => {
    const response = faviconResponse("#2E8B57", null);

    expect(response.headers.get("ETag")).toBe('"2e8b57"');
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=300");
  });

  test("answers 304 when the browser already has this color", async () => {
    const response = faviconResponse("#2E8B57", '"2e8b57"');

    expect(response.status).toBe(304);
    expect(await response.text()).toBe("");
  });

  test.for(['W/"2e8b57"', '"933d83", "2e8b57"', "*"])(
    "answers 304 for the cache header %s",
    (ifNoneMatch) => {
      const response = faviconResponse("#2E8B57", ifNoneMatch);

      expect(response.status).toBe(304);
    },
  );

  test("sends the icon again after the color changed", () => {
    const response = faviconResponse("#2F5BB0", '"2e8b57"');

    expect(response.status).toBe(200);
  });
});
