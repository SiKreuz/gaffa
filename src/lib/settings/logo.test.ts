import { describe, expect, test } from "vitest";

import {
  brandImageAccept,
  iconShapeProblem,
  logoContentMatches,
  logoFormat,
  logoProblem,
  maxLogoSize,
} from "./logo";

describe("logoFormat", () => {
  test.for([
    [{ name: "logo.svg", type: "image/svg+xml" }, "svg"],
    [{ name: "LOGO.PNG", type: "image/png" }, "png"],
    [{ name: "logo.svg", type: "" }, "svg"],
    [{ name: "logo.png", type: "application/octet-stream" }, "png"],
    [{ name: "logo.png", type: "image/svg+xml" }, undefined],
    [{ name: "logo.jpg", type: "image/jpeg" }, undefined],
    [{ name: "logo", type: "image/png" }, undefined],
  ] as const)("reads %o as %s", ([file, expected]) => {
    const format = logoFormat(file);

    expect(format).toBe(expected);
  });
});

describe("logoProblem", () => {
  test.for([
    [{ name: "logo.png", type: "image/png", size: 1024 }, undefined],
    [{ name: "logo.svg", type: "image/svg+xml", size: maxLogoSize }, undefined],
    [{ name: "logo.png", type: "image/png", size: maxLogoSize + 1 }, "logoTooLarge"],
    [{ name: "logo.pdf", type: "application/pdf", size: 1024 }, "logoTypeNotAllowed"],
    [{ name: "logo.png", type: "image/png", size: 0 }, "fileRequired"],
  ] as const)("finds the problem in the logo %o: %s", ([file, expected]) => {
    const problem = logoProblem(file, "logo");

    expect(problem).toBe(expected);
  });
});

describe("logoProblem for the icon", () => {
  test.for([
    [{ name: "icon.png", type: "image/png", size: 1024 }, undefined],
    [{ name: "icon.svg", type: "image/svg+xml", size: 1024 }, "iconTypeNotAllowed"],
    [{ name: "icon.png", type: "image/png", size: maxLogoSize + 1 }, "logoTooLarge"],
  ] as const)("finds the problem in the icon %o: %s", ([file, expected]) => {
    const problem = logoProblem(file, "icon");

    expect(problem).toBe(expected);
  });
});

describe("brandImageAccept", () => {
  test.for([
    ["logo", "image/svg+xml,image/png"],
    ["icon", "image/png"],
  ] as const)("accepts for the %s: %s", ([kind, expected]) => {
    const accept = brandImageAccept(kind);

    expect(accept).toBe(expected);
  });
});

function pngHeader(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(24);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

describe("iconShapeProblem", () => {
  test.for([
    [180, 180, undefined],
    [1024, 1024, undefined],
    [512, 511, "iconNotSquare"],
    [180, 360, "iconNotSquare"],
    [179, 179, "iconTooSmall"],
    [16, 16, "iconTooSmall"],
  ] as const)("judges a %i × %i PNG: %s", ([width, height, expected]) => {
    const problem = iconShapeProblem(pngHeader(width, height));

    expect(problem).toBe(expected);
  });

  test("calls a PNG without a header not square", () => {
    const problem = iconShapeProblem(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]));

    expect(problem).toBe("iconNotSquare");
  });
});

const encode = (text: string) => new TextEncoder().encode(text);
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

describe("logoContentMatches", () => {
  test.for([
    ["a PNG", "png", true, new Uint8Array([...pngSignature, 0])],
    ["text", "png", false, encode("hello")],
    ["a truncated signature", "png", false, new Uint8Array(pngSignature.slice(0, 4))],
    [
      "an SVG",
      "svg",
      true,
      encode('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"/>'),
    ],
    ["an upper-case SVG tag", "svg", true, encode("<SVG></SVG>")],
    ["a PNG", "svg", false, new Uint8Array(pngSignature)],
    ["HTML", "svg", false, encode("<html><body>svg</body></html>")],
  ] as const)("judges %s read as %s: %s", ([, format, expected, bytes]) => {
    const matches = logoContentMatches(bytes, format);

    expect(matches).toBe(expected);
  });
});
