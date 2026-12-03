import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { invoiceInputSchema } from "#lib/finance/invoice.schema.js";
import { uploadInvoice, withdrawInvoice } from "#lib/finance/server/invoice.service.js";
import {
  listInvoices,
  listMyShares,
  listUnpaidShares,
} from "#lib/finance/server/invoiceList.service.js";
import type { InvoiceActor } from "#lib/finance/server/invoiceList.service.js";
import { failure, parseForm } from "#lib/forms.js";
import { invoiceIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import type { Reader } from "#lib/server/db.js";
import { invalid, message, postedId, signedInUser } from "#lib/server/forms.js";
import { can } from "#lib/user/permissions.js";

const section = "invoice";

const refusals = {
  refused: "forbidden",
  unknownPerson: "personUnknown",
  sharesTaken: "sharesTaken",
  checked: "invoiceChecked",
} as const;

export function invoiceActor(locals: App.Locals): InvoiceActor {
  const user = signedInUser(locals);
  return { id: user.id, finance: can(user.roles, "finance") };
}

export async function loadShares(db: Reader, actor: InvoiceActor) {
  const [shares, invoices, open] = await Promise.all([
    listMyShares(db, actor.id),
    listInvoices(db, { userId: actor.id }),
    actor.finance ? listUnpaidShares(db) : null,
  ]);
  return { shares, invoices, open };
}

export async function uploadInvoiceAction({ request, locals }: RequestEvent) {
  const result = parseForm(invoiceInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  const outcome = await uploadInvoice(getDb(), config.dataDir, {
    input: result.data,
    actor: invoiceActor(locals),
  });
  return outcome === "saved"
    ? { section, success: true as const }
    : fail(400, failure(message(refusals[outcome]), section));
}

export async function withdrawInvoiceAction({ request, locals }: RequestEvent) {
  const formData = await request.formData();
  const from = formData.get("from") === "todo" ? "todo" : "invoices";
  const outcome = await withdrawInvoice(getDb(), config.dataDir, {
    id: postedId(invoiceIdSchema, formData),
    actor: invoiceActor(locals),
  });
  return outcome === "withdrawn"
    ? { section: from, success: true as const }
    : fail(400, failure(message(refusals[outcome]), from));
}
