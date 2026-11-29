import { z } from "zod";

import { dealTypes, invoiceStatuses } from "#lib/enums.js";
import { presaleLinkIdSchema } from "#lib/ids.js";

export const presaleLinkSchema = z.object({
  id: presaleLinkIdSchema,
  label: z.string(),
  url: z.string(),
});

export type PresaleLink = z.output<typeof presaleLinkSchema>;

export const gigDealSchema = z.object({
  dealType: z.enum(dealTypes),
  fee: z.number().nullable(),
  doorPercent: z.number().nullable(),
  costs: z.number().nullable(),
  rent: z.number().nullable(),
  deposit: z.number().nullable(),
  ticketPresale: z.number().nullable(),
  ticketDoor: z.number().nullable(),
  expectedAttendance: z.number().nullable(),
  invoiceStatus: z.enum(invoiceStatuses),
  gemaReported: z.boolean(),
  dealNotes: z.string(),
  presaleLinks: z.array(presaleLinkSchema),
});

export type GigDeal = z.output<typeof gigDealSchema>;
