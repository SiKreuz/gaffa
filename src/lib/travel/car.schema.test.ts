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
      formData({ name, consumption: "9,5", fuel: "petrol" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { name, consumption: 9.5, fuel: "petrol", seats: null, ratePerKm: null },
    });
  });

  test("parses a mileage rate with a decimal comma", () => {
    const result = parseForm(
      carInputSchema,
      formData({ name: faker.vehicle.model(), consumption: "8", fuel: "diesel", ratePerKm: "0,3" }),
    );

    expect(result).toMatchObject({ success: true, data: { ratePerKm: 0.3 } });
  });

  test("refuses a negative mileage rate", () => {
    const result = parseForm(
      carInputSchema,
      formData({
        name: faker.vehicle.model(),
        consumption: "8",
        fuel: "diesel",
        ratePerKm: "-0,3",
      }),
    );

    expect(result).toMatchObject({ success: false, errors: { ratePerKm: "notNegative" } });
  });

  test("refuses an unrealistic mileage rate", () => {
    const result = parseForm(
      carInputSchema,
      formData({ name: faker.vehicle.model(), consumption: "8", fuel: "diesel", ratePerKm: "30" }),
    );

    expect(result).toMatchObject({ success: false, errors: { ratePerKm: "unrealisticRatePerKm" } });
  });

  test("requires a consumption", () => {
    const result = parseForm(carInputSchema, formData({ name: faker.vehicle.model() }));

    expect(result).toMatchObject({
      success: false,
      errors: { consumption: "consumptionRequired" },
    });
  });
});
