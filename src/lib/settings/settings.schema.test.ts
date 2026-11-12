import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import {
  discordInputSchema,
  discordWebhookInputSchema,
  settingsInputSchema,
} from "./settings.schema";

describe("settingsInputSchema", () => {
  test("falls back to defaults for empty settings", () => {
    const result = parseForm(settingsInputSchema, formData({}));

    expect(result).toStrictEqual({
      success: true,
      data: { homeAddress: "", petrolPrice: 1.8, dieselPrice: 1.7 },
    });
  });

  test("parses prices with a decimal comma", () => {
    const homeAddress = faker.location.city();

    const result = parseForm(
      settingsInputSchema,
      formData({
        homeAddress: ` ${homeAddress} `,
        petrolPrice: "1,89",
        dieselPrice: "1,69",
      }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { homeAddress, petrolPrice: 1.89, dieselPrice: 1.69 },
    });
  });
});

describe("discordInputSchema", () => {
  test.for(["de", "en"] as const)("accepts the language %s", (discordLocale) => {
    const result = parseForm(discordInputSchema, formData({ discordLocale }));

    expect(result).toStrictEqual({ success: true, data: { discordLocale } });
  });

  test("rejects an unknown language", () => {
    const result = parseForm(discordInputSchema, formData({ discordLocale: "fr" }));

    expect(result.success).toBe(false);
  });
});

describe("discordWebhookInputSchema", () => {
  test.for([
    "https://discord.com/api/webhooks/1234567890/abc_DEF-123",
    "https://discordapp.com/api/webhooks/1234567890/abc",
    "https://ptb.discord.com/api/webhooks/1234567890/abc",
  ])("accepts %s", (url) => {
    const result = parseForm(
      discordWebhookInputSchema,
      formData({ discordLocale: "en", discordWebhookUrl: ` ${url} `, discordReminderDays: "7" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { discordLocale: "en", discordWebhookUrl: url, discordReminderDays: 7 },
    });
  });

  test("accepts an empty URL to remove the webhook", () => {
    const result = parseForm(
      discordWebhookInputSchema,
      formData({ discordLocale: "de", discordWebhookUrl: "", discordReminderDays: "7" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { discordLocale: "de", discordWebhookUrl: "", discordReminderDays: 7 },
    });
  });

  test.for([
    "http://discord.com/api/webhooks/1234567890/abc",
    "https://discord.com.evil.example/api/webhooks/1234567890/abc",
    "https://example.com/api/webhooks/1234567890/abc",
    "https://discord.com/channels/1234567890",
  ])("rejects %s", (url) => {
    const result = parseForm(
      discordWebhookInputSchema,
      formData({ discordLocale: "de", discordWebhookUrl: url, discordReminderDays: "7" }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { discordWebhookUrl: "invalidWebhook" },
    });
  });

  test.for([
    ["1", 1],
    [" 14 ", 14],
    ["60", 60],
  ] as const)("accepts a reminder %s days ahead", ([posted, days]) => {
    const result = parseForm(
      discordWebhookInputSchema,
      formData({ discordLocale: "de", discordWebhookUrl: "", discordReminderDays: posted }),
    );

    expect(result).toMatchObject({ success: true, data: { discordReminderDays: days } });
  });

  test.for([
    ["", "reminderDaysRange"],
    ["0", "reminderDaysRange"],
    ["61", "reminderDaysRange"],
    ["2,5", "wholeNumber"],
    ["abc", "invalidNumber"],
  ] as const)("rejects a reminder of %o days with %s", ([posted, message]) => {
    const result = parseForm(
      discordWebhookInputSchema,
      formData({ discordLocale: "de", discordWebhookUrl: "", discordReminderDays: posted }),
    );

    expect(result).toMatchObject({ success: false, errors: { discordReminderDays: message } });
  });
});
