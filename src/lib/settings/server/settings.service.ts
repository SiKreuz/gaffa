import type { Locale } from "#lib/i18n/locale.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Models, Scalars } from "#lib/server/db.js";

import { isLogoFormat } from "../logo";
import type { LogoFormat } from "../logo";
import type {
  BrandingInput,
  DiscordWebhookInput,
  RequestSettingsInput,
  RequestWindowInput,
  SettingsInput,
} from "../settings.schema";
import type { Branding, Settings } from "../settings.types";
import type { DiscordConfig } from "./discordConfig";
import {
  toBranding,
  toDiscordConfig,
  toDiscordSettingsRow,
  toRequestSettingsRow,
  toSettings,
} from "./settings.mapper";

type SettingsRow = Scalars<Models.Settings>;
type Home = Pick<SettingsRow, "homeAddress" | "homeLat" | "homeLon">;

const id = "default";

async function settingsRow(db: Db): Promise<SettingsRow> {
  const existing = await db.orm.Settings.where({ id }).first();
  if (existing) {
    return existing;
  }
  await transaction(db, (tx) => tx.orm.Settings.create({ id }));
  const created = await db.orm.Settings.where({ id }).first();
  if (!created) {
    throw new Error("Settings could not be created");
  }
  return created;
}

export async function getSettings(db: Db): Promise<Settings> {
  return toSettings(await settingsRow(db));
}

export async function getBranding(db: Db): Promise<Branding> {
  return toBranding(await settingsRow(db));
}

export async function updateBranding(db: Db, input: BrandingInput) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update(input));
}

export type StoredLogo = { format: LogoFormat; version: number };

export async function getLogo(db: Db): Promise<StoredLogo | undefined> {
  const { logoFile, logoVersion } = await settingsRow(db);
  return isLogoFormat(logoFile) ? { format: logoFile, version: logoVersion } : undefined;
}

export async function swapLogo(
  db: Db,
  format: LogoFormat | null,
  store: (version: number) => Promise<void>,
): Promise<StoredLogo | undefined> {
  await settingsRow(db);
  return transaction(db, async (tx) => {
    const row = await tx.orm.Settings.where({ id }).first();
    const previous =
      row && isLogoFormat(row.logoFile)
        ? { format: row.logoFile, version: row.logoVersion }
        : undefined;
    const version = (row?.logoVersion ?? 0) + (format ? 1 : 0);
    if (format) {
      await store(version);
    }
    await tx.orm.Settings.where({ id }).update({ logoFile: format, logoVersion: version });
    return previous;
  });
}

export async function getHome(db: Db): Promise<Home> {
  const { homeAddress, homeLat, homeLon } = await settingsRow(db);
  return { homeAddress, homeLat, homeLon };
}

export async function updateSettings(db: Db, input: SettingsInput) {
  const current = await settingsRow(db);
  const moved = current.homeAddress !== input.homeAddress;
  await transaction(db, (tx) =>
    tx.orm.Settings.where({ id }).update(
      moved ? { ...input, homeLat: null, homeLon: null } : input,
    ),
  );
}

export async function setHomeLocation(db: Db, homeLat: number, homeLon: number) {
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update({ homeLat, homeLon }));
}

export async function setDiscordLocale(db: Db, discordLocale: Locale) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update({ discordLocale }));
}

export async function getDiscordWebhookUrl(db: Db): Promise<string> {
  return (await settingsRow(db)).discordWebhookUrl;
}

export async function getDiscordAnswerReminderDays(db: Db): Promise<number | null> {
  const { discordWebhookUrl, discordAnswerReminder, discordAnswerReminderDays } =
    await settingsRow(db);
  return discordWebhookUrl === "" || discordAnswerReminder === 0 ? null : discordAnswerReminderDays;
}

export async function getDiscordReminderDays(db: Db): Promise<number | null> {
  const { discordWebhookUrl, discordReminderDays } = await settingsRow(db);
  return discordWebhookUrl === "" ? null : discordReminderDays;
}

export async function getDiscordConfig(db: Db): Promise<DiscordConfig> {
  return toDiscordConfig(await settingsRow(db));
}

export async function updateDiscordSettings(db: Db, input: DiscordWebhookInput) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update(toDiscordSettingsRow(input)));
}

export async function updateRequestSettings(
  db: Db,
  input: RequestWindowInput | RequestSettingsInput,
) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update(toRequestSettingsRow(input)));
}

export async function setDiscordWebhookUrl(db: Db, discordWebhookUrl: string) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update({ discordWebhookUrl }));
}
