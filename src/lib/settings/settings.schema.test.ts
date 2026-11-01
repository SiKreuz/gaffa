import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { settingsInputSchema } from "./settings.schema";

describe("settingsInputSchema", () => {
  test("falls back to defaults for empty settings", () => {
    const result = parseForm(settingsInputSchema, formData({}));

    expect(result).toStrictEqual({
      success: true,
      data: { homeAddress: "", petrolPrice: 1.8, dieselPrice: 1.7 },
    });
  });

  test("parses prices with a decimal comma", () => {
    const homeAddress = faker.location.city();

    const result = parseForm(
      settingsInputSchema,
      formData({
        homeAddress: ` ${homeAddress} `,
        petrolPrice: "1,89",
        dieselPrice: "1,69",
      }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { homeAddress, petrolPrice: 1.89, dieselPrice: 1.69 },
    });
  });
});
