import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { techInputSchema } from "./tech.schema";

describe("techInputSchema", () => {
  test("parses the backline from JSON and missing checkboxes as false", () => {
    const result = parseForm(
      techInputSchema,
      formData({ backline: '[{"name":"Drumset","provider":"venue","note":""}]' }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: {
        soundEngineer: "",
        riderSent: false,
        stagePlotSent: false,
        inputListSent: false,
        techNotes: "",
        backline: [{ name: "Drumset", provider: "venue", note: "" }],
      },
    });
  });

  test("parses checked checkboxes and the sound engineer choice", () => {
    const result = parseForm(
      techInputSchema,
      formData({ soundEngineer: "haus", riderSent: "on", inputListSent: "on" }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { soundEngineer: "haus", riderSent: true, stagePlotSent: false, inputListSent: true },
    });
  });

  test("requires a name for every backline item", () => {
    const result = parseForm(
      techInputSchema,
      formData({ backline: '[{"name":"","provider":"venue","note":""}]' }),
    );

    expect(result).toMatchObject({ success: false, errors: { backline: "Bezeichnung fehlt" } });
  });
});
