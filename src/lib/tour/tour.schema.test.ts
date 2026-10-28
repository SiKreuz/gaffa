import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { tourInputSchema } from "./tour.schema";

describe("tourInputSchema", () => {
  test("trims the name", () => {
    const result = parseForm(tourInputSchema, formData({ name: " Herbsttour " }));

    expect(result).toStrictEqual({ success: true, data: { name: "Herbsttour" } });
  });

  test("requires a name", () => {
    const result = parseForm(tourInputSchema, formData({ name: " " }));

    expect(result).toMatchObject({ success: false, errors: { name: "Bitte einen Namen angeben" } });
  });
});
