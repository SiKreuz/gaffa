import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { dealInputSchema } from "./deal.schema";

describe("dealInputSchema", () => {
  test("accepts decimal commas, empty numbers, the GEMA checkbox and presale links", () => {
    const link = { label: faker.company.name(), url: faker.internet.url() };

    const result = parseForm(
      dealInputSchema,
      formData({
        dealType: "doorDeal",
        doorPercent: "70",
        ticketPresale: "12,50",
        fee: "",
        invoiceStatus: "open",
        gemaReported: "on",
        presaleLinks: JSON.stringify([link]),
      }),
    );

    expect(result).toMatchObject({
      success: true,
      data: {
        doorPercent: 70,
        ticketPresale: 12.5,
        fee: null,
        gemaReported: true,
        presaleLinks: [link],
      },
    });
  });

  test("treats a missing GEMA checkbox as not reported", () => {
    const result = parseForm(
      dealInputSchema,
      formData({ dealType: "fixedFee", invoiceStatus: "open" }),
    );

    expect(result).toMatchObject({ success: true, data: { gemaReported: false } });
  });

  test("rejects invalid numbers and percentages", () => {
    const result = parseForm(
      dealInputSchema,
      formData({ dealType: "doorDeal", doorPercent: "120", fee: "abc", invoiceStatus: "open" }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { doorPercent: "atMostHundredPercent", fee: "invalidNumber" },
    });
  });

  test("rejects an invalid presale link", () => {
    const result = parseForm(
      dealInputSchema,
      formData({
        dealType: "fixedFee",
        invoiceStatus: "open",
        presaleLinks: '[{"label":"","url":"data:text/html,<b>hi</b>"}]',
      }),
    );

    expect(result).toMatchObject({ success: false, errors: { presaleLinks: "invalidLink" } });
  });
});
