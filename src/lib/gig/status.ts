import type { DisplayStatus, GigStatus, InvoiceStatus } from "#lib/enums.js";

export type StatusOfGig = { status: GigStatus; date: string; invoiceStatus: InvoiceStatus };

export function displayStatus(gig: StatusOfGig, today: string): DisplayStatus {
  if (gig.status !== "confirmed" || gig.date >= today) {
    return gig.status;
  }
  return gig.invoiceStatus === "paid" ? "settled" : "played";
}
