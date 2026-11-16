import { describe, expect, test } from "vitest";

import { logoContentMatches, logoFormat, logoProblem, maxLogoSize } from "./logo";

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
  ] as const)("finds the problem in %o: %s", ([file, expected]) => {
    const problem = logoProblem(file);

    expect(problem).toBe(expected);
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
