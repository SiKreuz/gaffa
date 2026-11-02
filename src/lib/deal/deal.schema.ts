import { z } from "zod";

import { checkbox, integer, jsonList, number, oneOf, text, validationMessage } from "#lib/forms.js";
import { dealTypes, invoiceStatuses } from "#lib/labels.js";

const percent = number.pipe(
  z.number().max(100, validationMessage("atMostHundredPercent")).nullable(),
);

const presaleLinkInputSchema = z.object({
  label: text(100),
  url: z
    .string()
    .trim()
    .pipe(z.url({ error: validationMessage("invalidLink") })),
});

export const dealInputSchema = z.object({
  dealType: oneOf(dealTypes),
  fee: number,
  doorPercent: percent,
  costs: number,
  rent: number,
  deposit: number,
  ticketPresale: number,
  ticketDoor: number,
  expectedAttendance: integer,
  invoiceStatus: oneOf(invoiceStatuses),
  gemaReported: checkbox,
  dealNotes: text(5000),
  presaleLinks: jsonList(presaleLinkInputSchema),
});

export type DealInput = z.output<typeof dealInputSchema>;
