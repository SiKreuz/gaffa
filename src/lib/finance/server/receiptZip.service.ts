import { strToU8, zipSync } from "fflate";
import type { Zippable } from "fflate";

import { filePath, receiptFolder } from "#lib/attachment/server/attachmentStore.js";
import type { Locale } from "#lib/i18n/locale.js";
import type { Reader } from "#lib/server/db.js";

import { findGroup, overviewCsv, receiptPlan } from "../receiptZip";
import type { PlannedReceipt } from "../receiptZip";
import type { ZipGroup } from "../receiptZip.schema";
import { todoGroups } from "../todo";
import { todoEntries } from "./todo.service";

export type ReceiptZip = { name: string; bytes: Uint8Array<ArrayBuffer> };

function ownBuffer(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const { buffer, byteOffset, byteLength } = bytes;
  return buffer instanceof ArrayBuffer
    ? new Uint8Array(buffer, byteOffset, byteLength)
    : Uint8Array.from(bytes);
}

// ZIP stores the server's local wall time, and only for the years 1980 to 2099.
function noonOf(isoDate: string): number {
  const day = Temporal.PlainDate.from(isoDate);
  const year = Math.min(Math.max(day.year, 1980), 2099);
  return day.with({ year }).toZonedDateTime({
    timeZone: Temporal.Now.timeZoneId(),
    plainTime: "12:00",
  }).epochMilliseconds;
}

async function readReceipt(dataDir: string, fileId: string | null): Promise<Uint8Array | null> {
  if (fileId === null) {
    return null;
  }
  try {
    return await Bun.file(filePath(dataDir, receiptFolder, fileId)).bytes();
  } catch {
    return null;
  }
}

export async function receiptZip(
  db: Reader,
  dataDir: string,
  wanted: ZipGroup,
  locale: Locale,
): Promise<ReceiptZip | undefined> {
  const rows = await db.orm.LedgerEntry.all();
  const group = findGroup(todoGroups(await todoEntries(db, rows)), wanted);
  if (group === undefined) {
    return undefined;
  }
  const fileIds = new Map(rows.map((row) => [row.id, row.fileId]));
  const plan = receiptPlan(group, locale);
  const zippable: Zippable = {};
  const items: PlannedReceipt[] = [];
  for (const { entry, path } of plan.items) {
    // oxlint-disable-next-line no-await-in-loop -- reads one receipt at a time instead of opening all at once
    const bytes = path === null ? null : await readReceipt(dataDir, fileIds.get(entry.id) ?? null);
    if (path !== null && bytes !== null) {
      zippable[path] = [bytes, { mtime: noonOf(entry.date) }];
    }
    items.push({ entry, path: bytes === null ? null : path });
  }
  zippable[plan.overview] = [strToU8(overviewCsv(items, locale)), { mtime: noonOf(group.date) }];
  return { name: plan.name, bytes: ownBuffer(zipSync(zippable, { level: 0 })) };
}
