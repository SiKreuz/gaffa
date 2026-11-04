import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { accommodationInputSchema, hospitalityInputSchema } from "./hospitality.schema";

describe("hospitalityInputSchema", () => {
  test("parses catering as a checkbox and the buyout with a decimal comma", () => {
    const drinks = faker.lorem.words();

    const result = parseForm(
      hospitalityInputSchema,
      formData({ catering: "on", drinks, buyout: "62,5" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { catering: true, drinks, buyout: 62.5, hospitalityNotes: "" },
    });
  });

  test("treats a missing catering checkbox as no catering", () => {
    const result = parseForm(hospitalityInputSchema, formData({}));

    expect(result).toMatchObject({ success: true, data: { catering: false, buyout: null } });
  });
});

describe("accommodationInputSchema", () => {
  test("parses the accommodation with its checkboxes", () => {
    const result = parseForm(
      accommodationInputSchema,
      formData({ accommodationType: "hotel", beds: "4", checkIn: "15:00", breakfast: "on" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: {
        accommodationType: "hotel",
        accommodationName: "",
        accommodationAddress: "",
        accommodationLink: "",
        beds: 4,
        checkIn: "15:00",
        breakfast: true,
        accommodationPaid: false,
        accommodationNotes: "",
      },
    });
  });

  test("leaves the type unset when none is chosen", () => {
    const result = parseForm(accommodationInputSchema, formData({ accommodationType: "" }));

    expect(result).toMatchObject({ success: true, data: { accommodationType: null } });
  });

  test("rejects a link that is not an http link", () => {
    const result = parseForm(
      accommodationInputSchema,
      formData({ accommodationLink: "data:text/html,<b>hi</b>" }),
    );

    expect(result).toMatchObject({ success: false, errors: { accommodationLink: "invalidLink" } });
  });

  test("rejects an invalid check-in time and fractional beds", () => {
    const result = parseForm(
      accommodationInputSchema,
      formData({ accommodationType: "hotel", beds: "2,5", checkIn: "25:00" }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { beds: "wholeNumber", checkIn: "invalidTime" },
    });
  });
});
