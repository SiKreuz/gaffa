import { z } from "zod";

import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import { entryAccess } from "#lib/finance/entryAccess.js";
import { ledgerEntryInputSchema } from "#lib/finance/finance.schema.js";
import { addEntry, deleteEntry, updateEntry } from "#lib/finance/server/ledger.service.js";
import { listAllEntries } from "#lib/finance/server/ledgerList.service.js";
import { gigIdSchema, ledgerEntryIdSchema, tourIdSchema, userIdSchema } from "#lib/ids.js";

import { forGood } from "./deletion";
import { formInput, merged } from "./formInput";
import { answered, entryRow, storedScopeIds, targetIds, targetSchema } from "./ledgerEntries";
import { done, refused, tool } from "./tool";
import type { ToolContext } from "./tool";

const entryFields = {
  direction: z.enum(ledgerDirections),
  category: z
    .enum(ledgerCategories)
    .describe(
      "fee: our gig fee; merch; buyout: catering money instead of food; travel; support: fee paid to a support act; rent: venue hire or the rehearsal room; lodging; catering; crew; gear; other",
    ),
  amount: z.number().positive().max(1_000_000).describe("Euros, at most two decimals"),
  date: z.iso.date(),
  note: z.string(),
  heldById: userIdSchema
    .nullable()
    .describe(
      "Empty: band account. A member or crew (ids from list_members): on an expense they paid it themselves, on an income they hold the cash",
    ),
  payLater: z
    .boolean()
    .describe(
      "Only for a band-account expense: true when it is not paid yet (an invoice to transfer), so the treasurer ticks it paid later; false or left out when it was paid on the spot",
    ),
};

const actorOf = ({ user }: ToolContext) => ({ id: user.id, access: entryAccess(user.roles) });

const listEntries = tool({
  name: "list_ledger_entries",
  description:
    "Lists ledger entries (actual income and expenses), newest first, optionally only those of one gig or tour.",
  action: "band",
  readOnly: true,
  input: z.object({ gigId: gigIdSchema.optional(), tourId: tourIdSchema.optional() }),
  run: async ({ gigId, tourId }, { db }) => {
    const rows = (await listAllEntries(db)).map((entry) => entryRow(entry));
    return done(
      rows.filter(
        (row) =>
          (gigId === undefined || row.gigId === gigId) &&
          (tourId === undefined || row.tourId === tourId),
      ),
    );
  },
});

const addLedgerEntry = tool({
  name: "add_ledger_entry",
  description:
    "Books one actual income or expense. Booking for others or for the band account needs the finance role; others may book only what they paid themselves. Settled gigs and tours refuse new entries.",
  action: "band",
  input: z
    .object(entryFields)
    .partial()
    .required({
      direction: true,
      category: true,
      amount: true,
      date: true,
    })
    .extend({ target: targetSchema }),
  run: async ({ target, ...fields }, context) => {
    const parsed = formInput(ledgerEntryInputSchema, fields);
    if (!parsed.ok) {
      return parsed;
    }
    const where = { actor: actorOf(context), ...targetIds(target) };
    return answered(await addEntry(context.db, context.dataDir, where, parsed.data), {
      saved: true,
    });
  },
});

const updateLedgerEntry = tool({
  name: "update_ledger_entry",
  description: "Changes the given fields of a ledger entry; fields left out stay.",
  action: "band",
  input: z.object(entryFields).partial().extend({ id: ledgerEntryIdSchema }),
  run: async ({ id, ...changes }, context) => {
    const entry = (await listAllEntries(context.db)).find((candidate) => candidate.id === id);
    if (!entry) {
      return refused("Entry not found.");
    }
    const { gigId: _gigId, tourId: _tourId, ...current } = entryRow(entry);
    const parsed = formInput(ledgerEntryInputSchema, merged(current, changes));
    if (!parsed.ok) {
      return parsed;
    }
    const where = { id, actor: actorOf(context), ...storedScopeIds(entry) };
    return answered(await updateEntry(context.db, context.dataDir, where, parsed.data), { id });
  },
});

const deleteLedgerEntry = tool({
  name: "delete_ledger_entry",
  description: `Deletes a ledger entry and its receipt. Finance deletes any open entry, others only their own open expenses; settled entries and books refuse. ${forGood}`,
  action: "band",
  destructive: true,
  input: z.object({ id: ledgerEntryIdSchema }),
  run: async ({ id }, context) => {
    const entry = (await listAllEntries(context.db)).find((candidate) => candidate.id === id);
    if (!entry) {
      return done({ alreadyGone: id });
    }
    const where = { id, actor: actorOf(context), ...storedScopeIds(entry) };
    const outcome = await deleteEntry(context.db, context.dataDir, where);
    return outcome === "deleted" ? done({ deleted: entryRow(entry) }) : answered(outcome, {});
  },
});

export const ledgerTools = [listEntries, addLedgerEntry, updateLedgerEntry, deleteLedgerEntry];
