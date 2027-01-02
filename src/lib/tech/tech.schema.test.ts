import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import { techInputSchema } from "./tech.schema";

describe("techInputSchema", () => {
  test("parses the backline from JSON and missing checkboxes as false", () => {
    const item = { name: faker.music.genre(), provider: "venue", note: faker.lorem.words() };

    const result = parseForm(techInputSchema, formData({ backline: JSON.stringify([item]) }));

    expect(result).toStrictEqual({
      success: true,
      data: {
        soundEngineers: [],
        houseEngineer: false,
        riderSent: false,
        techNotes: "",
        backline: [item],
      },
    });
  });

  test("parses checked checkboxes", () => {
    const result = parseForm(techInputSchema, formData({ houseEngineer: "on", riderSent: "on" }));

    expect(result).toMatchObject({
      success: true,
      data: { soundEngineers: [], houseEngineer: true, riderSent: true },
    });
  });

  test("parses several sound engineers, each once", () => {
    const [first, second] = [fakeId("user"), fakeId("user")];
    const soundEngineers = JSON.stringify([first, second, first]);

    const result = parseForm(techInputSchema, formData({ soundEngineers }));

    expect(result).toMatchObject({ success: true, data: { soundEngineers: [first, second] } });
  });

  test("refuses a house engineer next to picked people", () => {
    const soundEngineers = JSON.stringify([fakeId("user")]);

    const result = parseForm(techInputSchema, formData({ soundEngineers, houseEngineer: "on" }));

    expect(result).toMatchObject({
      success: false,
      errors: { soundEngineers: "houseEngineerAlone" },
    });
  });

  test("requires a name for every backline item", () => {
    const result = parseForm(
      techInputSchema,
      formData({ backline: '[{"name":"","provider":"venue","note":""}]' }),
    );

    expect(result).toMatchObject({ success: false, errors: { backline: "labelMissing" } });
  });
});
