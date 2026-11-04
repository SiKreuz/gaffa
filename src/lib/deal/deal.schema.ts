import { z } from "zod";

import { dealTypes, invoiceStatuses } from "#lib/enums.js";
import {
  checkbox,
  integer,
  jsonList,
  number,
  oneOf,
  requiredLink,
  text,
  validationMessage,
} from "#lib/forms.js";

const percent = number.pipe(
  z.number().max(100, validationMessage("atMostHundredPercent")).nullable(),
);

const presaleLinkInputSchema = z.object({
  label: text(100),
  url: requiredLink,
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
