import type { Db } from "#lib/server/db.js";
import { can } from "#lib/user/permissions.js";
import type { Action } from "#lib/user/permissions.js";
import { getAuthUser } from "#lib/user/server/user.service.js";

import { storeBandDocument, storeGigFile } from "./fileUpload";
import type { Outcome } from "./formInput";
import { storeReceipt } from "./receiptUpload";
import { refused } from "./tool";
import { redeemTicket } from "./uploadTickets";
import type { UploadTarget } from "./uploadTickets";

export const uploadAction: Record<UploadTarget["kind"], Action> = {
  receipt: "band",
  gigFile: "edit",
  bandDocument: "edit",
};

export async function receiveUpload(
  db: Db,
  dataDir: string,
  token: string,
  readBody: () => Promise<Blob>,
): Promise<Outcome<unknown>> {
  const ticket = redeemTicket(token);
  if (ticket === undefined) {
    return refused("This upload link is unknown, used or expired. Ask for a new one.");
  }
  const user = await getAuthUser(db, ticket.userId);
  if (user === undefined || !can(user.roles, uploadAction[ticket.target.kind])) {
    return refused("You are not allowed to do this.");
  }
  const body = await readBody();
  const file = new File([body], ticket.fileName, { type: body.type });
  const store = { db, dataDir, user };
  const { target } = ticket;
  if (target.kind === "receipt") {
    return storeReceipt(store, target, file);
  }
  return target.kind === "gigFile"
    ? storeGigFile(store, target, file)
    : storeBandDocument(store, target, file);
}
