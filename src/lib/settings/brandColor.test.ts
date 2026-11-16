import { describe, expect, test } from "vitest";

import {
  accentColor,
  accentHex,
  brandProperties,
  brandStyle,
  brandTone,
  defaultBrandColor,
  discordColor,
} from "./brandColor";

describe("brandProperties", () => {
  test("lists the custom properties the theme reads", () => {
    const properties = brandProperties("#6B6B6B");

    expect(properties).toStrictEqual([
      ["--brand-hue", "335"],
      ["--brand-chroma-scale", "0.278"],
    ]);
  });
});

describe("brandTone", () => {
  test.for([
    ["#933D83", { hue: 335, chroma: 0.144 }],
    ["#2F5BB0", { hue: 262, chroma: 0.144 }],
    ["#2E8B57", { hue: 155, chroma: 0.119 }],
    ["#E07020", { hue: 50, chroma: 0.144 }],
    ["#FFFF00", { hue: 110, chroma: 0.144 }],
    ["#E8D0E0", { hue: 338, chroma: 0.04 }],
    ["#F4EEF2", { hue: 335, chroma: 0.04 }],
    ["#6B6B6B", { hue: 335, chroma: 0.04 }],
    ["#000000", { hue: 335, chroma: 0.04 }],
    ["#FFFFFF", { hue: 335, chroma: 0.04 }],
    ["#2f5bb0", { hue: 262, chroma: 0.144 }],
  ] as const)("keeps hue and clamped chroma of %s", ([hex, expected]) => {
    const tone = brandTone(hex);

    expect(tone).toStrictEqual(expected);
  });
});

describe("brandStyle", () => {
  test("renders the default color as today's hue at full chroma", () => {
    const style = brandStyle(defaultBrandColor);

    expect(style).toBe("--brand-hue: 335; --brand-chroma-scale: 1");
  });

  test("scales the chroma relative to the default", () => {
    const style = brandStyle("#6B6B6B");

    expect(style).toBe("--brand-hue: 335; --brand-chroma-scale: 0.278");
  });
});

describe("accentColor", () => {
  test("fixes the lightness of the light-mode accent", () => {
    const color = accentColor("#2E8B57");

    expect(color).toBe("oklch(0.5 0.119 155)");
  });
});

describe("accentHex", () => {
  test.for([
    ["#933D83", "#933d83"],
    ["#2E8B57", "#0e7644"],
  ] as const)("turns the accent of %s into the sRGB color %s", ([hex, expected]) => {
    const color = accentHex(hex);

    expect(color).toBe(expected);
  });
});

describe("discordColor", () => {
  test.for([
    ["#933D83", 9_649_539],
    ["#000000", 0],
    ["#ffffff", 16_777_215],
  ] as const)("turns %s into the sRGB integer %i", ([hex, expected]) => {
    const color = discordColor(hex);

    expect(color).toBe(expected);
  });
});
