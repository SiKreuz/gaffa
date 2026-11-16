import { faker } from "@faker-js/faker";
import { assert, describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import {
  brandingInputSchema,
  discordInputSchema,
  discordWebhookInputSchema,
  requestSettingsInputSchema,
  requestWindowInputSchema,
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

describe("requestWindowInputSchema", () => {
  test("leaves an empty answer window empty", () => {
    const result = parseForm(requestWindowInputSchema, formData({ answerDays: "" }));

    expect(result).toStrictEqual({ success: true, data: { answerDays: null } });
  });

  test.for([
    ["1", 1],
    ["14", 14],
    ["60", 60],
  ] as const)("accepts an answer window of %s days", ([answerDays, expected]) => {
    const result = parseForm(requestWindowInputSchema, formData({ answerDays }));

    expect(result).toMatchObject({ success: true, data: { answerDays: expected } });
  });

  test.for(["0", "61", "2,5"])("rejects an answer window of %s days", (answerDays) => {
    const result = parseForm(requestWindowInputSchema, formData({ answerDays }));

    expect(result.success).toBe(false);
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
  discordNoticeConfirmed: false,
  discordNoticeDeclined: false,
  discordNoticeCancelled: false,
};

function webhookForm(fields: Record<string, string>) {
  return formData({
    discordLocale: "de",
    discordWebhookUrl: "",
    discordReminderDays: "7",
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
});

function requestForm(fields: Record<string, string>) {
  return formData({ answerDays: "14", discordAnswerReminderDays: "2", ...fields });
}

describe("requestSettingsInputSchema", () => {
  test("reads the answer window with the Discord request options", () => {
    const result = parseForm(requestSettingsInputSchema, requestForm({}));

    expect(result).toStrictEqual({
      success: true,
      data: {
        answerDays: 14,
        discordRequestPing: false,
        discordAnswerReminder: false,
        discordAnswerReminderDays: 2,
      },
    });
  });

  test("reads the request switches as checkboxes", () => {
    const result = parseForm(
      requestSettingsInputSchema,
      requestForm({
        discordRequestPing: "on",
        discordAnswerReminder: "on",
      }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { discordRequestPing: true, discordAnswerReminder: true },
    });
  });

  test.for([
    ["1", 1],
    [" 14 ", 14],
  ] as const)("accepts an answer reminder %s days ahead", ([posted, days]) => {
    const result = parseForm(
      requestSettingsInputSchema,
      requestForm({ discordAnswerReminderDays: posted }),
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
      requestSettingsInputSchema,
      requestForm({ discordAnswerReminder: "on", discordAnswerReminderDays: posted }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { discordAnswerReminderDays: message },
    });
  });

  test("leaves the answer reminder days empty while that reminder is off", () => {
    const result = parseForm(
      requestSettingsInputSchema,
      requestForm({ discordAnswerReminderDays: "" }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { discordAnswerReminder: false, discordAnswerReminderDays: null },
    });
  });

  test("still rejects answer reminder days out of range while that reminder is off", () => {
    const result = parseForm(
      requestSettingsInputSchema,
      requestForm({ discordAnswerReminderDays: "15" }),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { discordAnswerReminderDays: "answerReminderDaysRange" },
    });
  });
});

describe("brandingInputSchema", () => {
  test("trims the band name", () => {
    const bandName = faker.music.artist();

    const result = parseForm(brandingInputSchema, formData({ bandName: ` ${bandName} ` }));

    expect(result).toStrictEqual({ success: true, data: { bandName } });
  });

  test.for(["", "   "])("requires a band name for %o", (bandName) => {
    const result = parseForm(brandingInputSchema, formData({ bandName }));

    expect(result).toMatchObject({ success: false, errors: { bandName: "nameRequired" } });
  });

  test("rejects a band name longer than 60 characters", () => {
    const result = parseForm(brandingInputSchema, formData({ bandName: "x".repeat(61) }));

    assert(!result.success);
    expect(result.errors).toHaveProperty("bandName");
  });
});
