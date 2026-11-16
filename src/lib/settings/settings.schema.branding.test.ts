import { faker } from "@faker-js/faker";
import { assert, describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { brandingInputSchema } from "./settings.schema";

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
