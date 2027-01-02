import type { UserId } from "#lib/ids.js";

import { anyChecked } from "./checks";
import type { OwnEntry } from "./finance.types";
import { sumOf } from "./invoice";

type Mine = Pick<
  OwnEntry,
  | "direction"
  | "heldBy"
  | "settledAt"
  | "filedAt"
  | "bookedAt"
  | "amount"
  | "receipt"
  | "booksLocked"
>;

const heldByMe = (entry: Mine, userId: UserId) => entry.heldBy?.id === userId;

const openOfMine = (entries: readonly Mine[], userId: UserId, direction: Mine["direction"]) =>
  entries.filter(
    (entry) => entry.direction === direction && heldByMe(entry, userId) && entry.settledAt === null,
  );

export function lacksReceipt(entry: Mine, userId: UserId): boolean {
  return (
    entry.direction === "expense" &&
    heldByMe(entry, userId) &&
    entry.receipt === null &&
    !anyChecked(entry) &&
    !entry.booksLocked
  );
}

export function myExpenseSummary(entries: readonly Mine[], userId: UserId) {
  return {
    owedBack: sumOf(openOfMine(entries, userId, "expense")),
    handIn: sumOf(openOfMine(entries, userId, "income")),
    missingReceipts: entries.filter((entry) => lacksReceipt(entry, userId)).length,
  };
}
