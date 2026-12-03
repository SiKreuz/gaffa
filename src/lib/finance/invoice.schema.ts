import { z } from "zod";

import { requiredUpload } from "#lib/attachment/attachment.schema.js";
import { jsonList, optionalId, validationMessage } from "#lib/forms.js";
import { shareIdSchema, userIdSchema } from "#lib/ids.js";

export const invoiceInputSchema = z.object({
  file: requiredUpload,
  shares: jsonList(shareIdSchema).refine(
    (ids) => ids.length > 0,
    validationMessage("sharesRequired"),
  ),
  userId: optionalId(userIdSchema),
});

export type InvoiceInput = z.output<typeof invoiceInputSchema>;
