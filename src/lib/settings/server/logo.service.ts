import type { BunFile } from "bun";

import {
  brandingFolder,
  filePath,
  removeFile,
  saveFile,
} from "#lib/attachment/server/attachmentStore.js";
import type { Db } from "#lib/server/db.js";

import { logoContentMatches, logoFormat } from "../logo";
import type { LogoFormat } from "../logo";
import { getLogo, swapLogo } from "./settings.service";
import type { StoredLogo } from "./settings.service";

export type LogoResult = { ok: true } | { ok: false; message: "logoUnreadable" };

const fileId = (version: number) => `logo-${version}`;

async function readableFormat(file: File): Promise<LogoFormat | undefined> {
  const format = logoFormat(file);
  const bytes = new Uint8Array(await file.arrayBuffer());
  return format !== undefined && logoContentMatches(bytes, format) ? format : undefined;
}

async function forget(dataDir: string, previous: StoredLogo | undefined): Promise<void> {
  if (previous !== undefined) {
    await removeFile(dataDir, brandingFolder, fileId(previous.version));
  }
}

export async function setLogo(db: Db, dataDir: string, file: File): Promise<LogoResult> {
  const format = await readableFormat(file);
  if (format === undefined) {
    return { ok: false, message: "logoUnreadable" };
  }
  let written: number | undefined;
  let previous: StoredLogo | undefined;
  try {
    previous = await swapLogo(db, format, async (version) => {
      written = version;
      await saveFile(dataDir, brandingFolder, fileId(version), file);
    });
  } catch (error: unknown) {
    if (written !== undefined) {
      await removeFile(dataDir, brandingFolder, fileId(written));
    }
    throw error;
  }
  await forget(dataDir, previous);
  return { ok: true };
}

export async function removeLogo(db: Db, dataDir: string): Promise<void> {
  const previous = await swapLogo(db, null, () => Promise.resolve());
  await forget(dataDir, previous);
}

export async function openLogo(
  db: Db,
  dataDir: string,
): Promise<{ format: LogoFormat; file: BunFile } | undefined> {
  const logo = await getLogo(db);
  if (logo === undefined) {
    return undefined;
  }
  const file = Bun.file(filePath(dataDir, brandingFolder, fileId(logo.version)));
  return (await file.exists()) ? { format: logo.format, file } : undefined;
}
