import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { carInputSchema } from "./car.schema";

describe("carInputSchema", () => {
  test("parses a car with a decimal comma and its fuel type", () => {
    const name = faker.vehicle.model();

    const result = parseForm(
      carInputSchema,
      formData({ name, consumption: "9,5", fuel: "benzin", standard: "on" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { name, consumption: 9.5, fuel: "benzin", seats: null, standard: true },
    });
  });

  test("treats a missing checkbox as not standard", () => {
    const result = parseForm(
      carInputSchema,
      formData({ name: faker.vehicle.model(), consumption: "9", fuel: "diesel" }),
    );

    expect(result).toMatchObject({ success: true, data: { standard: false } });
  });

  test("requires a consumption", () => {
    const result = parseForm(carInputSchema, formData({ name: faker.vehicle.model() }));

    expect(result).toMatchObject({
      success: false,
      errors: { consumption: "Bitte den Verbrauch angeben" },
    });
  });
});
