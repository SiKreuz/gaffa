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
      data: { homeAddress: "", petrolPrice: 1.8, dieselPrice: 1.7, answerDays: null },
    });
  });

  test.for([
    ["1", 1],
    ["14", 14],
    ["60", 60],
  ] as const)("accepts an answer window of %s days", ([answerDays, expected]) => {
    const result = parseForm(settingsInputSchema, formData({ answerDays }));

    expect(result).toMatchObject({ success: true, data: { answerDays: expected } });
  });

  test.for(["0", "61", "2,5"])("rejects an answer window of %s days", (answerDays) => {
    const result = parseForm(settingsInputSchema, formData({ answerDays }));

    expect(result.success).toBe(false);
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
      data: { homeAddress, petrolPrice: 1.89, dieselPrice: 1.69, answerDays: null },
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

const discordDefaults = {
  discordLocale: "de",
  discordReminderDays: 7,
  discordRequestPing: false,
  discordAnswerReminder: false,
  discordAnswerReminderDays: 2,
  discordPingEveryone: false,
  discordNoticeConfirmed: false,
  discordNoticeDeclined: false,
  discordNoticeCancelled: false,
};

function webhookForm(fields: Record<string, string>) {
  return formData({
    discordLocale: "de",
    discordWebhookUrl: "",
    discordReminderDays: "7",
    discordAnswerReminderDays: "2",
    ...fields,
  });
}

describe("discordWebhookInputSchema", () => {
  test.for([
    "https://discord.com/api/webhooks/1234567890/abc_DEF-123",
    "https://discordapp.com/api/webhooks/1234567890/abc",
    "https://ptb.discord.com/api/webhooks/1234567890/abc",
  ])("accepts %s", (url) => {
    const result = parseForm(
      discordWebhookInputSchema,
      webhookForm({ discordLocale: "en", discordWebhookUrl: ` ${url} ` }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { ...discordDefaults, discordLocale: "en", discordWebhookUrl: url },
    });
  });

  test("accepts an empty URL to remove the webhook", () => {
    const result = parseForm(discordWebhookInputSchema, webhookForm({}));

    expect(result).toStrictEqual({
      success: true,
      data: { ...discordDefaults, discordWebhookUrl: "" },
    });
  });

  test.for([
    "http://discord.com/api/webhooks/1234567890/abc",
    "https://discord.com.evil.example/api/webhooks/1234567890/abc",
    "https://example.com/api/webhooks/1234567890/abc",
    "https://discord.com/channels/1234567890",
  ])("rejects %s", (url) => {
    const result = parseForm(discordWebhookInputSchema, webhookForm({ discordWebhookUrl: url }));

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
      webhookForm({ discordReminderDays: posted }),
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
      webhookForm({ discordReminderDays: posted }),
    );

    expect(result).toMatchObject({ success: false, errors: { discordReminderDays: message } });
  });

  test("reads the request switches as checkboxes", () => {
    const result = parseForm(
      discordWebhookInputSchema,
      webhookForm({
        discordRequestPing: "on",
        discordAnswerReminder: "on",
        discordPingEveryone: "on",
      }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { discordRequestPing: true, discordAnswerReminder: true, discordPingEveryone: true },
    });
  });

  test("reads the status notice switches as checkboxes", () => {
    const result = parseForm(
      discordWebhookInputSchema,
      webhookForm({ discordNoticeConfirmed: "on", discordNoticeCancelled: "on" }),
    );

    expect(result).toMatchObject({
      success: true,
      data: {
        discordNoticeConfirmed: true,
        discordNoticeDeclined: false,
        discordNoticeCancelled: true,
      },
    });
  });

  test.for([
    ["1", 1],
    [" 14 ", 14],
  ] as const)("accepts an answer reminder %s days ahead", ([posted, days]) => {
    const result = parseForm(
      discordWebhookInputSchema,
      webhookForm({ discordAnswerReminderDays: posted }),
    );

    expect(result).toMatchObject({ success: true, data: { discordAnswerReminderDays: days } });
  });

  test.for([
    ["", "answerReminderDaysRange"],
    ["0", "answerReminderDaysRange"],
    ["15", "answerReminderDaysRange"],
    ["1,5", "wholeNumber"],
  ] as const)("rejects an answer reminder of %o days with %s", ([posted, message]) => {
    const result = parseForm(
      discordWebhookInputSchema,
      webhookForm({ discordAnswerReminder: "on", discordAnswerReminderDays: posted }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { discordAnswerReminderDays: message },
    });
  });

  test("leaves the answer reminder days empty while that reminder is off", () => {
    const result = parseForm(
      discordWebhookInputSchema,
      webhookForm({ discordAnswerReminderDays: "" }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { discordAnswerReminder: false, discordAnswerReminderDays: null },
    });
  });

  test("still rejects answer reminder days out of range while that reminder is off", () => {
    const result = parseForm(
      discordWebhookInputSchema,
      webhookForm({ discordAnswerReminderDays: "15" }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { discordAnswerReminderDays: "answerReminderDaysRange" },
    });
  });
});
