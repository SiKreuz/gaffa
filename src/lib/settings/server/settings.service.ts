import type { ReminderTiming } from "#lib/discord/reminder.js";
import type { Locale } from "#lib/i18n/locale.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Models, Scalars, Tx } from "#lib/server/db.js";
import { forgetHomeRoutes } from "#lib/venue/server/venue.service.js";

import { isLogoFormat } from "../logo";
import type { BrandImage, LogoFormat } from "../logo";
import type {
  BrandingInput,
  DiscordWebhookInput,
  FinanceSettingsInput,
  FuelPricesInput,
  HomeInput,
  RequestSettingsInput,
  RequestWindowInput,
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

export type StoredBrandImage = { format: LogoFormat; version: number };

function imageColumnsOf(row: SettingsRow, kind: BrandImage) {
  return kind === "logo"
    ? { file: row.logoFile, version: row.logoVersion }
    : { file: row.iconFile, version: row.iconVersion };
}

function storedImage(row: SettingsRow, kind: BrandImage): StoredBrandImage | undefined {
  const { file, version } = imageColumnsOf(row, kind);
  return isLogoFormat(file) ? { format: file, version } : undefined;
}

function imageColumns(kind: BrandImage, format: LogoFormat | null, version: number) {
  return kind === "logo"
    ? { logoFile: format, logoVersion: version }
    : { iconFile: format, iconVersion: version };
}

export async function getBrandImage(
  db: Db,
  kind: BrandImage,
): Promise<StoredBrandImage | undefined> {
  return storedImage(await settingsRow(db), kind);
}

export async function swapBrandImage(
  db: Db,
  kind: BrandImage,
  format: LogoFormat | null,
  store: (version: number) => Promise<void>,
): Promise<StoredBrandImage | undefined> {
  await settingsRow(db);
  return transaction(db, async (tx) => {
    const row = await tx.orm.Settings.where({ id }).first();
    const previous = row ? storedImage(row, kind) : undefined;
    const counted = row ? imageColumnsOf(row, kind).version : 0;
    const version = counted + (format ? 1 : 0);
    if (format) {
      await store(version);
    }
    await tx.orm.Settings.where({ id }).update(imageColumns(kind, format, version));
    return previous;
  });
}

export async function getHome(db: Db): Promise<Home> {
  const { homeAddress, homeLat, homeLon } = await settingsRow(db);
  return { homeAddress, homeLat, homeLon };
}

export async function updateFuelPrices(db: Db, input: FuelPricesInput) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update(input));
}

export async function updateHome(db: Db, input: HomeInput): Promise<"saved" | "moved"> {
  const current = await settingsRow(db);
  const moved = current.homeAddress !== input.homeAddress;
  const located = current.homeLat !== null && current.homeLon !== null;
  const { homeLat: _lat, homeLon: _lon, ...fields } = input;
  await transaction(db, async (tx) => {
    await tx.orm.Settings.where({ id }).update(!moved && located ? fields : input);
    if (moved) {
      await forgetHomeRoutes(tx);
    }
  });
  return moved ? "moved" : "saved";
}

export async function setHomeLocation(db: Db, homeLat: number, homeLon: number) {
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update({ homeLat, homeLon }));
}

export async function hasHomeAt(tx: Tx, homeLat: number, homeLon: number): Promise<boolean> {
  return (await tx.orm.Settings.where({ id, homeLat, homeLon }).select("id").first()) !== null;
}

export async function setDiscordLocale(db: Db, discordLocale: Locale) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update({ discordLocale }));
}

export async function getDiscordWebhookUrl(db: Db): Promise<string> {
  return (await settingsRow(db)).discordWebhookUrl;
}

export async function getDiscordAnswerReminder(db: Db): Promise<ReminderTiming | null> {
  const row = await settingsRow(db);
  return row.discordWebhookUrl === "" || !row.discordAnswerReminder
    ? null
    : { days: row.discordAnswerReminderDays, time: row.discordPostTime };
}

export async function getDiscordReminder(db: Db): Promise<ReminderTiming | null> {
  const { discordWebhookUrl, discordReminderDays, discordPostTime } = await settingsRow(db);
  return discordWebhookUrl === "" ? null : { days: discordReminderDays, time: discordPostTime };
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

export async function updateFinanceSettings(db: Db, input: FinanceSettingsInput) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update(input));
}
