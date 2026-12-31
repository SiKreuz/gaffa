import { z } from "zod";

import { dealTypes } from "#lib/enums.js";
import {
  decimal,
  integer,
  jsonList,
  number,
  oneOf,
  requiredLink,
  text,
  validationMessage,
} from "#lib/forms.js";

export const percent = decimal.pipe(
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
  dealNotes: text(5000),
  presaleLinks: jsonList(presaleLinkInputSchema),
});

export type DealInput = z.output<typeof dealInputSchema>;
