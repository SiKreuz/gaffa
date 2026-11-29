import { z } from "zod";

import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import { isoDate, number, oneOf, text, validationMessage } from "#lib/forms.js";

const hasAtMostCents = (euros: number) => Math.abs(euros * 100 - Math.round(euros * 100)) < 1e-6;

const maxAmount = 1_000_000;

const amount = number.pipe(
  z
    .number({ error: validationMessage("amountRequired") })
    .positive(validationMessage("amountRequired"))
    .max(maxAmount, validationMessage("amountTooLarge"))
    .refine(hasAtMostCents, validationMessage("atMostCents")),
);

export const ledgerEntryInputSchema = z.object({
  direction: oneOf(ledgerDirections),
  category: oneOf(ledgerCategories),
  amount,
  date: isoDate,
  note: text(500),
});

export type LedgerEntryInput = z.output<typeof ledgerEntryInputSchema>;
