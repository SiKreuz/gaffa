import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { brandingInputSchema, iconInputSchema, logoInputSchema } from "./settings.schema";

describe("brandingInputSchema", () => {
  const brandColor = faker.color.rgb({ casing: "lower" });

  test("trims the band name and keeps the color", () => {
    const bandName = faker.music.artist();

    const result = parseForm(
      brandingInputSchema,
      formData({ bandName: ` ${bandName} `, brandColor }),
    );

    expect(result).toStrictEqual({ success: true, data: { bandName, brandColor } });
  });

  test.for(["", "   "])("requires a band name for %o", (bandName) => {
    const result = parseForm(brandingInputSchema, formData({ bandName, brandColor }));

    expect(result).toMatchObject({ success: false, errors: { bandName: "nameRequired" } });
  });

  test("rejects a band name longer than 60 characters", () => {
    const result = parseForm(
      brandingInputSchema,
      formData({ bandName: "x".repeat(61), brandColor }),
    );

    assert(!result.success);

    expect(result.errors).toHaveProperty("bandName");
  });

  test.for(["", "933D83", "#933D8", "#GGGGGG", "red"])("rejects the color %o", (color) => {
    const result = parseForm(
      brandingInputSchema,
      formData({ bandName: faker.music.artist(), brandColor: color }),
    );

    expect(result).toMatchObject({ success: false, errors: { brandColor: "invalidColor" } });
  });
});

function posted(file?: File, field = "logo"): FormData {
  const data = new FormData();
  if (file) {
    data.set(field, file);
  }
  return data;
}

describe("logoInputSchema", () => {
  test("accepts an SVG", () => {
    const logo = new File(["<svg/>"], "logo.svg", { type: "image/svg+xml" });

    const result = parseForm(logoInputSchema, posted(logo));

    expect(result).toStrictEqual({ success: true, data: { logo } });
  });

  test.for([
    ["a PDF", new File(["%PDF"], "logo.pdf", { type: "application/pdf" }), "logoTypeNotAllowed"],
    [
      "a PNG over 512 KB",
      new File(["x".repeat(512 * 1024 + 1)], "logo.png", { type: "image/png" }),
      "logoTooLarge",
    ],
    ["no file", undefined, "fileRequired"],
  ] as const)("rejects %s with %s", ([, logo, message]) => {
    const result = parseForm(logoInputSchema, posted(logo));

    expect(result).toMatchObject({ success: false, errors: { logo: message } });
  });
});

describe("iconInputSchema", () => {
  test("accepts a PNG", () => {
    const icon = new File(["png"], "icon.png", { type: "image/png" });

    const result = parseForm(iconInputSchema, posted(icon, "icon"));

    expect(result).toStrictEqual({ success: true, data: { icon } });
  });

  test.for([
    ["an SVG", new File(["<svg/>"], "icon.svg", { type: "image/svg+xml" }), "iconTypeNotAllowed"],
    ["no file", undefined, "fileRequired"],
  ] as const)("rejects %s with %s", ([, icon, message]) => {
    const result = parseForm(iconInputSchema, posted(icon, "icon"));

    expect(result).toMatchObject({ success: false, errors: { icon: message } });
  });
});
