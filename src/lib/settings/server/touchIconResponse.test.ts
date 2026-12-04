import { Resvg } from "@resvg/resvg-js";
import { describe, expect, test } from "vitest";

import { touchIconResponse } from "./touchIconResponse";

const withoutFonts = { font: { loadSystemFonts: false } };

async function pixels(response: Response): Promise<Uint8Array> {
  const png = new Uint8Array(await response.arrayBuffer());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="180" height="180"><image width="180" height="180" xlink:href="data:image/png;base64,${Buffer.from(png).toString("base64")}"/></svg>`;
  return new Resvg(svg, withoutFonts).render().pixels;
}

function pixelAt(image: Uint8Array, column: number, row: number): number[] {
  const offset = (row * 180 + column) * 4;
  return [...image.subarray(offset, offset + 4)];
}

describe("touchIconResponse", () => {
  test("sends a 180 pixel PNG", async () => {
    const response = touchIconResponse("#933D83", undefined, null);
    const png = new Uint8Array(await response.arrayBuffer());

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect(new TextDecoder().decode(png.subarray(1, 4))).toBe("PNG");
    expect(new DataView(png.buffer).getUint32(16)).toBe(180);
  });

  test("fills the corners with the accent of the brand color", async () => {
    const image = await pixels(touchIconResponse("#2E8B57", undefined, null));

    expect(pixelAt(image, 0, 0)).toStrictEqual([14, 118, 68, 255]);
    expect(pixelAt(image, 179, 179)).toStrictEqual([14, 118, 68, 255]);
  });

  test("draws the mark in white", async () => {
    const image = await pixels(touchIconResponse("#933D83", undefined, null));

    expect(pixelAt(image, 112, 60)).toStrictEqual([255, 255, 255, 255]);
  });

  test("answers 304 when the device already has this color", () => {
    const response = touchIconResponse("#2E8B57", undefined, '"touch-2e8b57"');

    expect(response.status).toBe(304);
  });

  test("sends the icon again after the color changed", () => {
    const response = touchIconResponse("#2F5BB0", undefined, '"touch-2e8b57"');

    expect(response.status).toBe(200);
  });
});

function iconPng(body: string): Uint8Array {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">${body}</svg>`;
  return new Uint8Array(new Resvg(svg, withoutFonts).render().asPng());
}

describe("touchIconResponse with an uploaded icon", () => {
  test("draws the icon over the whole tile", async () => {
    const icon = { version: 2, png: iconPng('<rect width="200" height="200" fill="#ff0000"/>') };

    const image = await pixels(touchIconResponse("#933D83", icon, null));

    expect(pixelAt(image, 0, 0)).toStrictEqual([255, 0, 0, 255]);
    expect(pixelAt(image, 112, 60)).toStrictEqual([255, 0, 0, 255]);
  });

  test("fills transparent parts with the accent", async () => {
    const icon = { version: 2, png: iconPng('<rect x="50" y="50" width="100" height="100"/>') };

    const image = await pixels(touchIconResponse("#2E8B57", icon, null));

    expect(pixelAt(image, 0, 0)).toStrictEqual([14, 118, 68, 255]);
    expect(pixelAt(image, 90, 90)).toStrictEqual([0, 0, 0, 255]);
  });

  test("tags the response with the icon version and the color", () => {
    const icon = { version: 5, png: iconPng("") };

    const response = touchIconResponse("#2E8B57", icon, null);

    expect(response.headers.get("ETag")).toBe('"touch-icon-5-2e8b57"');
  });
});
