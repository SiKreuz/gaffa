import { describe, expect, test } from "vitest";

import { formData } from "#lib/testing/formData.js";

import { dealSchema, parseForm, soundEngineerSchema, techSchema, travelSchema } from "./forms";

describe("parseForm", () => {
  test("accepts decimal commas, empty numbers and checkboxes", () => {
    const result = parseForm(
      dealSchema,
      formData({
        dealType: "tuerdeal",
        doorPercent: "70",
        ticketPresale: "12,50",
        fee: "",
        invoiceStatus: "offen",
        gemaReported: "on",
        presaleLinks: '[{"label":"Eventim","url":"https://example.com"}]',
      }),
    );
    expect(result).toMatchObject({
      success: true,
      data: {
        doorPercent: 70,
        ticketPresale: 12.5,
        fee: null,
        gemaReported: 1,
        presaleLinks: [{ label: "Eventim", url: "https://example.com" }],
      },
    });
  });

  test("rejects invalid numbers and percentages", () => {
    const result = parseForm(
      dealSchema,
      formData({ dealType: "tuerdeal", doorPercent: "120", fee: "abc", invoiceStatus: "offen" }),
    );
    expect(result).toMatchObject({
      success: false,
      errors: { doorPercent: "Höchstens 100 %", fee: "Keine gültige Zahl" },
    });
  });

  test("parses list sections from JSON", () => {
    const result = parseForm(
      techSchema,
      formData({ backline: '[{"name":"Drumset","provider":"venue","note":""}]' }),
    );
    expect(result).toMatchObject({
      success: true,
      data: { riderSent: 0, backline: [{ name: "Drumset", provider: "venue" }] },
    });
  });

  test("parses travel with the selected cars", () => {
    expect(
      parseForm(
        travelSchema,
        formData({
          people: "3",
          returnKm: "88,5",
          petrolPrice: "1,89",
          dieselPrice: "1,69",
          carIds: '["a","b"]',
        }),
      ),
    ).toMatchObject({
      success: true,
      data: {
        people: 3,
        returnKm: 88.5,
        returnMin: null,
        petrolPrice: 1.89,
        dieselPrice: 1.69,
        carIds: ["a", "b"],
      },
    });
  });

  test("parses a sound engineer and requires a name", () => {
    expect(
      parseForm(soundEngineerSchema, formData({ name: " Kim ", phone: "0171 123456" })),
    ).toStrictEqual({
      success: true,
      data: { name: "Kim", phone: "0171 123456", email: "" },
    });
    expect(parseForm(soundEngineerSchema, formData({ name: "" }))).toMatchObject({
      success: false,
      errors: { name: "Bitte einen Namen angeben" },
    });
  });

  test.for([
    ["", { soundEngineerId: null, houseEngineer: 0 }],
    ["haus", { soundEngineerId: null, houseEngineer: 1 }],
    ["e1", { soundEngineerId: "e1", houseEngineer: 0 }],
  ] as const)("maps the sound engineer choice %j", ([soundEngineer, data]) => {
    expect(parseForm(techSchema, formData({ soundEngineer }))).toMatchObject({
      success: true,
      data,
    });
  });
});
