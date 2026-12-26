import type { BunFile } from "bun";

import {
  avatarFolder,
  filePath,
  moveFile,
  removeFile,
  saveFile,
} from "#lib/attachment/server/attachmentStore.js";
import type { UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";

export type AvatarSource = {
  dataDir: string;
  issuer: string;
  fetch: (url: URL, init: RequestInit) => Promise<Response>;
};

const avatarTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const maxAvatarSize = 5 * 1024 * 1024;
const timeoutMs = 5000;

async function readCapped(response: Response, type: string): Promise<Blob> {
  const length = Number(response.headers.get("Content-Length") ?? 0);
  if (length > maxAvatarSize || response.body === null) {
    throw new Error(`Refused an avatar of ${length} bytes`);
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > maxAvatarSize) {
      throw new Error(`Refused an avatar over ${maxAvatarSize} bytes`);
    }
    chunks.push(chunk);
  }
  return new Blob([Buffer.concat(chunks)], { type });
}

async function fetchAvatar({ issuer, fetch }: AvatarSource, picture: string): Promise<Blob> {
  const url = URL.parse(picture);
  if (url?.origin !== new URL(issuer).origin) {
    throw new Error(`Refused an avatar from another origin than ${issuer}`);
  }
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs),
  });
  const type = response.headers.get("Content-Type")?.split(";")[0]?.trim() ?? "";
  if (!response.ok || !avatarTypes.has(type)) {
    throw new Error(`Refused an avatar with status ${response.status} and type ${type}`);
  }
  return readCapped(response, type);
}

async function removeAvatar(db: Db, dataDir: string, userId: UserId): Promise<void> {
  await transaction(db, (tx) =>
    tx.orm.User.where({ id: userId }).updateFirst({ avatarType: null, avatarUpdatedAt: null }),
  );
  await removeFile(dataDir, avatarFolder, userId);
}

async function isStored(db: Db, dataDir: string, userId: UserId, image: Blob): Promise<boolean> {
  const user = await db.orm.User.where({ id: userId }).select("avatarType").first();
  const stored = Bun.file(filePath(dataDir, avatarFolder, userId));
  if (user?.avatarType !== image.type || !(await stored.exists())) {
    return false;
  }
  return Buffer.from(await stored.bytes()).equals(await image.bytes());
}

export async function syncAvatar(
  db: Db,
  source: AvatarSource,
  userId: UserId,
  picture: string,
): Promise<void> {
  if (picture === "") {
    await removeAvatar(db, source.dataDir, userId);
    return;
  }
  const image = await fetchAvatar(source, picture);
  if (await isStored(db, source.dataDir, userId, image)) {
    return;
  }
  const staged = `${userId}-staged`;
  await saveFile(source.dataDir, avatarFolder, staged, image);
  try {
    await transaction(db, async (tx) => {
      await tx.orm.User.where({ id: userId }).updateFirst({
        avatarType: image.type,
        avatarUpdatedAt: now(),
      });
      await moveFile(source.dataDir, avatarFolder, staged, userId);
    });
  } finally {
    await removeFile(source.dataDir, avatarFolder, staged);
  }
}

export async function openAvatar(
  db: Reader,
  dataDir: string,
  userId: UserId,
): Promise<{ file: BunFile; type: string } | undefined> {
  const user = await db.orm.User.where({ id: userId }).select("avatarType").first();
  const type = user?.avatarType ?? "";
  if (type === "") {
    return undefined;
  }
  const file = Bun.file(filePath(dataDir, avatarFolder, userId));
  return (await file.exists()) ? { file, type } : undefined;
}
