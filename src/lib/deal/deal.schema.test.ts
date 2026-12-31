import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { dealInputSchema } from "./deal.schema";

describe("dealInputSchema", () => {
  test("accepts decimal commas, empty numbers and presale links", () => {
    const link = { label: faker.company.name(), url: faker.internet.url() };

    const result = parseForm(
      dealInputSchema,
      formData({
        dealType: "doorDeal",
        doorPercent: "70",
        ticketPresale: "12,50",
        fee: "",
        presaleLinks: JSON.stringify([link]),
      }),
    );

    expect(result).toMatchObject({
      success: true,
      data: {
        doorPercent: 70,
        ticketPresale: 12.5,
        fee: null,
        presaleLinks: [link],
      },
    });
  });

  test("ignores a posted payment status and GEMA flag", () => {
    const result = parseForm(
      dealInputSchema,
      formData({ dealType: "fixedFee", invoiceStatus: "paid", gemaReported: "on" }),
    );

    assert(result.success);

    expect(Object.keys(result.data)).not.toContain("invoiceStatus");
    expect(Object.keys(result.data)).not.toContain("gemaReported");
  });

  test("rejects invalid numbers and percentages", () => {
    const result = parseForm(
      dealInputSchema,
      formData({ dealType: "doorDeal", doorPercent: "120", fee: "abc" }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { doorPercent: "atMostHundredPercent", fee: "invalidNumber" },
    });
  });

  test("reads three decimals as a percentage but not as a fee", () => {
    const result = parseForm(
      dealInputSchema,
      formData({ dealType: "doorDeal", doorPercent: "33,333", fee: "1.500" }),
    );

    assert(!result.success);

    expect(result.errors).toStrictEqual({ fee: "thousandsSeparator" });
  });

  test("rejects an invalid presale link", () => {
    const result = parseForm(
      dealInputSchema,
      formData({
        dealType: "fixedFee",
        presaleLinks: '[{"label":"","url":"data:text/html,<b>hi</b>"}]',
      }),
    );

    expect(result).toMatchObject({ success: false, errors: { presaleLinks: "invalidLink" } });
  });
});
