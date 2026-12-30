import { readdir } from "node:fs/promises";
import { join } from "node:path";

import { faker } from "@faker-js/faker/locale/en";

import type { InvoiceInput } from "#lib/finance/invoice.schema.js";
import type { ShareLine } from "#lib/finance/invoice.types.js";
import { addEntry } from "#lib/finance/server/ledger.service.js";
import { settle } from "#lib/finance/server/settle.service.js";
import type { GigId, UserId } from "#lib/ids.js";

import type { Db } from "./db";
import { actor, buildIncomeInput } from "./financeTesting";

export async function settleGig(
  db: Db,
  root: string,
  gigId: GigId,
  played: readonly [UserId, ...UserId[]],
): Promise<void> {
  const [by] = played;
  await addEntry(db, root, { gigId, actor: actor(by) }, buildIncomeInput(600));
  await settle(db, { gigId }, { by, played: [{ gigId, userIds: [...played] }] });
}

export function invoiceFile(name = "rechnung.pdf"): File {
  return new File([faker.lorem.paragraphs()], name, { type: "application/pdf" });
}

export const buildInvoiceInput = (
  shares: readonly ShareLine[],
  userId: UserId | null = null,
): InvoiceInput => ({ file: invoiceFile(), shares: shares.map((share) => share.id), userId });

export async function invoiceFilesIn(root: string): Promise<string[]> {
  try {
    return await readdir(join(root, "invoices"));
  } catch {
    return [];
  }
}
