import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import {
  accommodationInputSchema,
  hospitalityInputSchema,
  maxSpots,
  placeGuestInputSchema,
} from "./hospitality.schema";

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

function parseSpots(spots: unknown[]) {
  return parseForm(accommodationInputSchema, formData({ spots: JSON.stringify(spots) }));
}

describe("accommodationInputSchema", () => {
  test("parses a sleeping spot with its fields", () => {
    const guestId = faker.string.uuid();

    const result = parseSpots([
      { type: "hotel", beds: "4", checkIn: "15:00", breakfast: true, guestIds: [guestId] },
    ]);

    expect(result).toStrictEqual({
      success: true,
      data: {
        notNeeded: false,
        spots: [
          {
            id: "",
            type: "hotel",
            name: "",
            address: "",
            contact: "",
            link: "",
            beds: 4,
            checkIn: "15:00",
            breakfast: true,
            paid: false,
            notes: "",
            guestIds: [guestId],
            lat: null,
            lon: null,
          },
        ],
      },
    });
  });

  test("parses the not-needed checkbox and an empty list", () => {
    const result = parseForm(accommodationInputSchema, formData({ notNeeded: "on" }));

    expect(result).toStrictEqual({ success: true, data: { notNeeded: true, spots: [] } });
  });

  test("keeps the id of a spot that already exists", () => {
    const id = faker.string.uuid();

    const result = parseSpots([{ id }, {}]);

    expect(result).toMatchObject({ success: true, data: { spots: [{ id }, { id: "" }] } });
  });

  test("takes a picked address with its coordinates", () => {
    const address = faker.location.streetAddress();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();

    const result = parseSpots([{ address, lat, lon }]);

    expect(result).toMatchObject({ success: true, data: { spots: [{ address, lat, lon }] } });
  });

  test("refuses an address that was typed instead of picked", () => {
    const result = parseSpots([{ address: faker.location.streetAddress() }]);

    expect(result).toMatchObject({ success: false, errors: { spots: "addressNotPicked" } });
  });

  test("leaves the type unset when none is chosen", () => {
    const result = parseSpots([{ type: "" }]);

    expect(result).toMatchObject({ success: true, data: { spots: [{ type: null }] } });
  });

  test.for([
    {
      name: "a link that is not an http link",
      spot: { link: "data:text/html,<b>hi</b>" },
      message: "invalidLink",
    },
    { name: "an invalid check-in time", spot: { checkIn: "25:00" }, message: "invalidTime" },
    { name: "fractional beds", spot: { beds: "2,5" }, message: "wholeNumber" },
  ])("rejects $name", ({ spot, message }) => {
    const result = parseSpots([spot]);

    expect(result).toMatchObject({ success: false, errors: { spots: message } });
  });

  test("rejects a person in two spots", () => {
    const guestId = faker.string.uuid();

    const result = parseSpots([{ guestIds: [guestId] }, { guestIds: [guestId] }]);

    expect(result).toMatchObject({ success: false, errors: { spots: "guestTwice" } });
  });
});

describe("accommodationInputSchema limits", () => {
  test("rejects more spots than the limit", () => {
    const result = parseSpots(Array.from({ length: maxSpots + 1 }, () => ({})));

    expect(result).toMatchObject({ success: false, errors: { spots: "tooManySpots" } });
  });

  test("rejects a spot with an endless guest list", () => {
    const guestIds = Array.from({ length: 51 }, () => faker.string.uuid());

    const result = parseSpots([{ guestIds }]);

    expect(result).toMatchObject({ success: false, errors: { spots: "invalid" } });
  });
});

describe("placeGuestInputSchema", () => {
  test.for([
    { sleepsField: "on", sleeps: true },
    { sleepsField: "", sleeps: false },
  ])("reads sleeps as $sleeps", ({ sleepsField, sleeps }) => {
    const result = parseForm(placeGuestInputSchema, formData({ sleeps: sleepsField }));

    expect(result).toStrictEqual({ success: true, data: { sleeps } });
  });
});
