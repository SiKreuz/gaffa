import { faker } from "@faker-js/faker/locale/en";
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
      data: {
        name,
        consumption: 9.5,
        fuel: "petrol",
        seats: null,
        ratePerKm: null,
        electricityPrice: null,
      },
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

  test("keeps three decimals of the consumption and the rates", () => {
    const result = parseForm(
      carInputSchema,
      formData({
        name: faker.vehicle.model(),
        consumption: "17,125",
        fuel: "electric",
        ratePerKm: "1,125",
        electricityPrice: "1,125",
      }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { consumption: 17.125, ratePerKm: 1.125, electricityPrice: 1.125 },
    });
  });

  test("requires a consumption", () => {
    const result = parseForm(carInputSchema, formData({ name: faker.vehicle.model() }));

    expect(result).toMatchObject({
      success: false,
      errors: { consumption: "consumptionRequired" },
    });
  });

  test("parses an electric car's electricity price with a decimal comma", () => {
    const result = parseForm(
      carInputSchema,
      formData({
        name: faker.vehicle.model(),
        consumption: "18",
        fuel: "electric",
        electricityPrice: "0,39",
      }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { fuel: "electric", electricityPrice: 0.39 },
    });
  });

  test("leaves an electric car's electricity price empty", () => {
    const result = parseForm(
      carInputSchema,
      formData({ name: faker.vehicle.model(), consumption: "18", fuel: "electric" }),
    );

    expect(result).toMatchObject({ success: true, data: { electricityPrice: null } });
  });

  test.for(["diesel", "petrol"])("drops the electricity price of a %s car", (fuel) => {
    const result = parseForm(
      carInputSchema,
      formData({ name: faker.vehicle.model(), consumption: "8", fuel, electricityPrice: "0,4" }),
    );

    expect(result).toMatchObject({ success: true, data: { electricityPrice: null } });
  });

  test("refuses an unrealistic electricity price", () => {
    const result = parseForm(
      carInputSchema,
      formData({
        name: faker.vehicle.model(),
        consumption: "18",
        fuel: "electric",
        electricityPrice: "40",
      }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { electricityPrice: "unrealisticElectricityPrice" },
    });
  });
});
