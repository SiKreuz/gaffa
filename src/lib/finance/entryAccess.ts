import type { LedgerCategory, LedgerDirection, Role } from "#lib/enums.js";
import type { UserId } from "#lib/ids.js";
import { can } from "#lib/user/permissions.js";

import { receiptCategories } from "./finance";
import type { LedgerEntry } from "./finance.types";

export type EntryAccess = "all" | "own" | "paidByMe";

export type Ownership = Pick<LedgerEntry, "direction" | "createdById" | "settledAt"> & {
  heldBy: { id: UserId } | null;
};

export type EntryState = "open" | "paidBack" | "handedIn";

export type Payer =
  | { kind: "band" }
  | { kind: "paidBy"; name: string }
  | { kind: "cashWith"; name: string };

export function entryAccess(roles: readonly Role[] | undefined): EntryAccess {
  if (can(roles, "finance")) {
    return "all";
  }
  return can(roles, "band") ? "own" : "paidByMe";
}

type Entered = { direction: LedgerDirection; heldById: UserId | null; category: LedgerCategory };

export function mayEnter(
  access: EntryAccess,
  userId: UserId,
  { direction, heldById, category }: Entered,
  kept: LedgerCategory | null = null,
): boolean {
  if (access === "all") {
    return true;
  }
  const receipt = category === kept || receiptCategories.includes(category);
  const paidByMe = heldById === userId;
  return (
    direction === "expense" && receipt && (paidByMe || (access === "own" && heldById === null))
  );
}

export function isOwnEntry(
  { heldBy, createdById }: Pick<Ownership, "heldBy" | "createdById">,
  userId: UserId,
): boolean {
  return heldBy === null ? createdById === userId : heldBy.id === userId;
}

export function mayChange(access: EntryAccess, userId: UserId, entry: Ownership): boolean {
  if (entry.settledAt !== null) {
    return false;
  }
  if (access === "all") {
    return true;
  }
  if (entry.direction !== "expense") {
    return false;
  }
  return access === "paidByMe" ? entry.heldBy?.id === userId : isOwnEntry(entry, userId);
}

export function entryState({ direction, heldBy, settledAt }: Ownership): EntryState | null {
  if (heldBy === null) {
    return null;
  }
  if (settledAt === null) {
    return "open";
  }
  return direction === "income" ? "handedIn" : "paidBack";
}

export function payerOf({ direction, heldBy }: Pick<LedgerEntry, "direction" | "heldBy">): Payer {
  if (heldBy === null) {
    return { kind: "band" };
  }
  return direction === "income"
    ? { kind: "cashWith", name: heldBy.name }
    : { kind: "paidBy", name: heldBy.name };
}
