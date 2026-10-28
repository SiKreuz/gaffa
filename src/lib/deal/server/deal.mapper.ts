import type { Models, Scalars } from "#lib/server/db.js";
import { byPosition } from "#lib/sort.js";

import type { DealInput } from "../deal.schema";
import { gigDealSchema } from "../deal.types";
import type { GigDeal } from "../deal.types";

type DealRow = Pick<
  Scalars<Models.Gig>,
  | "dealType"
  | "fee"
  | "doorPercent"
  | "costs"
  | "rent"
  | "deposit"
  | "ticketPresale"
  | "ticketDoor"
  | "expectedAttendance"
  | "invoiceStatus"
  | "gemaReported"
  | "dealNotes"
> & { presaleLinks: Scalars<Models.PresaleLink>[] };

export function toGigDeal(row: DealRow): GigDeal {
  return gigDealSchema.parse({
    dealType: row.dealType,
    fee: row.fee,
    doorPercent: row.doorPercent,
    costs: row.costs,
    rent: row.rent,
    deposit: row.deposit,
    ticketPresale: row.ticketPresale,
    ticketDoor: row.ticketDoor,
    expectedAttendance: row.expectedAttendance,
    invoiceStatus: row.invoiceStatus,
    gemaReported: row.gemaReported === 1,
    dealNotes: row.dealNotes,
    presaleLinks: row.presaleLinks
      .toSorted(byPosition)
      .map((link) => ({ id: link.id, label: link.label, url: link.url })),
  });
}

export function toDealRow(deal: Omit<DealInput, "presaleLinks">) {
  return { ...deal, gemaReported: deal.gemaReported ? 1 : 0 };
}
