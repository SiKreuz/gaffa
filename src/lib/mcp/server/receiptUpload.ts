import { entryAccess } from "#lib/finance/entryAccess.js";
import { ledgerEntryInputSchema } from "#lib/finance/finance.schema.js";
import { updateEntry } from "#lib/finance/server/ledger.service.js";
import { listAllEntries } from "#lib/finance/server/ledgerList.service.js";
import type { Db } from "#lib/server/db.js";
import type { AuthUser } from "#lib/user/user.types.js";

import { formInput } from "./formInput";
import type { Outcome } from "./formInput";
import { answered, entryRow, storedScopeIds } from "./ledgerEntries";
import { refused } from "./tool";
import type { TargetOf } from "./uploadTickets";

export type UploadStore = { db: Db; dataDir: string; user: AuthUser };

export async function storeReceipt(
  { db, dataDir, user }: UploadStore,
  { entryId }: TargetOf<"receipt">,
  file: File,
): Promise<Outcome<unknown>> {
  const entry = (await listAllEntries(db)).find((candidate) => candidate.id === entryId);
  if (!entry) {
    return refused("Entry not found.");
  }
  const parsed = formInput(ledgerEntryInputSchema, { ...entryRow(entry), receipt: file });
  if (!parsed.ok) {
    return parsed;
  }
  const where = {
    id: entryId,
    actor: { id: user.id, access: entryAccess(user.roles) },
    ...storedScopeIds(entry),
  };
  return answered(await updateEntry(db, dataDir, where, parsed.data), { entryId });
}
