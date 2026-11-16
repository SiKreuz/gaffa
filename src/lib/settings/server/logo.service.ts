import type { BunFile } from "bun";

import {
  brandingFolder,
  filePath,
  removeFile,
  saveFile,
} from "#lib/attachment/server/attachmentStore.js";
import type { Db } from "#lib/server/db.js";

import { brandImageFormat, iconShapeProblem, logoContentMatches } from "../logo";
import type { BrandImage, IconShapeProblem, LogoFormat } from "../logo";
import type { AppIcon } from "./iconResponse";
import { getBrandImage, swapBrandImage } from "./settings.service";
import type { StoredBrandImage } from "./settings.service";

type BrandImageProblem = "logoUnreadable" | "iconUnreadable" | IconShapeProblem;

export type BrandImageResult = { ok: true } | { ok: false; message: BrandImageProblem };

type Checked = { ok: true; format: LogoFormat } | { ok: false; message: BrandImageProblem };

const fileId = (kind: BrandImage, version: number) => `${kind}-${version}`;

async function check(file: File, kind: BrandImage): Promise<Checked> {
  const format = brandImageFormat(file, kind);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (format === undefined || !logoContentMatches(bytes, format)) {
    return { ok: false, message: kind === "logo" ? "logoUnreadable" : "iconUnreadable" };
  }
  const problem = kind === "icon" ? iconShapeProblem(bytes) : undefined;
  return problem === undefined ? { ok: true, format } : { ok: false, message: problem };
}

async function forget(
  dataDir: string,
  kind: BrandImage,
  previous: StoredBrandImage | undefined,
): Promise<void> {
  if (previous !== undefined) {
    await removeFile(dataDir, brandingFolder, fileId(kind, previous.version));
  }
}

export async function setBrandImage(
  db: Db,
  dataDir: string,
  kind: BrandImage,
  file: File,
): Promise<BrandImageResult> {
  const checked = await check(file, kind);
  if (!checked.ok) {
    return checked;
  }
  let written: number | undefined;
  let previous: StoredBrandImage | undefined;
  try {
    previous = await swapBrandImage(db, kind, checked.format, async (version) => {
      written = version;
      await saveFile(dataDir, brandingFolder, fileId(kind, version), file);
    });
  } catch (error: unknown) {
    if (written !== undefined) {
      await removeFile(dataDir, brandingFolder, fileId(kind, written));
    }
    throw error;
  }
  await forget(dataDir, kind, previous);
  return { ok: true };
}

export async function removeBrandImage(db: Db, dataDir: string, kind: BrandImage): Promise<void> {
  const previous = await swapBrandImage(db, kind, null, () => Promise.resolve());
  await forget(dataDir, kind, previous);
}

export async function openBrandImage(
  db: Db,
  dataDir: string,
  kind: BrandImage,
): Promise<(StoredBrandImage & { file: BunFile }) | undefined> {
  const image = await getBrandImage(db, kind);
  if (image === undefined) {
    return undefined;
  }
  const file = Bun.file(filePath(dataDir, brandingFolder, fileId(kind, image.version)));
  return (await file.exists()) ? { ...image, file } : undefined;
}

export async function readAppIcon(db: Db, dataDir: string): Promise<AppIcon | undefined> {
  const icon = await openBrandImage(db, dataDir, "icon");
  return icon && { version: icon.version, png: await icon.file.bytes() };
}
