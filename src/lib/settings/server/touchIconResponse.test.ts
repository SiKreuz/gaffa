import { Resvg } from "@resvg/resvg-js";
import { describe, expect, test } from "vitest";

import { touchIconResponse } from "./touchIconResponse";

async function pixels(response: Response): Promise<Uint8Array> {
  const png = new Uint8Array(await response.arrayBuffer());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="180" height="180"><image width="180" height="180" xlink:href="data:image/png;base64,${Buffer.from(png).toString("base64")}"/></svg>`;
  return new Resvg(svg).render().pixels;
}

function pixelAt(image: Uint8Array, column: number, row: number): number[] {
  const offset = (row * 180 + column) * 4;
  return [...image.subarray(offset, offset + 4)];
}

describe("touchIconResponse", () => {
  test("sends a 180 pixel PNG", async () => {
    const response = touchIconResponse("#933D83", null);
    const png = new Uint8Array(await response.arrayBuffer());

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect(new TextDecoder().decode(png.subarray(1, 4))).toBe("PNG");
    expect(new DataView(png.buffer).getUint32(16)).toBe(180);
  });

  test("fills the corners with the accent of the brand color", async () => {
    const image = await pixels(touchIconResponse("#2E8B57", null));

    expect(pixelAt(image, 0, 0)).toStrictEqual([14, 118, 68, 255]);
    expect(pixelAt(image, 179, 179)).toStrictEqual([14, 118, 68, 255]);
  });

  test("draws the mark in white", async () => {
    const image = await pixels(touchIconResponse("#933D83", null));

    expect(pixelAt(image, 112, 60)).toStrictEqual([255, 255, 255, 255]);
  });

  test("answers 304 when the device already has this color", () => {
    const response = touchIconResponse("#2E8B57", '"touch-2e8b57"');

    expect(response.status).toBe(304);
  });

  test("sends the icon again after the color changed", () => {
    const response = touchIconResponse("#2F5BB0", '"touch-2e8b57"');

    expect(response.status).toBe(200);
  });
});
