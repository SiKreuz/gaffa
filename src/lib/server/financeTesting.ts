import { faker } from "@faker-js/faker/locale/en";

import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import type { EntryAccess } from "#lib/finance/entryAccess.js";
import type { LedgerEntryInput } from "#lib/finance/finance.schema.js";
import { updateBasics } from "#lib/gig/server/gig.service.js";
import type { GigId, LedgerEntryId, TourId, UserId } from "#lib/ids.js";
import { currentDay, now } from "#lib/server/clock.js";
import { createTour } from "#lib/tour/server/tour.service.js";

import { transaction } from "./db";
import type { Db } from "./db";
import { buildGigBasicsInput, buildTourInput } from "./testing";

export const buildLedgerEntryInput = (
  overrides: Partial<LedgerEntryInput> = {},
): LedgerEntryInput => ({
  direction: faker.helpers.arrayElement(ledgerDirections),
  category: faker.helpers.arrayElement(ledgerCategories),
  amount: faker.number.float({ min: 0.01, max: 2000, fractionDigits: 2 }),
  date: currentDay()
    .subtract({ days: faker.number.int({ min: 0, max: 1 }) })
    .toString(),
  note: faker.lorem.words(3),
  heldById: null,
  payLater: false,
  removeReceipt: false,
  ...overrides,
});

export const buildExpenseInput = (overrides: Partial<LedgerEntryInput> = {}) =>
  buildLedgerEntryInput({ direction: "expense", category: "travel", ...overrides });

export const actor = (id: UserId, access: EntryAccess = "all") => ({ id, access });

export function receiptFile(name = `${faker.system.fileName({ extensionCount: 0 })}.jpg`): File {
  return new File([faker.lorem.paragraphs()], name, { type: "image/jpeg" });
}

export async function putOnTour(
  db: Db,
  gigs: readonly { id: GigId; title: string; date: string }[],
): Promise<TourId> {
  const tourId = await createTour(db, buildTourInput());
  await Promise.all(
    gigs.map(({ id, title, date }) =>
      updateBasics(db, id, buildGigBasicsInput({ title, date, tourId })),
    ),
  );
  return tourId;
}

export async function settleEntry(db: Db, id: LedgerEntryId, settledById: UserId): Promise<void> {
  await transaction(db, (tx) =>
    tx.orm.LedgerEntry.where({ id }).updateFirst({ settledAt: now(), settledById }),
  );
}

export const buildIncomeInput = (amount: number) =>
  buildLedgerEntryInput({ direction: "income", category: "fee", amount });

export async function payShare(db: Db, userId: UserId): Promise<void> {
  await transaction(db, async (tx) => {
    await tx.orm.Share.where({ userId }).updateAll({ paidAt: now() });
  });
}
