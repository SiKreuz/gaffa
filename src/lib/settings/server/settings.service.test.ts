import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import {
  buildDiscordSettingsInput,
  buildRequestSettingsInput,
  saveDiscordSettings,
} from "#lib/discord/server/fakeDiscord.js";
import { buildBrandingInput, buildSettingsInput, test } from "#lib/server/testing.js";

import {
  getBranding,
  getDiscordAnswerReminder,
  getDiscordConfig,
  getDiscordReminder,
  getDiscordWebhookUrl,
  getHome,
  getSettings,
  setDiscordLocale,
  setDiscordWebhookUrl,
  setHomeLocation,
  updateDiscordSettings,
  updateFinanceSettings,
  updateRequestSettings,
  updateBranding,
  updateSettings,
} from "./settings.service";

const storedDefaults = {
  discordLocale: "de",
  discordReminderDays: 7,
  discordPostTime: "10:00",
  discordRequestPing: true,
  discordAnswerReminder: true,
  discordAnswerReminderDays: 2,
  discordNoticeConfirmed: true,
  discordNoticeDeclined: true,
  discordNoticeCancelled: true,
  bandCutPercent: 0,
  engineerMinimum: 0,
} as const;

describe("settings", () => {
  test("stores the band cut and the engineer minimum", async ({ db }) => {
    const input = {
      bandCutPercent: faker.number.float({ min: 0, max: 100, fractionDigits: 1 }),
      engineerMinimum: faker.number.float({ min: 0, max: 500, fractionDigits: 2 }),
    };

    await updateFinanceSettings(db, input);
    const settings = await getSettings(db);

    expect(settings).toMatchObject(input);
  });

  test("starts with defaults", async ({ db }) => {
    const settings = await getSettings(db);

    expect(settings).toStrictEqual({
      homeAddress: "",
      homeLat: null,
      homeLon: null,
      petrolPrice: 1.8,
      dieselPrice: 1.7,
      ...storedDefaults,
      answerDays: null,
    });
  });

  test("returns the saved settings as a DTO", async ({ db }) => {
    const input = buildSettingsInput();

    await updateSettings(db, input);
    const settings = await getSettings(db);

    expect(settings).toStrictEqual({ ...input, ...storedDefaults, answerDays: null });
  });

  test("stores the answer window alone and keeps the Discord request options", async ({ db }) => {
    const answerDays = faker.number.int({ min: 1, max: 60 });

    await updateRequestSettings(db, { answerDays });
    const settings = await getSettings(db);

    expect(settings).toMatchObject({
      answerDays,
      discordRequestPing: storedDefaults.discordRequestPing,
      discordAnswerReminder: storedDefaults.discordAnswerReminder,
    });
  });

  test("stores the answer window with the Discord request options", async ({ db }) => {
    const input = buildRequestSettingsInput({ answerDays: faker.number.int({ min: 1, max: 60 }) });

    await updateRequestSettings(db, input);
    const settings = await getSettings(db);

    expect(settings).toMatchObject(input);
  });

  test("stores the Discord language", async ({ db }) => {
    await setDiscordLocale(db, "en");
    const settings = await getSettings(db);

    expect(settings.discordLocale).toBe("en");
  });

  test("stores every Discord setting at once", async ({ db }) => {
    const { discordWebhookUrl, ...input } = buildDiscordSettingsInput();

    await updateDiscordSettings(db, { ...input, discordWebhookUrl });
    const settings = await getSettings(db);

    expect(settings).toMatchObject(input);
    expect(await getDiscordWebhookUrl(db)).toBe(discordWebhookUrl);
  });

  test("keeps the stored answer reminder days when none are posted", async ({ db }) => {
    await updateRequestSettings(db, buildRequestSettingsInput({ discordAnswerReminderDays: 5 }));

    await updateRequestSettings(
      db,
      buildRequestSettingsInput({ discordAnswerReminder: false, discordAnswerReminderDays: null }),
    );

    expect(await getSettings(db)).toMatchObject({
      discordAnswerReminder: false,
      discordAnswerReminderDays: 5,
    });
  });

  test("hands the Discord senders their whole configuration", async ({ db }) => {
    const input = await saveDiscordSettings(db);

    const config = await getDiscordConfig(db);

    expect(config).toStrictEqual({
      webhookUrl: input.discordWebhookUrl,
      locale: input.discordLocale,
      reminderDays: input.discordReminderDays,
      postTime: input.discordPostTime,
      requestPing: input.discordRequestPing,
      answerReminder: input.discordAnswerReminder,
      answerReminderDays: input.discordAnswerReminderDays,
      notices: {
        confirmed: input.discordNoticeConfirmed,
        declined: input.discordNoticeDeclined,
        cancelled: input.discordNoticeCancelled,
      },
      color: 9_649_539,
    });
  });

  test.for([
    ["", null],
    ["https://discord.com/api/webhooks/1/abc", { days: 0, time: "07:30" }],
  ] as const)(
    "reports the reminder timing for the webhook %o as %o",
    async ([url, timing], { db }) => {
      await updateDiscordSettings(
        db,
        buildDiscordSettingsInput({
          discordWebhookUrl: url,
          discordReminderDays: 0,
          discordPostTime: "07:30",
        }),
      );

      expect(await getDiscordReminder(db)).toStrictEqual(timing);
    },
  );

  test.for([
    ["", true, null],
    ["https://discord.com/api/webhooks/1/abc", false, null],
    ["https://discord.com/api/webhooks/1/abc", true, { days: 4, time: "07:30" }],
  ] as const)(
    "reports the answer reminder timing for the webhook %o, switched on %o, as %o",
    async ([url, on, timing], { db }) => {
      await saveDiscordSettings(db, {
        discordWebhookUrl: url,
        discordPostTime: "07:30",
        discordAnswerReminder: on,
        discordAnswerReminderDays: 4,
      });

      expect(await getDiscordAnswerReminder(db)).toStrictEqual(timing);
    },
  );

  test("keeps the Discord webhook out of the settings DTO", async ({ db }) => {
    const url = faker.internet.url();

    await setDiscordWebhookUrl(db, url);

    expect(await getDiscordWebhookUrl(db)).toBe(url);
    expect(await getSettings(db)).not.toHaveProperty("discordWebhookUrl");
  });

  test("keeps the home location while the address stays", async ({ db }) => {
    const input = buildSettingsInput();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    await updateSettings(db, input);
    await setHomeLocation(db, lat, lon);

    const result = await updateSettings(db, { ...input, petrolPrice: input.petrolPrice + 0.1 });
    const home = await getHome(db);

    expect(home).toStrictEqual({ homeAddress: input.homeAddress, homeLat: lat, homeLon: lon });
    expect(result).toBe("saved");
  });

  test("stores the picked home location when the address changes", async ({ db }) => {
    await updateSettings(db, buildSettingsInput());
    const input = buildSettingsInput({
      homeLat: faker.location.latitude(),
      homeLon: faker.location.longitude(),
    });

    await updateSettings(db, input);
    const home = await getHome(db);

    expect(home).toStrictEqual({
      homeAddress: input.homeAddress,
      homeLat: input.homeLat,
      homeLon: input.homeLon,
    });
  });

  test("stores coordinates picked for an unchanged home that had none", async ({ db }) => {
    const input = buildSettingsInput();
    await updateSettings(db, input);
    const homeLat = faker.location.latitude();
    const homeLon = faker.location.longitude();

    await updateSettings(db, { ...input, homeLat, homeLon });
    const home = await getHome(db);

    expect(home).toMatchObject({ homeLat, homeLon });
  });

  test("forgets the home location when the address changes", async ({ db }) => {
    const input = buildSettingsInput();
    const moved = buildSettingsInput();
    await updateSettings(db, input);
    await setHomeLocation(db, faker.location.latitude(), faker.location.longitude());

    const result = await updateSettings(db, { ...input, homeAddress: moved.homeAddress });
    const home = await getHome(db);

    expect(home).toStrictEqual({ homeAddress: moved.homeAddress, homeLat: null, homeLon: null });
    expect(result).toBe("moved");
  });
});

describe("branding", () => {
  test("starts with myband and its purple", async ({ db }) => {
    const branding = await getBranding(db);

    expect(branding).toStrictEqual({
      bandName: "myband",
      brandColor: "#933D83",
      logoVersion: null,
      iconVersion: null,
    });
  });

  test("returns the saved band name and color", async ({ db }) => {
    const input = buildBrandingInput();

    await updateBranding(db, input);
    const branding = await getBranding(db);

    expect(branding).toStrictEqual({ ...input, logoVersion: null, iconVersion: null });
  });

  test("keeps the branding out of the settings", async ({ db }) => {
    await updateBranding(db, buildBrandingInput());

    const settings = await getSettings(db);

    expect(settings).not.toHaveProperty("bandName");
  });

  test("refuses a stored color that is no hex color", async ({ db }) => {
    await updateBranding(db, buildBrandingInput({ brandColor: "red;}" }));

    await expect(getBranding(db)).rejects.toThrow(/pattern/u);
  });

  test("colours Discord embeds in the brand color", async ({ db }) => {
    await updateBranding(db, buildBrandingInput({ brandColor: "#2e8b57" }));

    const config = await getDiscordConfig(db);

    expect(config.color).toBe(3_050_327);
  });
});
