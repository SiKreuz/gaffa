import { describe, expect, test } from "vitest";

import { logoResponse } from "./logoResponse";

describe("logoResponse", () => {
  test("serves an SVG locked down so its scripts never run", () => {
    const response = logoResponse(new Blob(["<svg/>"]), "svg");

    expect(response.headers.get("Content-Type")).toBe("image/svg+xml");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Content-Security-Policy")).toBe(
      "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    );
  });

  test("serves a PNG without a document policy", () => {
    const response = logoResponse(new Blob(["png"]), "png");

    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Content-Security-Policy")).toBeNull();
  });

  test("caches for long since every upload gets a new URL", () => {
    const response = logoResponse(new Blob(["png"]), "png");

    expect(response.headers.get("Cache-Control")).toBe("private, max-age=31536000, immutable");
  });
});
